import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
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
import { officialAudio } from '../utils/audioPlayer';

export interface DiscographySectionProps {
  lang: Lang;
  selectedAlbumId: string;
  onSelectAlbum: (album: AlbumItem) => void;
  playingTrackId: string | null;
  onPlayAlbum: (album: AlbumItem) => void;
  onStopSound: () => void;
}

type EraFilter = 'all' | AlbumItem['eraGroup'];

const BAR_COUNT = 24;

function resolveCssVarColor(varName: string): string {
  if (typeof window === 'undefined') return '';
  return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
}

function localizeAlbumType(type: AlbumItem['type'], lang: Lang): string {
  if (lang === 'en' && type === 'Compilación') return 'Compilation';
  return type;
}

interface TiltVinylSleeveProps {
  album: AlbumItem;
  lang: Lang;
  isCurrentPlaying: boolean;
  prefersReducedMotion: boolean;
}

function TiltVinylSleeve({
  album,
  lang,
  isCurrentPlaying,
  prefersReducedMotion,
}: TiltVinylSleeveProps) {
  const [isHovering, setIsHovering] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24, mass: 0.5 });

  const rotateX = useTransform(smoothY, [0, 1], [10, -10]);
  const rotateY = useTransform(smoothX, [0, 1], [-10, 10]);

  const sheenX = useTransform(smoothX, [0, 1], [0, 100]);
  const sheenY = useTransform(smoothY, [0, 1], [0, 100]);
  const sheenBackground = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, color-mix(in srgb, var(--ink-primary) 28%, transparent) 0%, transparent 56%)`;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseEnter = () => {
    if (!prefersReducedMotion) setIsHovering(true);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div className="relative flex items-center py-2 pr-[24%] sm:pr-[28%]">
      {/* Protruding grooved vinyl record */}
      <div
        aria-hidden="true"
        className={`absolute top-[5%] bottom-[5%] right-[6%] sm:right-[7%] aspect-square transition-transform duration-700 ease-[var(--ease-expo)] ${
          isCurrentPlaying
            ? '[transform:translateX(8%)] sm:[transform:translateX(14%)]'
            : '[transform:translateX(0%)]'
        }`}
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
          <div
            className="absolute w-[46%] h-[46%] rounded-full border-2 opacity-80"
            style={{ borderColor: album.theme.accent }}
          />

          {/* Center printed vinyl label */}
          <div
            className="relative z-10 w-[34%] h-[34%] rounded-full border-2 flex flex-col items-center justify-center px-2 text-center"
            style={{
              backgroundColor: album.theme.accent,
              borderColor: album.theme.secondary,
              color: album.theme.inkOnAccent,
            }}
          >
            <span className="tabular-nums text-[10px] font-bold leading-none">
              {album.year}
            </span>
            <div className="w-3 h-3 rounded-full bg-[var(--bg-obsidian)] border border-[var(--border-strong)] my-1.5" />
            <span className="text-[9px] font-semibold leading-none truncate max-w-full">
              {localizeAlbumType(album.type, lang)}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive 3D tilt square sleeve */}
      <div className="perspective-stage relative z-10 w-full">
        <motion.div
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          style={
            prefersReducedMotion
              ? { boxShadow: 'var(--shadow-stage)' }
              : {
                  rotateX,
                  rotateY,
                  transformStyle: 'preserve-3d',
                  boxShadow: 'var(--shadow-stage)',
                }
          }
          className="relative w-full aspect-square rounded-[var(--radius-md)] overflow-hidden border border-[var(--border-strong)] bg-[var(--era-bg)] era-morph will-change-transform"
        >
          <img
            src={album.coverImage}
            alt={`${album.title} — Rels B`}
            className="w-full h-full object-cover select-none"
            draggable={false}
          />

          {/* Interactive specular light sheen on mouse move */}
          {!prefersReducedMotion && (
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                background: sheenBackground,
                opacity: isHovering ? 1 : 0,
              }}
            />
          )}

          {/* Subtle physical cardboard spine crease */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-4 pointer-events-none opacity-45"
            style={{
              background: 'linear-gradient(to right, var(--bg-obsidian), transparent)',
            }}
          />

          {/* Bottom legibility fade + album badge */}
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
              {album.title}
            </span>
            <span
              className="shrink-0 tabular-nums text-xs font-semibold px-2.5 py-1 rounded-[var(--radius-pill)]"
              style={{
                backgroundColor: album.theme.accent,
                color: album.theme.inkOnAccent,
              }}
            >
              {album.year}
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export function DiscographySection({
  lang,
  selectedAlbumId,
  onSelectAlbum,
  playingTrackId,
  onPlayAlbum,
  onStopSound,
}: DiscographySectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [eraFilter, setEraFilter] = useState<EraFilter>(() => {
    const initial = DISCOGRAPHY.find((album) => album.id === selectedAlbumId);
    return initial ? initial.eraGroup : '2024–2026';
  });

  const prevSelectedIdRef = useRef<string>(selectedAlbumId);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smoothedBarsRef = useRef<number[]>(new Array<number>(BAR_COUNT).fill(0.16));

  useEffect(() => {
    if (prevSelectedIdRef.current === selectedAlbumId) return;
    prevSelectedIdRef.current = selectedAlbumId;
    const target = DISCOGRAPHY.find((album) => album.id === selectedAlbumId);
    if (!target) return;
    setEraFilter((current) =>
      current === 'all' || current === target.eraGroup ? current : target.eraGroup,
    );
  }, [selectedAlbumId]);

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
    return DISCOGRAPHY.find((album) => album.id === selectedAlbumId) ?? DISCOGRAPHY[0];
  }, [selectedAlbumId]);

  const isCurrentPlaying = playingTrackId === selectedAlbum.id;

  const handleEraChange = (nextEra: EraFilter) => {
    setEraFilter(nextEra);
    const nextList =
      nextEra === 'all'
        ? DISCOGRAPHY
        : DISCOGRAPHY.filter((album) => album.eraGroup === nextEra);
    if (nextList.length > 0 && !nextList.some((album) => album.id === selectedAlbumId)) {
      onSelectAlbum(nextList[0]);
    }
  };

  const handleToggleAlbumSound = () => {
    if (isCurrentPlaying) {
      onStopSound();
    } else {
      onPlayAlbum(selectedAlbum);
    }
  };

  // Live HTML5 canvas 24-bar visualizer calling officialAudio.getVisualizerLevels(24)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const accentColor = selectedAlbum.theme.accent;
    const secondaryColor = selectedAlbum.theme.secondary;
    const restingColor = resolveCssVarColor('--border-strong') || resolveCssVarColor('--ink-muted');

    let rafId: number | null = null;

    const drawFrame = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssWidth = canvas.clientWidth || 420;
      const cssHeight = canvas.clientHeight || 44;

      if (
        canvas.width !== Math.round(cssWidth * dpr) ||
        canvas.height !== Math.round(cssHeight * dpr)
      ) {
        canvas.width = Math.round(cssWidth * dpr);
        canvas.height = Math.round(cssHeight * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      const gap = 5;
      const barWidth = Math.max(3, (cssWidth - gap * (BAR_COUNT - 1)) / BAR_COUNT);
      const levels = isCurrentPlaying
        ? officialAudio.getVisualizerLevels(BAR_COUNT)
        : null;

      const gradient = ctx.createLinearGradient(0, cssHeight, cssWidth, 0);
      gradient.addColorStop(0, accentColor);
      gradient.addColorStop(1, secondaryColor);

      const bars = smoothedBarsRef.current;

      for (let i = 0; i < BAR_COUNT; i += 1) {
        let targetNorm: number;

        if (isCurrentPlaying && !prefersReducedMotion && levels) {
          targetNorm = levels[i] ?? 0.2;
        } else if (isCurrentPlaying && prefersReducedMotion) {
          targetNorm = 0.34 + 0.24 * Math.sin(i * 0.55);
        } else {
          targetNorm = 0.14 + 0.1 * Math.abs(Math.sin(i * 0.48 + 0.6));
        }

        bars[i] += (targetNorm - bars[i]) * (isCurrentPlaying ? 0.28 : 0.22);

        const barHeight = Math.max(4, bars[i] * (cssHeight - 4));
        const x = i * (barWidth + gap);
        const y = cssHeight - barHeight;

        ctx.fillStyle = isCurrentPlaying ? gradient : restingColor;
        ctx.globalAlpha = isCurrentPlaying ? 0.58 + bars[i] * 0.42 : 0.48;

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
  }, [
    isCurrentPlaying,
    selectedAlbum.theme.accent,
    selectedAlbum.theme.secondary,
    prefersReducedMotion,
  ]);

  const listenLabel = selectedAlbum.previewUrl
    ? UI_COPY.discography.listenPreview[lang]
    : UI_COPY.discography.listenMood[lang];

  return (
    <section
      id="discografia"
      className="relative overflow-x-clip bg-[var(--era-surface)] era-morph border-y border-[var(--border-subtle)] py-24 lg:py-32"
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
            aria-label={
              lang === 'es' ? 'Filtrar discografía por etapa' : 'Filter discography by era'
            }
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-[var(--radius-pill)] bg-[var(--era-bg)] era-morph border border-[var(--border-subtle)] self-start lg:self-auto"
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
                      ? 'text-[var(--era-ink-on-accent)]'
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
                      className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--era-accent)] era-morph"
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
              transition={{
                duration: prefersReducedMotion ? 0 : 0.36,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] gap-10 lg:gap-14 items-center"
            >
              {/* Left: 3D Tilt Vinyl Sleeve + Protruding Vinyl Record + Live 24-Bar Visualizer */}
              <div className="relative min-w-0 w-full max-w-[490px] mx-auto lg:mx-0">
                <TiltVinylSleeve
                  album={selectedAlbum}
                  lang={lang}
                  isCurrentPlaying={isCurrentPlaying}
                  prefersReducedMotion={prefersReducedMotion}
                />

                {/* Compact Live HTML5 Canvas 24-Bar Audio Visualizer */}
                <div className="relative z-10 mt-7 pt-4 border-t border-[var(--border-subtle)]">
                  <div className="flex items-center justify-between gap-3 text-xs text-[var(--ink-secondary)]">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <AudioLines
                        className="w-3.5 h-3.5 shrink-0"
                        style={{
                          color: isCurrentPlaying
                            ? selectedAlbum.theme.accent
                            : 'var(--ink-muted)',
                        }}
                      />
                      <span className="truncate">
                        {selectedAlbum.previewTrack
                          ? selectedAlbum.previewTrack
                          : selectedAlbum.moodLabel[lang]}
                      </span>
                    </span>
                    <span className="shrink-0 text-[var(--ink-muted)]">
                      {isCurrentPlaying
                        ? lang === 'es'
                          ? 'Preview en curso'
                          : 'Preview playing'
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
                {/* Album Title + Compact Color Palette Strip */}
                <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
                  <h3 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-[-0.025em] leading-[1.06] text-[var(--ink-primary)] min-w-0">
                    {selectedAlbum.title}
                  </h3>

                  <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-[var(--radius-pill)] bg-[var(--era-bg)] era-morph border border-[var(--border-subtle)] shrink-0">
                    <span
                      aria-hidden="true"
                      className="inline-flex items-center -space-x-1"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[var(--border-strong)]"
                        style={{ backgroundColor: selectedAlbum.theme.accent }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[var(--border-strong)]"
                        style={{ backgroundColor: selectedAlbum.theme.secondary }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[var(--border-strong)]"
                        style={{ backgroundColor: selectedAlbum.theme.surface }}
                      />
                    </span>
                    <span className="text-xs font-medium text-[var(--ink-secondary)]">
                      {selectedAlbum.theme.paletteName[lang]}
                    </span>
                  </div>
                </div>

                {/* Clean metadata row (separate spans, no middle dots) */}
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--ink-secondary)]">
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                    <span>{selectedAlbum.releaseDate[lang]}</span>
                  </span>
                  <span
                    className="inline-flex items-center px-2.5 py-0.5 rounded-[var(--radius-pill)] border text-xs font-medium text-[var(--ink-primary)]"
                    style={{ borderColor: selectedAlbum.theme.accent }}
                  >
                    {localizeAlbumType(selectedAlbum.type, lang)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Disc3 className="w-3.5 h-3.5 text-[var(--ink-muted)] shrink-0" />
                    <span>{selectedAlbum.label}</span>
                  </span>
                </div>

                {/* Sonic mood editorial note */}
                <p className="mt-5 font-serif-editorial italic text-xl sm:text-2xl text-[var(--ink-primary)] leading-snug">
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
                            style={{ color: selectedAlbum.theme.accent }}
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

                {/* Action buttons: Official preview toggle + Spotify & YouTube links */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleAlbumSound}
                    aria-pressed={isCurrentPlaying}
                    className={`inline-flex items-center gap-2.5 px-5 py-3 rounded-[var(--radius-pill)] text-sm font-semibold interactive-lift cursor-pointer border ${
                      isCurrentPlaying
                        ? 'bg-[var(--era-bg)] text-[var(--ink-primary)] border-[var(--border-warm)]'
                        : 'border-transparent'
                    }`}
                    style={
                      isCurrentPlaying
                        ? undefined
                        : {
                            backgroundColor: selectedAlbum.theme.accent,
                            color: selectedAlbum.theme.inkOnAccent,
                          }
                    }
                  >
                    {isCurrentPlaying ? (
                      <Pause className="w-4 h-4 shrink-0" />
                    ) : (
                      <Play className="w-4 h-4 shrink-0" />
                    )}
                    <span>
                      {isCurrentPlaying ? UI_COPY.discography.stopMood[lang] : listenLabel}
                    </span>
                    {!isCurrentPlaying && selectedAlbum.previewTrack && (
                      <span className="font-normal opacity-80 truncate max-w-[14rem]">
                        ({selectedAlbum.previewTrack})
                      </span>
                    )}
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

        {/* Complete 14-Release Catalog Architectural Grid */}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
            {filteredAlbums.map((album) => {
              const isSelected = album.id === selectedAlbum.id;
              const isAlbumAudioLive = playingTrackId === album.id;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => onSelectAlbum(album)}
                  aria-pressed={isSelected}
                  className={`group text-left p-3.5 rounded-[var(--radius-md)] border transition-[border-color,background-color] duration-200 cursor-pointer flex items-center gap-3.5 ${
                    isSelected
                      ? 'bg-[var(--era-bg)]'
                      : 'bg-[var(--era-bg)]/65 border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--era-bg)]'
                  }`}
                  style={
                    isSelected
                      ? {
                          borderColor: album.theme.accent,
                          backgroundColor: 'var(--era-bg)',
                        }
                      : undefined
                  }
                >
                  <img
                    src={album.coverImage}
                    alt={`${album.title} — Rels B`}
                    loading="lazy"
                    className="w-12 h-12 rounded-md object-cover shrink-0 border border-[var(--border-subtle)]"
                  />

                  <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span
                        className="tabular-nums text-xs font-semibold"
                        style={{
                          color: isSelected ? album.theme.accent : 'var(--ink-muted)',
                        }}
                      >
                        {album.year}
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                        {isAlbumAudioLive && (
                          <Volume2
                            className="w-3.5 h-3.5 shrink-0"
                            style={{ color: album.theme.accent }}
                          />
                        )}
                        <span>{localizeAlbumType(album.type, lang)}</span>
                        <span
                          aria-hidden="true"
                          className={`w-2.5 h-2.5 rounded-full shrink-0 border transition-[transform,opacity,border-color] duration-200 ${
                            isSelected
                              ? 'scale-110 opacity-100 border-[var(--ink-primary)]'
                              : 'scale-90 opacity-65 border-[var(--border-strong)]'
                          }`}
                          style={{ backgroundColor: album.theme.accent }}
                        />
                      </span>
                    </div>

                    <span className="font-display text-sm sm:text-[15px] font-bold text-[var(--ink-primary)] leading-snug line-clamp-1">
                      {album.title}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
