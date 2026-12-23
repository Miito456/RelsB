import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ExternalLink, Loader2, Pause, Play, RotateCw } from 'lucide-react';
import {
  CHRONOLOGICAL_DISCOGRAPHY,
  UI_COPY,
  type AlbumItem,
  type Lang,
} from '../data/artistData';
import { ALBUM_TRACKLISTS, type AlbumTrackEntry } from '../data/albumTracklists';
import { officialAudio, type PlayerStatus } from '../utils/audioPlayer';

export interface DiscographyChronologyProps {
  lang: Lang;
  activeAlbum: AlbumItem;
  onActiveAlbumChange: (album: AlbumItem) => void;
  playingTrackId: string | null;
  audioStatus: PlayerStatus;
  onPlayAlbum: (album: AlbumItem) => void;
  onPlayTrackFromAlbum: (album: AlbumItem, track: AlbumTrackEntry, trackKey: string) => void;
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
  onPlayTrackFromAlbum,
  onStopSound,
}: DiscographyChronologyProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const smoothedBarsRef = useRef<number[]>(new Array<number>(BAR_COUNT).fill(0.16));

  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isBackSide, setIsBackSide] = useState<boolean>(false);
  const [manualFlipOverride, setManualFlipOverride] = useState<boolean | null>(null);

  // Continuous local progress [0..1] inside the active album slice
  const localProgressMV = useMotionValue(0);
  const smoothLocal = useSpring(localProgressMV, { stiffness: 170, damping: 28, mass: 0.5 });

  // Target flip angle (driven continuously by scroll OR manual button override)
  const targetFlipDeg = useMotionValue(0);
  const flipRotateY = useSpring(targetFlipDeg, { stiffness: 145, damping: 24, mass: 0.65 });

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  // Update active album index + continuous 3D flip rotation + kinetic typography drift on scroll
  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const clamped = Math.min(0.9999, Math.max(0, latest));
    const exactPos = clamped * TOTAL;
    const idx = Math.min(TOTAL - 1, Math.floor(exactPos));
    const localP = exactPos - idx; // 0..1 within this album's chapter

    localProgressMV.set(localP);

    if (idx !== activeIndex) {
      setActiveIndex(idx);
      setManualFlipOverride(null);
      onActiveAlbumChange(CHRONOLOGICAL_DISCOGRAPHY[idx]);
    }

    if (manualFlipOverride === null) {
      if (prefersReduced) {
        const flipped = localP >= 0.5;
        targetFlipDeg.set(flipped ? 180 : 0);
        setIsBackSide(flipped);
      } else {
        // 0.00 -> 0.30: Front Cover steady (0 deg)
        // 0.30 -> 0.64: Smooth scrubbed 3D 180-deg rotation!
        // 0.64 -> 1.00: Back Cover (Contraportada + Complete Tracklist) locked at 180 deg!
        const flipPhase = Math.min(1, Math.max(0, (localP - 0.3) / 0.34));
        const deg = flipPhase * 180;
        targetFlipDeg.set(deg);
        setIsBackSide(deg >= 90);
      }
    }
  });

  const currentAlbum = CHRONOLOGICAL_DISCOGRAPHY[activeIndex] ?? CHRONOLOGICAL_DISCOGRAPHY[0];
  const currentTracks = ALBUM_TRACKLISTS[currentAlbum.id] ?? [];
  const isOddAlbum = activeIndex % 2 === 1;

  // Kinetic Typography transforms driven by localProgress inside each album:
  // Title changes scale and drifts horizontally across the stage as the album flips!
  const titleScale = useTransform(
    smoothLocal,
    [0, 0.45, 0.85],
    prefersReduced ? [1, 1, 1] : [1.05, 0.94, 0.88]
  );
  const titleDriftX = useTransform(
    smoothLocal,
    [0, 0.5, 1],
    prefersReduced
      ? ['0px', '0px', '0px']
      : isOddAlbum
        ? ['18px', '0px', '-18px']
        : ['-18px', '0px', '18px']
  );
  const yearDriftX = useTransform(
    smoothLocal,
    [0, 1],
    prefersReduced
      ? ['0px', '0px']
      : isOddAlbum
        ? ['-20px', '20px']
        : ['20px', '-20px']
  );
  const yearScale = useTransform(
    smoothLocal,
    [0, 0.5, 1],
    prefersReduced ? [1, 1, 1] : [1.08, 0.96, 0.9]
  );

  // Manual flip toggle lets the visitor spin the album cover back & forth on click anytime
  const handleManualFlip = () => {
    const nextFlipped = !isBackSide;
    setManualFlipOverride(nextFlipped);
    setIsBackSide(nextFlipped);
    targetFlipDeg.set(nextFlipped ? 180 : 0);
  };

  const isAlbumOrTrackPlaying =
    playingTrackId === currentAlbum.id ||
    (playingTrackId?.startsWith(`${currentAlbum.id}::`) ?? false);
  const isBuffering = isAlbumOrTrackPlaying && audioStatus === 'loading';

  const jumpToAlbum = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    // Land cleanly on the Front Cover Showcase phase (0.14 into that album slice)
    const targetProgress = (index + 0.14) / TOTAL;
    const targetY = trackTop + targetProgress * scrollable;

    setActiveIndex(index);
    setManualFlipOverride(null);
    setIsBackSide(false);
    targetFlipDeg.set(0);
    onActiveAlbumChange(CHRONOLOGICAL_DISCOGRAPHY[index]);

    window.scrollTo({
      top: targetY,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  // Minimalist monochrome-plus-whisper-pigment live audio spectrum
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;
    const accent = currentAlbum.theme.accent;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 260;
      const cssH = canvas.clientHeight || 26;

      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const gap = 4;
      const barW = Math.max(2, (cssW - gap * (BAR_COUNT - 1)) / BAR_COUNT);
      const levels = isAlbumOrTrackPlaying ? officialAudio.getVisualizerLevels(BAR_COUNT) : null;
      const bars = smoothedBarsRef.current;

      for (let i = 0; i < BAR_COUNT; i += 1) {
        const target =
          isAlbumOrTrackPlaying && !prefersReduced && levels
            ? (levels[i] ?? 0.2)
            : isAlbumOrTrackPlaying
              ? 0.42 + 0.18 * Math.sin(i * 0.6)
              : 0.14 + 0.08 * Math.abs(Math.sin(i * 0.55 + 0.4));

        bars[i] += (target - bars[i]) * 0.25;
        const h = Math.max(3, bars[i] * (cssH - 2));
        ctx.fillStyle = isAlbumOrTrackPlaying ? accent : 'rgba(244, 243, 240, 0.36)';
        ctx.globalAlpha = isAlbumOrTrackPlaying ? 0.72 + bars[i] * 0.28 : 0.48;
        ctx.beginPath();
        ctx.roundRect(i * (barW + gap), cssH - h, barW, h, 1.5);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (isAlbumOrTrackPlaying && !prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isAlbumOrTrackPlaying, currentAlbum.theme.accent, prefersReduced]);

  const localizeType = (type: AlbumItem['type']) => {
    if (lang === 'es') return type;
    return type === 'Compilación' ? 'Compilation' : type;
  };

  const handleToggleMainPlay = () => {
    if (isAlbumOrTrackPlaying) {
      onStopSound();
    } else {
      onPlayAlbum(currentAlbum);
    }
  };

  const catalogNumber = `FLKK-${String(activeIndex + 1).padStart(2, '0')}`;

  return (
    <section
      id="discografia"
      aria-label={UI_COPY.chronology.heading[lang]}
      className="relative"
      style={{ backgroundColor: 'var(--bg-obsidian)' }}
    >
      {/* Editorial Intro Header */}
      <div
        className="site-container pt-16 pb-12 lg:pt-20 lg:pb-14 border-b"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] gap-8 items-end">
          <div className="min-w-0">
            <p className="font-serif-editorial italic text-xl sm:text-2xl tabular-nums text-[var(--ink-secondary)]">
              2014 — 2026
            </p>
            <h2
              className="font-display font-extrabold tracking-[-0.03em] leading-[0.98] mt-2 text-[var(--ink-primary)]"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4.4rem)' }}
            >
              {UI_COPY.chronology.heading[lang]}
            </h2>
          </div>

          <p className="text-base sm:text-lg leading-relaxed text-[var(--ink-secondary)] max-w-xl">
            {lang === 'es'
              ? 'Cada obra gira 180° al avanzar el scroll para revelar su contraportada física con el tracklist completo, créditos y escucha directa de cada tema.'
              : 'Every album flips 180° as you scroll to reveal its physical back sleeve with the full verified tracklist, liner credits, and instant track previews.'}
          </p>
        </div>
      </div>

      {/* Pinned 14-Album 3D Scroll-Flip Cinema Track */}
      <div
        ref={trackRef}
        className="relative"
        style={{ height: `${TOTAL * 145}svh` }}
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center">
          {/* Layer 1: Dissolving 35mm Noir Full-Bleed Album Background */}
          <div aria-hidden="true" className="absolute inset-0">
            <AnimatePresence mode="sync">
              <motion.div
                key={currentAlbum.id}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 1.08, filter: 'blur(14px)' }
                }
                animate={{ opacity: 1, scale: 1.02, filter: 'blur(0px)' }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.95, filter: 'blur(16px)' }
                }
                transition={{ duration: prefersReduced ? 0 : 0.85, ease: EASE_CINEMA }}
                className="absolute inset-0 will-change-transform"
              >
                {/* Desaturated 35mm darkroom wash letting the real album atmosphere breathe in monochrome noir */}
                <img
                  src={currentAlbum.coverImage}
                  alt=""
                  className="w-full h-full object-cover object-center opacity-24 grayscale-[65%] contrast-125"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(125deg, rgba(7,7,7,0.92) 0%, rgba(7,7,7,0.68) 46%, rgba(12,12,12,0.92) 100%)',
                  }}
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(7,7,7,0.78) 0%, transparent 30%, rgba(7,7,7,0.96) 100%)',
                  }}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Layer 2: Dynamic Alternating Editorial Stage + 3D 180-deg Flipping LP Sleeve */}
          <div className="relative z-10 site-container py-16 lg:pr-24">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentAlbum.id}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -18 }}
                transition={{ duration: prefersReduced ? 0 : 0.45, ease: EASE_CINEMA }}
                className={`grid grid-cols-1 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] gap-8 lg:gap-14 items-center ${
                  isOddAlbum ? 'lg:[&>*:first-child]:order-2 lg:[&>*:last-child]:order-1' : ''
                }`}
              >
                {/* SIDE A / B: True 3D 180-Degree Flipping LP Sleeve */}
                <div className="min-w-0 flex flex-col gap-4 w-full max-w-[330px] sm:max-w-[420px] mx-auto lg:mx-0">
                  <div className="album-flip-scene relative w-full aspect-square">
                    <motion.div
                      style={{ rotateY: flipRotateY }}
                      className="album-flip-card relative w-full h-full"
                    >
                      {/* FRONT FACE (0 deg): Sharp Full-Color Official Album Artwork */}
                      <div
                        className="album-face absolute inset-0 overflow-hidden border"
                        style={{
                          borderRadius: 'var(--radius-sm)',
                          borderColor: 'rgba(244, 243, 240, 0.24)',
                          boxShadow: 'var(--shadow-stage)',
                          backgroundColor: 'var(--bg-surface)',
                        }}
                      >
                        <img
                          src={currentAlbum.coverImage}
                          alt={`${currentAlbum.title} — Rels B (${currentAlbum.year})`}
                          className="w-full h-full object-cover"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
                          style={{
                            background:
                              'linear-gradient(to top, rgba(7,7,7,0.82) 0%, transparent 100%)',
                          }}
                        />
                        <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-xs text-[var(--ink-primary)]">
                          <span className="font-semibold tabular-nums">{catalogNumber}</span>
                          <span className="text-[var(--ink-secondary)]">
                            {lang === 'es' ? 'Portada oficial' : 'Official front sleeve'}
                          </span>
                        </div>
                      </div>

                      {/* BACK FACE (180 deg): Authentic Printed Vinyl Contraportada with FULL Tracklist */}
                      <div
                        className="album-face-back absolute inset-0 flex flex-col justify-between p-4 sm:p-6 border overflow-hidden"
                        style={{
                          borderRadius: 'var(--radius-sm)',
                          backgroundColor: '#0c0c0c',
                          borderColor: `color-mix(in srgb, ${currentAlbum.theme.accent} 55%, rgba(244,243,240,0.22))`,
                          boxShadow: 'var(--shadow-stage)',
                        }}
                      >
                        {/* Back Cover Header */}
                        <div
                          className="pb-2.5 border-b flex items-baseline justify-between gap-2"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <div className="min-w-0">
                            <p className="font-display font-bold text-sm sm:text-base text-[var(--ink-primary)] truncate">
                              {currentAlbum.title}
                            </p>
                            <p className="text-xs text-[var(--ink-muted)] truncate">
                              {currentAlbum.label}
                            </p>
                          </div>
                          <span
                            className="text-xs font-semibold tabular-nums shrink-0"
                            style={{ color: currentAlbum.theme.accent }}
                          >
                            {currentTracks.length} {lang === 'es' ? 'temas' : 'tracks'}
                          </span>
                        </div>

                        {/* Complete Verified Tracklist — Click any song to hear its real 30s preview! */}
                        <ol className="tracklist-scroll list-none p-0 my-2.5 flex-1 overflow-y-auto divide-y divide-white/10">
                          {currentTracks.map((track, tIdx) => {
                            const trackKey = `${currentAlbum.id}::${tIdx}`;
                            const isThisTrackPlaying = playingTrackId === trackKey;
                            const hasPreview = Boolean(track.previewUrl);

                            return (
                              <li key={`${track.title}-${tIdx}`} className="py-1.5">
                                {hasPreview ? (
                                  <button
                                    type="button"
                                    onClick={() => onPlayTrackFromAlbum(currentAlbum, track, trackKey)}
                                    className="w-full flex items-center justify-between gap-2 text-left group cursor-pointer"
                                    aria-label={
                                      isThisTrackPlaying
                                        ? `${lang === 'es' ? 'Pausar' : 'Pause'} ${track.title}`
                                        : `${lang === 'es' ? 'Reproducir' : 'Play'} ${track.title}`
                                    }
                                  >
                                    <span className="flex items-center gap-2 min-w-0">
                                      <span
                                        className="w-4 text-xs tabular-nums shrink-0"
                                        style={{
                                          color: isThisTrackPlaying
                                            ? currentAlbum.theme.accent
                                            : 'var(--ink-muted)',
                                        }}
                                      >
                                        {isThisTrackPlaying ? (
                                          <Pause className="w-3 h-3 inline" />
                                        ) : (
                                          String(tIdx + 1).padStart(2, '0')
                                        )}
                                      </span>
                                      <span
                                        className="text-xs sm:text-[13px] truncate transition-colors duration-150 group-hover:text-[var(--ink-primary)]"
                                        style={{
                                          color: isThisTrackPlaying
                                            ? currentAlbum.theme.accent
                                            : 'var(--ink-primary)',
                                          fontWeight: isThisTrackPlaying ? 600 : 400,
                                        }}
                                      >
                                        {track.title}
                                      </span>
                                    </span>
                                    <span className="text-xs tabular-nums text-[var(--ink-muted)] shrink-0">
                                      {track.duration}
                                    </span>
                                  </button>
                                ) : (
                                  <div className="w-full flex items-center justify-between gap-2">
                                    <span className="flex items-center gap-2 min-w-0">
                                      <span className="w-4 text-xs tabular-nums text-[var(--ink-muted)] shrink-0">
                                        {String(tIdx + 1).padStart(2, '0')}
                                      </span>
                                      <span className="text-xs sm:text-[13px] text-[var(--ink-secondary)] truncate">
                                        {track.title}
                                      </span>
                                    </span>
                                    <span className="text-xs tabular-nums text-[var(--ink-muted)] shrink-0">
                                      {track.duration}
                                    </span>
                                  </div>
                                )}
                              </li>
                            );
                          })}
                        </ol>

                        {/* Back Cover Archival Footer */}
                        <div
                          className="pt-2 border-t flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <span className="tabular-nums">
                            {catalogNumber} — {currentAlbum.year}
                          </span>
                          <span>
                            {lang === 'es' ? 'Pulsa un tema para escuchar' : 'Click a track to preview'}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  </div>

                  {/* Flip Control + Subtle Album Pigment Bar + Live Canvas Spectrum */}
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleManualFlip}
                        className="inline-flex items-center gap-2 min-h-[40px] text-xs font-medium text-[var(--ink-primary)] border-b border-white/30 hover:border-white transition-colors duration-200 cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {isBackSide
                            ? lang === 'es'
                              ? 'Ver portada frontal'
                              : 'Show front cover'
                            : lang === 'es'
                              ? 'Girar portada — Ver tracklist'
                              : 'Flip sleeve — View tracklist'}
                        </span>
                      </button>

                      <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                        <span
                          className="w-4 h-1 rounded-full"
                          style={{ backgroundColor: currentAlbum.theme.accent }}
                        />
                        <span
                          className="w-4 h-1 rounded-full"
                          style={{ backgroundColor: currentAlbum.theme.secondary }}
                        />
                      </div>
                    </div>

                    <canvas ref={canvasRef} aria-hidden="true" className="w-full h-6 block" />
                  </div>
                </div>

                {/* OPPOSITE SIDE: Dynamic Scroll-Shifting Typography & Expanded Album Dossier */}
                <div
                  className={`min-w-0 flex flex-col gap-4 sm:gap-5 ${
                    isOddAlbum ? 'lg:items-end lg:text-right' : 'lg:items-start lg:text-left'
                  }`}
                >
                  {/* Kinetic Counter-Drifting Year & Index Header */}
                  <div
                    className={`w-full flex flex-wrap items-baseline justify-between gap-4 border-b pb-3 ${
                      isOddAlbum ? 'lg:flex-row-reverse' : ''
                    }`}
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <motion.span
                      style={{
                        x: yearDriftX,
                        scale: yearScale,
                        fontSize: 'clamp(2.5rem, 5.4vw, 4.6rem)',
                        color: currentAlbum.theme.accent,
                      }}
                      className="font-display font-extrabold tabular-nums leading-none tracking-[-0.04em] will-change-transform inline-block"
                    >
                      {currentAlbum.year}
                    </motion.span>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
                      <span>{localizeType(currentAlbum.type)}</span>
                      <span>{currentAlbum.releaseDate[lang]}</span>
                      <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                        {String(activeIndex + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}
                      </span>
                    </div>
                  </div>

                  {/* Kinetic Scaling & Side-Drifting Album Title */}
                  <motion.div
                    style={{
                      x: titleDriftX,
                      scale: titleScale,
                      transformOrigin: isOddAlbum ? 'right center' : 'left center',
                    }}
                    className="min-w-0 will-change-transform"
                  >
                    <h3
                      className="font-display font-extrabold tracking-[-0.03em] leading-[1.0] text-[var(--ink-primary)]"
                      style={{ fontSize: 'clamp(2rem, 4.6vw, 3.8rem)' }}
                    >
                      {currentAlbum.title}
                    </h3>
                    <p className="font-serif-editorial italic text-xl sm:text-2xl mt-1.5 text-[var(--ink-secondary)]">
                      {currentAlbum.moodLabel[lang]}
                    </p>
                  </motion.div>

                  {/* Rich Editorial Album Dossier */}
                  <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-[var(--ink-primary)]/90 max-w-2xl">
                    {currentAlbum.summary[lang]}
                  </p>

                  {/* Expanded Album Metadata Ledger (Label, Track Count, Collaborators, Flip State) */}
                  <dl
                    className={`w-full grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t m-0 ${
                      isOddAlbum ? 'lg:text-right' : 'lg:text-left'
                    }`}
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="min-w-0">
                      <dt className="text-xs text-[var(--ink-muted)]">
                        {lang === 'es' ? 'Sello y era' : 'Label & era'}
                      </dt>
                      <dd className="m-0 mt-1 text-sm font-medium text-[var(--ink-primary)]">
                        {currentAlbum.label}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="text-xs text-[var(--ink-muted)]">
                        {lang === 'es' ? 'Colaboraciones' : 'Collaborations'}
                      </dt>
                      <dd className="m-0 mt-1 text-sm font-medium text-[var(--ink-primary)]">
                        {currentAlbum.collaborators.join(', ')}
                      </dd>
                    </div>

                    <div className="min-w-0">
                      <dt className="text-xs text-[var(--ink-muted)]">
                        {lang === 'es' ? 'Estado del vinilo' : 'Sleeve view'}
                      </dt>
                      <dd
                        className="m-0 mt-1 text-sm font-medium"
                        style={{ color: currentAlbum.theme.accent }}
                      >
                        {isBackSide
                          ? lang === 'es'
                            ? `Contraportada (${currentTracks.length} temas)`
                            : `Back sleeve (${currentTracks.length} tracks)`
                          : lang === 'es'
                            ? 'Portada — sigue bajando para girar'
                            : 'Front cover — scroll to flip'}
                      </dd>
                    </div>
                  </dl>

                  {/* Clean Actions */}
                  <div
                    className={`flex flex-wrap items-center gap-4 pt-2 ${
                      isOddAlbum ? 'lg:justify-end' : 'lg:justify-start'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={handleToggleMainPlay}
                      aria-pressed={isAlbumOrTrackPlaying}
                      className="inline-flex items-center gap-2.5 rounded-full min-h-[44px] px-5 py-2.5 text-sm font-semibold interactive-lift cursor-pointer"
                      style={{
                        backgroundColor: 'var(--ink-primary)',
                        color: 'var(--ink-dark)',
                      }}
                    >
                      {isBuffering ? (
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      ) : isAlbumOrTrackPlaying ? (
                        <Pause className="w-4 h-4 shrink-0" />
                      ) : (
                        <Play className="w-4 h-4 ml-0.5 shrink-0" />
                      )}
                      <span>
                        {isAlbumOrTrackPlaying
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
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 text-sm font-medium text-[var(--ink-primary)] border-b border-white/30 hover:border-white transition-colors duration-200"
                    >
                      <span>{UI_COPY.chronology.openSpotify[lang]}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>

                    <a
                      href={`https://www.youtube.com/results?search_query=${encodeURIComponent(currentAlbum.youtubeQuery)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 text-sm font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border-b border-transparent hover:border-white/40 transition-colors duration-200"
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
                    className="text-xs tabular-nums font-medium transition-opacity duration-200"
                    style={{
                      color: isCurrent ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                      opacity: isCurrent ? 1 : 0.82,
                    }}
                  >
                    {album.year}
                  </span>
                  <span
                    className="block h-[2px] rounded-full transition-transform duration-300 origin-right"
                    style={{
                      width: isCurrent ? '26px' : '12px',
                      backgroundColor: isCurrent ? album.theme.accent : 'rgba(244,243,240,0.36)',
                    }}
                  />
                </button>
              );
            })}
          </nav>

          {/* Bottom Hairline Progress + Mobile Navigation */}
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
