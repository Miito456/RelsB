import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { ExternalLink, Loader2, Music2, Pause, Play } from 'lucide-react';
import {
  CHRONOLOGICAL_DISCOGRAPHY,
  UI_COPY,
  type AlbumItem,
  type Lang,
} from '../data/artistData';
import { officialAudio, type PlayerStatus } from '../utils/audioPlayer';

export interface DiscographyChronologyProps {
  lang: Lang;
  activeAlbum: AlbumItem;
  onActiveAlbumChange: (album: AlbumItem) => void;
  playingTrackId: string | null;
  audioStatus: PlayerStatus;
  onPlayAlbum: (album: AlbumItem) => void;
  onStopSound: () => void;
}

const TOTAL = CHRONOLOGICAL_DISCOGRAPHY.length;
const BAR_COUNT = 20;
const EASE_CINEMA: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function DiscographyChronology({
  lang,
  onActiveAlbumChange,
  playingTrackId,
  audioStatus,
  onPlayAlbum,
  onStopSound,
}: DiscographyChronologyProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smoothedBarsRef = useRef<number[]>(new Array<number>(BAR_COUNT).fill(0.16));

  const [activeIndex, setActiveIndex] = useState<number>(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // Update active album smoothly as user scrolls through the 14-album dissolve track
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const clamped = Math.min(0.9999, Math.max(0, latest));
    const idx = Math.min(TOTAL - 1, Math.floor(clamped * TOTAL));
    setActiveIndex((prev) => {
      if (prev !== idx) {
        onActiveAlbumChange(CHRONOLOGICAL_DISCOGRAPHY[idx]);
        return idx;
      }
      return prev;
    });
  });

  const currentAlbum = CHRONOLOGICAL_DISCOGRAPHY[activeIndex] ?? CHRONOLOGICAL_DISCOGRAPHY[0];
  const isCurrentPlaying = playingTrackId === currentAlbum.id;
  const isBuffering = isCurrentPlaying && audioStatus === 'loading';

  const jumpToAlbum = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const targetProgress = (index + 0.35) / TOTAL;
    const targetY = trackTop + targetProgress * scrollable;

    setActiveIndex(index);
    onActiveAlbumChange(CHRONOLOGICAL_DISCOGRAPHY[index]);
    window.scrollTo({
      top: targetY,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  // Compact minimalist audio spectrum bar synced to album colorimetry
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;
    const accent = currentAlbum.theme.accent;
    const secondary = currentAlbum.theme.secondary;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 260;
      const cssH = canvas.clientHeight || 30;

      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const gap = 4;
      const barW = Math.max(2, (cssW - gap * (BAR_COUNT - 1)) / BAR_COUNT);
      const levels = isCurrentPlaying ? officialAudio.getVisualizerLevels(BAR_COUNT) : null;
      const bars = smoothedBarsRef.current;

      const grad = ctx.createLinearGradient(0, cssH, cssW, 0);
      grad.addColorStop(0, accent);
      grad.addColorStop(1, secondary);

      for (let i = 0; i < BAR_COUNT; i += 1) {
        const target =
          isCurrentPlaying && !prefersReduced && levels
            ? (levels[i] ?? 0.2)
            : isCurrentPlaying
              ? 0.4 + 0.2 * Math.sin(i * 0.6)
              : 0.14 + 0.08 * Math.abs(Math.sin(i * 0.55 + 0.4));

        bars[i] += (target - bars[i]) * 0.25;
        const h = Math.max(3, bars[i] * (cssH - 2));
        ctx.fillStyle = isCurrentPlaying ? grad : 'rgba(246, 242, 235, 0.32)';
        ctx.globalAlpha = isCurrentPlaying ? 0.65 + bars[i] * 0.35 : 0.45;
        ctx.beginPath();
        ctx.roundRect(i * (barW + gap), cssH - h, barW, h, 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (isCurrentPlaying && !prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isCurrentPlaying, currentAlbum.theme.accent, currentAlbum.theme.secondary, prefersReduced]);

  const localizeType = (type: AlbumItem['type']) => {
    if (lang === 'es') return type;
    return type === 'Compilación' ? 'Compilation' : type;
  };

  const handleTogglePlay = () => {
    if (isCurrentPlaying) {
      onStopSound();
    } else {
      onPlayAlbum(currentAlbum);
    }
  };

  return (
    <section
      id="discografia"
      aria-label={UI_COPY.chronology.heading[lang]}
      className="relative era-morph"
      style={{ backgroundColor: currentAlbum.theme.bg }}
    >
      {/* Editorial Intro Band opening the 14-Album Chronology */}
      <div
        className="site-container pt-24 pb-14 lg:pt-32 lg:pb-16 border-b era-morph"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-8 items-end">
          <div className="min-w-0">
            <p
              className="font-serif-editorial text-xl sm:text-2xl tabular-nums era-morph"
              style={{ color: currentAlbum.theme.accent }}
            >
              2014 — 2026
            </p>
            <h2
              className="font-display font-extrabold tracking-[-0.03em] leading-[1.0] mt-2 text-[var(--ink-primary)]"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4.4rem)' }}
            >
              {UI_COPY.chronology.heading[lang]}
            </h2>
          </div>

          <p className="text-base sm:text-lg leading-relaxed text-[var(--ink-secondary)] max-w-xl">
            {UI_COPY.chronology.intro[lang]}
          </p>
        </div>
      </div>

      {/* Pinned Full-Viewport Scroll-Dissolving 14-Album Cinema Track */}
      <div
        ref={trackRef}
        className="relative"
        style={{ height: `${TOTAL * 78}svh` }}
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center">
          {/* Layer 1: Full-Bleed Dissolving Official Album Cover Backgrounds */}
          <div aria-hidden="true" className="absolute inset-0">
            <AnimatePresence mode="sync">
              <motion.div
                key={currentAlbum.id}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 1.07, filter: 'blur(10px)' }
                }
                animate={{ opacity: 1, scale: 1.01, filter: 'blur(0px)' }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.96, filter: 'blur(12px)' }
                }
                transition={{ duration: prefersReduced ? 0 : 0.78, ease: EASE_CINEMA }}
                className="absolute inset-0 will-change-transform"
              >
                <img
                  src={currentAlbum.coverImage}
                  alt=""
                  className="w-full h-full object-cover object-center opacity-42"
                />
                {/* Tailored Album Colorimetry Grade Glaze (keeps real art glowing with AA text legibility) */}
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(125deg, color-mix(in srgb, ${currentAlbum.theme.bg} 86%, transparent) 0%, color-mix(in srgb, ${currentAlbum.theme.bg} 56%, transparent) 46%, color-mix(in srgb, ${currentAlbum.theme.surface} 84%, transparent) 100%)`,
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, color-mix(in srgb, ${currentAlbum.theme.bg} 66%, transparent) 0%, transparent 30%, color-mix(in srgb, ${currentAlbum.theme.bg} 90%, transparent) 100%)`,
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Layer 2: Unboxed Harmonized Editorial Foreground Content */}
          <div className="relative z-10 site-container py-20 lg:pr-24">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentAlbum.id}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -18 }}
                transition={{ duration: prefersReduced ? 0 : 0.48, ease: EASE_CINEMA }}
                className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] gap-8 lg:gap-14 items-center"
              >
                {/* Left: Clean Unboxed Official Sleeve + Subtle Spinning Vinyl Peek + Colorimetry Bar */}
                <div className="min-w-0 flex flex-col gap-5 max-w-[300px] sm:max-w-[380px]">
                  <div className="relative flex items-center pr-[16%] sm:pr-[20%]">
                    {/* Protruding Vinyl LP Edge */}
                    <div
                      aria-hidden="true"
                      className="absolute top-[6%] bottom-[6%] right-[2%] aspect-square transition-transform duration-700 ease-[var(--ease-expo)]"
                      style={{
                        transform: isCurrentPlaying ? 'translateX(8%)' : 'translateX(-8%)',
                      }}
                    >
                      <div
                        className={`w-full h-full rounded-full border border-white/20 flex items-center justify-center ${
                          isCurrentPlaying ? 'vinyl-spinning' : 'vinyl-paused'
                        }`}
                        style={{
                          boxShadow: 'var(--shadow-vinyl)',
                          background:
                            'radial-gradient(circle at center, #141414 0%, #090909 55%, #161616 74%, #090909 100%)',
                        }}
                      >
                        <div
                          className="w-[34%] h-[34%] rounded-full border-2 flex items-center justify-center"
                          style={{
                            backgroundColor: currentAlbum.theme.accent,
                            borderColor: currentAlbum.theme.secondary,
                          }}
                        >
                          <div className="w-2.5 h-2.5 rounded-full bg-[var(--bg-obsidian)]" />
                        </div>
                      </div>
                    </div>

                    {/* Sharp Official Album Artwork */}
                    <div
                      className="relative z-10 w-full aspect-square overflow-hidden border"
                      style={{
                        borderRadius: 'var(--radius-sm)',
                        borderColor: `color-mix(in srgb, ${currentAlbum.theme.accent} 58%, transparent)`,
                        boxShadow: 'var(--shadow-stage)',
                      }}
                    >
                      <img
                        src={currentAlbum.coverImage}
                        alt={`${currentAlbum.title} — Rels B (${currentAlbum.year})`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Album Colorimetry Pigment Bar + Live Canvas Spectrum */}
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-[var(--ink-secondary)] truncate">
                        {currentAlbum.theme.paletteName[lang]}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                        <span
                          className="w-5 h-1.5 rounded-full"
                          style={{ backgroundColor: currentAlbum.theme.accent }}
                        />
                        <span
                          className="w-5 h-1.5 rounded-full"
                          style={{ backgroundColor: currentAlbum.theme.secondary }}
                        />
                        <span
                          className="w-5 h-1.5 rounded-full border border-white/25"
                          style={{ backgroundColor: currentAlbum.theme.surface }}
                        />
                      </div>
                    </div>

                    <canvas
                      ref={canvasRef}
                      aria-hidden="true"
                      className="w-full h-7 block"
                    />
                  </div>
                </div>

                {/* Right: Monumental Editorial Liner Notes (Zero Boxed Cards) */}
                <div className="min-w-0 flex flex-col gap-4 sm:gap-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span
                      className="font-display font-extrabold tabular-nums leading-none tracking-[-0.04em]"
                      style={{
                        fontSize: 'clamp(2.4rem, 5.2vw, 4.4rem)',
                        color: currentAlbum.theme.accent,
                      }}
                    >
                      {currentAlbum.year}
                    </span>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
                      <span>{localizeType(currentAlbum.type)}</span>
                      <span>{currentAlbum.releaseDate[lang]}</span>
                      <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                        {String(activeIndex + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}
                      </span>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <h3
                      className="font-display font-extrabold tracking-[-0.03em] leading-[1.02] text-[var(--ink-primary)]"
                      style={{ fontSize: 'clamp(2rem, 4.4vw, 3.6rem)' }}
                    >
                      {currentAlbum.title}
                    </h3>
                    <p
                      className="font-serif-editorial italic text-lg sm:text-2xl mt-1.5"
                      style={{ color: currentAlbum.theme.secondary }}
                    >
                      {currentAlbum.moodLabel[lang]}
                    </p>
                  </div>

                  <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-[var(--ink-primary)]/90 max-w-2xl">
                    {currentAlbum.summary[lang]}
                  </p>

                  {/* Hairline Tracklist (Zero Boxed Cards) */}
                  <div className="pt-2">
                    <p className="text-xs font-medium text-[var(--ink-muted)] mb-2">
                      {UI_COPY.chronology.keyTracksLabel[lang]} — {currentAlbum.label}
                    </p>
                    <ul className="list-none p-0 m-0 flex flex-wrap gap-x-5 gap-y-2">
                      {currentAlbum.keyTracks.slice(0, 5).map((track) => (
                        <li
                          key={track}
                          className="inline-flex items-center gap-2 text-xs sm:text-sm text-[var(--ink-primary)]"
                        >
                          <Music2
                            className="w-3.5 h-3.5 shrink-0"
                            style={{ color: currentAlbum.theme.accent }}
                            aria-hidden="true"
                          />
                          <span>{track}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Clean Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-pressed={isCurrentPlaying}
                      className="inline-flex items-center gap-2.5 rounded-full min-h-[44px] px-5 py-2.5 text-sm font-semibold interactive-lift cursor-pointer"
                      style={{
                        backgroundColor: currentAlbum.theme.accent,
                        color: currentAlbum.theme.inkOnAccent,
                      }}
                    >
                      {isBuffering ? (
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      ) : isCurrentPlaying ? (
                        <Pause className="w-4 h-4 shrink-0" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5 shrink-0" />
                      )}
                      <span>
                        {isCurrentPlaying
                          ? UI_COPY.chronology.stopPreview[lang]
                          : currentAlbum.previewTrack
                            ? `${UI_COPY.chronology.listenPreview[lang]}: ${currentAlbum.previewTrack}`
                            : UI_COPY.chronology.listenPreview[lang]}
                      </span>
                    </button>

                    <a
                      href={`https://open.spotify.com/search/${encodeURIComponent(currentAlbum.spotifyQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] border-b border-white/30 hover:border-white transition-colors duration-200"
                    >
                      <span>{UI_COPY.chronology.openSpotify[lang]}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>

                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(currentAlbum.youtubeQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border-b border-transparent hover:border-white/40 transition-colors duration-200"
                    >
                      <span>{UI_COPY.chronology.openYoutube[lang]}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right-Edge Vertical Chronology Year Rail (Desktop) */}
          <nav
            aria-label={lang === 'es' ? 'Saltar a un álbum de la cronología' : 'Jump to album in chronology'}
            className="hidden lg:flex flex-col items-end gap-1.5 absolute right-6 xl:right-10 top-1/2 -translate-y-1/2 z-20"
          >
            {CHRONOLOGICAL_DISCOGRAPHY.map((album, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => jumpToAlbum(idx)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`${album.year} ${album.title}`}
                  className="group flex items-center gap-2.5 py-0.5 cursor-pointer"
                >
                  <span
                    className="text-[11px] tabular-nums font-medium transition-opacity duration-200"
                    style={{
                      color: isCurrent ? album.theme.accent : 'var(--ink-secondary)',
                      opacity: isCurrent ? 1 : 0.82,
                    }}
                  >
                    {album.year}
                  </span>
                  <span
                    className="block h-[2px] rounded-full transition-transform duration-300 origin-right"
                    style={{
                      width: isCurrent ? '26px' : '12px',
                      backgroundColor: isCurrent ? album.theme.accent : 'rgba(246,242,235,0.34)',
                    }}
                  />
                </button>
              );
            })}
          </nav>

          {/* Compact Bottom Progress Hairline + Mobile Album Jump Controls */}
          <div className="absolute bottom-5 inset-x-0 z-20 site-container flex items-center justify-between gap-4">
            <div className="flex-1 h-[2px] rounded-full overflow-hidden bg-white/15">
              <div
                className="h-full w-full origin-left transition-transform duration-300"
                style={{
                  transform: `scaleX(${(activeIndex + 1) / TOTAL})`,
                  backgroundColor: currentAlbum.theme.accent,
                }}
              />
            </div>

            <div className="flex lg:hidden items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => jumpToAlbum(Math.max(0, activeIndex - 1))}
                className="min-h-[40px] px-3 text-xs font-semibold rounded-full border border-white/25 text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
              >
                {lang === 'es' ? 'Anterior' : 'Prev'}
              </button>
              <button
                type="button"
                disabled={activeIndex === TOTAL - 1}
                onClick={() => jumpToAlbum(Math.min(TOTAL - 1, activeIndex + 1))}
                className="min-h-[40px] px-3 text-xs font-semibold rounded-full border border-white/25 text-[var(--ink-primary)] disabled:opacity-35 cursor-pointer"
              >
                {lang === 'es' ? 'Siguiente' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
