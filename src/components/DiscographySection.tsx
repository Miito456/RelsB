import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AudioLines,
  Calendar,
  Disc3,
  ExternalLink,
  Music2,
  Pause,
  Play,
  Users,
  Volume2,
} from 'lucide-react';
import { DISCOGRAPHY, UI_COPY, type AlbumItem, type Lang } from '../data/artistData';
import { ambientEngine, type SonicMood } from '../utils/ambientAudio';

export interface DiscographySectionProps {
  lang: Lang;
  activeMood: SonicMood;
  isSoundPlaying: boolean;
  onPlayAlbumMood: (mood: SonicMood) => void;
  onStopSound: () => void;
}

type EraFilter = 'all' | AlbumItem['eraGroup'];

const BAR_COUNT = 24;

function resolveCssVarColor(cssVarExpr: string, fallbackVar: string): string {
  if (typeof window === 'undefined') return '';
  const styles = getComputedStyle(document.documentElement);
  const match = cssVarExpr.match(/var\((--[^)]+)\)/);
  const varName = match ? match[1] : fallbackVar;
  const resolved = styles.getPropertyValue(varName).trim();
  if (resolved) return resolved;
  return styles.getPropertyValue(fallbackVar).trim();
}

export function DiscographySection({
  lang,
  activeMood,
  isSoundPlaying,
  onPlayAlbumMood,
  onStopSound,
}: DiscographySectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [eraFilter, setEraFilter] = useState<EraFilter>('all');
  const [selectedId, setSelectedId] = useState<string>(DISCOGRAPHY[0].id);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smoothedBarsRef = useRef<number[]>(new Array<number>(BAR_COUNT).fill(0.16));

  const eraTabs: { id: EraFilter; label: string }[] = useMemo(
    () => [
      { id: 'all', label: lang === 'es' ? 'Todos' : 'All' },
      { id: '2024–2026', label: '2024–2026' },
      { id: '2019–2023', label: '2019–2023' },
      { id: '2014–2018', label: '2014–2018' },
    ],
    [lang],
  );

  const filteredAlbums = useMemo(() => {
    if (eraFilter === 'all') return DISCOGRAPHY;
    return DISCOGRAPHY.filter((album) => album.eraGroup === eraFilter);
  }, [eraFilter]);

  const selectedAlbum = useMemo(() => {
    return DISCOGRAPHY.find((album) => album.id === selectedId) ?? DISCOGRAPHY[0];
  }, [selectedId]);

  const isCurrentPlaying = isSoundPlaying && activeMood === selectedAlbum.mood;

  const handleEraChange = (nextEra: EraFilter) => {
    setEraFilter(nextEra);
    const nextList =
      nextEra === 'all'
        ? DISCOGRAPHY
        : DISCOGRAPHY.filter((album) => album.eraGroup === nextEra);
    if (nextList.length > 0 && !nextList.some((album) => album.id === selectedId)) {
      setSelectedId(nextList[0].id);
    }
  };

  const handleSelectAlbum = (album: AlbumItem) => {
    setSelectedId(album.id);
    if (isSoundPlaying && activeMood !== album.mood) {
      onPlayAlbumMood(album.mood);
    }
  };

  const handleToggleAlbumSound = () => {
    if (isCurrentPlaying) {
      onStopSound();
    } else {
      onPlayAlbumMood(selectedAlbum.mood);
    }
  };

  // Live HTML5 canvas frequency visualizer reading ambientEngine.getFrequencyData()
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const accentColor = resolveCssVarColor(selectedAlbum.accentVar, '--accent-amber');
    const restingColor = resolveCssVarColor('var(--border-strong)', '--ink-muted');

    let rafId: number | null = null;
    let phase = 0;

    const drawFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssWidth = canvas.clientWidth || 420;
      const cssHeight = canvas.clientHeight || 44;

      if (canvas.width !== Math.round(cssWidth * dpr) || canvas.height !== Math.round(cssHeight * dpr)) {
        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      const gap = 5;
      const barWidth = Math.max(3, (cssWidth - gap * (BAR_COUNT - 1)) / BAR_COUNT);
      const freqData = isCurrentPlaying ? ambientEngine.getFrequencyData() : null;
      phase += 0.045;

      const bars = smoothedBarsRef.current;

      for (let i = 0; i < BAR_COUNT; i += 1) {
        let targetNorm: number;

        if (isCurrentPlaying && !prefersReducedMotion && freqData && freqData.length > 0) {
          // Focus on musical low-to-mid harmonic bins where the warm synth lives
          const binIndex = Math.min(freqData.length - 1, Math.floor((i / BAR_COUNT) * 18));
          const rawEnergy = freqData[binIndex] / 255;
          const harmonicWave = 0.14 + 0.12 * Math.sin(phase + i * 0.42);
          targetNorm = Math.min(1, Math.max(0.14, rawEnergy * 1.35 + harmonicWave));
        } else if (isCurrentPlaying && prefersReducedMotion) {
          const shape = 0.34 + 0.24 * Math.sin(i * 0.55);
          targetNorm = shape;
        } else {
          // Calm architectural resting wave when paused
          targetNorm = 0.14 + 0.1 * Math.abs(Math.sin(i * 0.48 + 0.6));
        }

        bars[i] += (targetNorm - bars[i]) * (isCurrentPlaying ? 0.22 : 0.18);

        const barHeight = Math.max(4, bars[i] * (cssHeight - 4));
        const x = i * (barWidth + gap);
        const y = cssHeight - barHeight;

        ctx.fillStyle = isCurrentPlaying ? accentColor : restingColor;
        ctx.globalAlpha = isCurrentPlaying ? 0.52 + bars[i] * 0.48 : 0.48;

        const radius = Math.min(barWidth / 2, 3);
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barHeight, radius);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (isCurrentPlaying && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [isCurrentPlaying, selectedAlbum.accentVar, prefersReducedMotion]);

  return (
    <section
      id="discografia"
      className="relative bg-[var(--bg-surface)] border-y border-[var(--border-subtle)] py-24 lg:py-32"
    >
      <div className="site-container">
        {/* Top header row with display title, editorial intro, and era filter tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-[var(--border-subtle)]">
          <div className="max-w-2xl min-w-0">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] leading-[1.06] text-[var(--ink-primary)]">
              {UI_COPY.discography.heading[lang]}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed">
              {UI_COPY.discography.intro[lang]}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={lang === 'es' ? 'Filtrar discografía por etapa' : 'Filter discography by era'}
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-[var(--radius-pill)] bg-[var(--bg-obsidian)] border border-[var(--border-subtle)] self-start lg:self-auto"
          >
            {eraTabs.map((tab) => {
              const active = eraFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleEraChange(tab.id)}
                  className={`relative px-4 py-2 text-sm font-medium rounded-[var(--radius-pill)] transition-colors duration-200 cursor-pointer ${
                    active
                      ? 'text-[var(--ink-dark)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="discog-era-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 34 }
                      }
                      className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--accent-amber)]"
                    />
                  )}
                  <span className="relative z-10 tabular-nums">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Featured Interactive Vinyl Stage */}
        <div className="mt-12 lg:mt-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedAlbum.id}
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] gap-10 lg:gap-14 items-center"
            >
              {/* Left: Tactile Vinyl Sleeve + Protruding Vinyl Record + Live Visualizer */}
              <div className="min-w-0 w-full max-w-[490px] mx-auto lg:mx-0">
                <div className="relative flex items-center py-2 pr-[24%] sm:pr-[28%]">
                  {/* Protruding grooved vinyl record */}
                  <div
                    aria-hidden="true"
                    className="absolute top-[5%] bottom-[5%] right-[5%] sm:right-[7%] aspect-square transition-transform duration-700 ease-[var(--ease-expo)]"
                    style={{
                      transform: isCurrentPlaying ? 'translateX(14%)' : 'translateX(0%)',
                    }}
                  >
                    <div
                      className={`relative w-full h-full rounded-full border border-[var(--border-strong)] flex items-center justify-center ${
                        isCurrentPlaying ? 'vinyl-spinning' : 'vinyl-paused'
                      }`}
                      style={{
                        boxShadow: 'var(--shadow-vinyl)',
                        background:
                          'repeating-radial-gradient(circle at center, var(--bg-obsidian) 0px, var(--bg-obsidian) 2px, var(--bg-surface) 3.2px, var(--bg-obsidian) 4.8px)',
                      }}
                    >
                      {/* Specular light reflection across grooves */}
                      <div
                        className="absolute inset-0 rounded-full opacity-25 pointer-events-none"
                        style={{
                          background:
                            'conic-gradient(from 38deg, transparent 0deg, var(--ink-primary) 24deg, transparent 54deg, transparent 182deg, var(--ink-primary) 206deg, transparent 238deg)',
                        }}
                      />

                      {/* Inner lead-out groove ring */}
                      <div className="absolute w-[44%] h-[44%] rounded-full border border-[var(--border-subtle)]" />

                      {/* Center printed label */}
                      <div
                        className="relative z-10 w-[34%] h-[34%] rounded-full border border-[var(--border-dark-subtle)] flex flex-col items-center justify-center px-2 text-center"
                        style={{ backgroundColor: selectedAlbum.accentVar }}
                      >
                        <span className="tabular-nums text-[10px] font-bold text-[var(--ink-dark)] leading-none">
                          {selectedAlbum.year}
                        </span>
                        <div className="w-3 h-3 rounded-full bg-[var(--bg-obsidian)] border border-[var(--border-strong)] my-1.5" />
                        <span className="text-[9px] font-semibold text-[var(--ink-dark)] leading-none truncate max-w-full">
                          {selectedAlbum.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Square tactile vinyl sleeve */}
                  <div
                    className="relative z-10 w-full aspect-square rounded-[var(--radius-md)] overflow-hidden border border-[var(--border-strong)] bg-[var(--bg-obsidian)]"
                    style={{ boxShadow: 'var(--shadow-stage)' }}
                  >
                    <img
                      src={selectedAlbum.coverImage}
                      alt={`${selectedAlbum.title} — Rels B`}
                      className="w-full h-full object-cover"
                    />
                    {/* Subtle physical cardboard spine crease & warm rim */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-y-0 left-0 w-4 pointer-events-none opacity-45"
                      style={{
                        background:
                          'linear-gradient(to right, var(--bg-obsidian), transparent)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-28 pointer-events-none"
                      style={{
                        background:
                          'linear-gradient(to top, color-mix(in srgb, var(--bg-obsidian) 86%, transparent), transparent)',
                      }}
                    />
                    <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                      <span className="font-display text-sm sm:text-base font-bold text-[var(--ink-primary)] truncate">
                        {selectedAlbum.title}
                      </span>
                      <span
                        className="shrink-0 tabular-nums text-xs font-semibold px-2.5 py-1 rounded-[var(--radius-pill)] text-[var(--ink-dark)]"
                        style={{ backgroundColor: selectedAlbum.accentVar }}
                      >
                        {selectedAlbum.year}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Compact Live HTML5 Canvas Audio Visualizer */}
                <div className="mt-7 pt-4 border-t border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between gap-3 text-xs text-[var(--ink-secondary)]">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <AudioLines
                        className="w-3.5 h-3.5 shrink-0"
                        style={{
                          color: isCurrentPlaying
                            ? selectedAlbum.accentVar
                            : 'var(--ink-muted)',
                        }}
                      />
                      <span className="truncate">{selectedAlbum.moodLabel[lang]}</span>
                    </span>
                    <span className="shrink-0 text-[var(--ink-muted)]">
                      {isCurrentPlaying
                        ? lang === 'es'
                          ? 'Atmósfera activa'
                          : 'Atmosphere live'
                        : lang === 'es'
                          ? 'En espera'
                          : 'Standby'}
                    </span>
                  </div>
                  <canvas
                    ref={canvasRef}
                    aria-hidden="true"
                    className="w-full h-11 block mt-2.5"
                  />
                </div>
              </div>

              {/* Right: Editorial Album Dossier */}
              <div className="min-w-0">
                <h3 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] leading-[1.06] text-[var(--ink-primary)]">
                  {selectedAlbum.title}
                </h3>

                {/* Clean metadata row (separate spans, no middle dots) */}
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--ink-secondary)]">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                    <span>{selectedAlbum.releaseDate[lang]}</span>
                  </span>
                  <span
                    className="inline-flex items-center px-2.5 py-0.5 rounded-[var(--radius-pill)] border text-xs font-medium text-[var(--ink-primary)]"
                    style={{ borderColor: selectedAlbum.accentVar }}
                  >
                    {selectedAlbum.type}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Disc3 className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                    <span>{selectedAlbum.label}</span>
                  </span>
                </div>

                {/* Sonic mood editorial note */}
                <p
                  className="mt-5 pl-4 border-l-2 font-serif-editorial text-xl sm:text-2xl text-[var(--ink-primary)] leading-snug"
                  style={{ borderColor: selectedAlbum.accentVar }}
                >
                  {selectedAlbum.moodLabel[lang]}
                </p>

                {/* Album editorial summary */}
                <p className="mt-4 text-base text-[var(--ink-secondary)] leading-relaxed">
                  {selectedAlbum.summary[lang]}
                </p>

                {/* Key tracks & Collaborators flat architectural columns */}
                <div className="mt-6 pt-6 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--ink-primary)] mb-3">
                      {UI_COPY.discography.keyTracksLabel[lang]}
                    </p>
                    <ul className="space-y-2">
                      {selectedAlbum.keyTracks.map((track) => (
                        <li
                          key={track}
                          className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)] leading-snug"
                        >
                          <Music2
                            className="w-3.5 h-3.5 mt-0.5 shrink-0"
                            style={{ color: selectedAlbum.accentVar }}
                          />
                          <span>{track}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--ink-primary)] mb-3">
                      {UI_COPY.discography.collabsLabel[lang]}
                    </p>
                    <ul className="space-y-2">
                      {selectedAlbum.collaborators.map((collab) => (
                        <li
                          key={collab}
                          className="flex items-start gap-2.5 text-sm text-[var(--ink-secondary)] leading-snug"
                        >
                          <Users className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--ink-muted)]" />
                          <span>{collab}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="mt-4 pt-3 border-t border-[var(--border-subtle)] text-xs text-[var(--ink-muted)]">
                      {selectedAlbum.label}
                    </p>
                  </div>
                </div>

                {/* Action buttons: Mood synthesizer toggle + Spotify & YouTube links */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleAlbumSound}
                    className={`inline-flex items-center gap-2.5 px-5 py-3 rounded-[var(--radius-pill)] text-sm font-semibold interactive-lift cursor-pointer ${
                      isCurrentPlaying
                        ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)] border border-[var(--border-warm)]'
                        : 'bg-[var(--accent-amber)] text-[var(--ink-dark)] border border-transparent'
                    }`}
                  >
                    {isCurrentPlaying ? (
                      <Pause className="w-4 h-4 shrink-0" />
                    ) : (
                      <Play className="w-4 h-4 shrink-0" />
                    )}
                    <span>
                      {isCurrentPlaying
                        ? UI_COPY.discography.stopMood[lang]
                        : UI_COPY.discography.listenMood[lang]}
                    </span>
                  </button>

                  <a
                    href={`https://open.spotify.com/search/${encodeURIComponent(selectedAlbum.spotifyQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-[var(--radius-pill)] border border-[var(--border-subtle)] hover:border-[var(--border-warm)] text-sm font-medium text-[var(--ink-primary)] transition-colors duration-200"
                  >
                    <span>{UI_COPY.discography.openSpotify[lang]}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                  </a>

                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(selectedAlbum.youtubeQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-[var(--radius-pill)] border border-[var(--border-subtle)] hover:border-[var(--border-warm)] text-sm font-medium text-[var(--ink-primary)] transition-colors duration-200"
                  >
                    <span>{UI_COPY.discography.openYoutube[lang]}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                  </a>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Complete 14-Release Catalog Strip / Architectural Grid */}
        <div className="mt-16 pt-10 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between gap-4 mb-6">
            <p className="text-sm font-medium text-[var(--ink-secondary)]">
              {lang === 'es' ? 'Catálogo seleccionado' : 'Selected catalog'}
            </p>
            <span className="tabular-nums text-sm text-[var(--ink-muted)]">
              {filteredAlbums.length}{' '}
              {lang === 'es'
                ? filteredAlbums.length === 1
                  ? 'referencia'
                  : 'referencias'
                : filteredAlbums.length === 1
                  ? 'release'
                  : 'releases'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {filteredAlbums.map((album) => {
              const isSelected = album.id === selectedAlbum.id;
              const isAlbumAudioLive = isSelected && isCurrentPlaying;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => handleSelectAlbum(album)}
                  aria-pressed={isSelected}
                  className={`group text-left p-4 rounded-[var(--radius-md)] border transition-[border-color,background-color,transform] duration-200 cursor-pointer flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'bg-[var(--bg-elevated)] -translate-y-0.5'
                      : 'bg-[var(--bg-obsidian)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]'
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: album.accentVar,
                          boxShadow:
                            '0 12px 30px color-mix(in srgb, var(--bg-obsidian) 55%, transparent)',
                        }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span
                      className="tabular-nums text-xs font-semibold"
                      style={{
                        color: isSelected ? album.accentVar : 'var(--ink-muted)',
                      }}
                    >
                      {album.year}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                      {isAlbumAudioLive && (
                        <Volume2
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: album.accentVar }}
                        />
                      )}
                      <span>{album.type}</span>
                    </span>
                  </div>

                  <span className="font-display text-base font-bold text-[var(--ink-primary)] leading-snug line-clamp-2">
                    {album.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
