import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { Loader2, Pause, Play, RotateCw, Volume2 } from 'lucide-react';

function SpotifyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.58 14.42a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.11-10.55-1.15a.75.75 0 1 1-.33-1.46c4.58-1.05 8.5-.6 11.66 1.33.36.22.47.68.25 1.03zm1.22-2.72a.94.94 0 0 1-1.29.31c-3.23-1.99-8.15-2.56-11.97-1.4a.94.94 0 0 1-.55-1.8c4.36-1.32 9.79-.68 13.5 1.6.44.27.58.85.31 1.29zm.1-2.83C14.03 8.57 7.64 8.36 3.94 9.48a1.12 1.12 0 0 1-.65-2.15c4.25-1.29 11.31-1.04 15.77 1.61a1.12 1.12 0 0 1-1.16 1.93z" />
    </svg>
  );
}

function YouTubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.75 2.75 0 0 0 2.42 7.2 28.6 28.6 0 0 0 1.96 12a28.6 28.6 0 0 0 .46 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95c.46-1.71.46-4.81.46-4.81s0-3.1-.46-4.81zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
    </svg>
  );
}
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
  deckMuted: boolean;
  onPlayAlbum: (album: AlbumItem) => void;
  onPlayTrackFromAlbum: (album: AlbumItem, track: AlbumTrackEntry, trackKey: string) => void;
  onStopSound: () => void;
  onUnlockDeckAudio: () => void;
}

const TOTAL = CHRONOLOGICAL_DISCOGRAPHY.length;
const SLICE = 1 / TOTAL;
const BAR_COUNT = 20;

interface AlbumSlideProps {
  album: AlbumItem;
  index: number;
  isActive: boolean;
  scrollYProgress: MotionValue<number>;
  prefersReduced: boolean;
  lang: Lang;
  playingTrackId: string | null;
  audioStatus: PlayerStatus;
  onPlayAlbum: (album: AlbumItem) => void;
  onPlayTrackFromAlbum: (album: AlbumItem, track: AlbumTrackEntry, trackKey: string) => void;
  onStopSound: () => void;
}

function AlbumSlide({
  album,
  index,
  isActive,
  scrollYProgress,
  prefersReduced,
  lang,
  playingTrackId,
  audioStatus,
  onPlayAlbum,
  onPlayTrackFromAlbum,
  onStopSound,
}: AlbumSlideProps) {
  const tracks = ALBUM_TRACKLISTS[album.id] ?? [];
  const isOdd = index % 2 === 1;
  const catalogNumber = `FLKK-${String(index + 1).padStart(2, '0')}`;

  // Exact deterministic scroll boundaries for this album slice [start, end]
  const start = index * SLICE;
  const end = (index + 1) * SLICE;
  const isFirst = index === 0;
  const isLast = index === TOTAL - 1;

  // Cross-dissolve overlap windows so outgoing album fades smoothly while incoming album dissolves in
  const fadeInStart = isFirst ? 0 : Math.max(0, start - SLICE * 0.14);
  const fadeInEnd = isFirst ? 0.0001 : start + SLICE * 0.12;
  const fadeOutStart = isLast ? 0.9999 : end - SLICE * 0.14;
  const fadeOutEnd = isLast ? 1 : Math.min(1, end + SLICE * 0.12);

  // Per-slide 3D flip window (happens calmly in the middle of the album's showcase, never spins backward on exit!)
  const flipStart = start + SLICE * 0.34;
  const flipEnd = start + SLICE * 0.62;

  // 1. Pure GPU Cross-Dissolve Opacity
  const slideOpacity = useTransform(
    scrollYProgress,
    isFirst
      ? [0, fadeOutStart, fadeOutEnd]
      : isLast
        ? [fadeInStart, fadeInEnd, 1]
        : [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd],
    isFirst ? [1, 1, 0] : isLast ? [0, 1, 1] : [0, 1, 1, 0]
  );

  // 2. Background full-bleed cover subtle zoom & dissolve
  const bgScale = useTransform(
    scrollYProgress,
    [fadeInStart, fadeOutEnd],
    prefersReduced ? [1.01, 1.01] : [1.08, 0.99]
  );

  // 3. Foreground gentle vertical glide on enter/exit (pure cinema dissolve, zero jumpy mount/unmount)
  const contentY = useTransform(
    scrollYProgress,
    isFirst
      ? [0, fadeOutStart, fadeOutEnd]
      : isLast
        ? [fadeInStart, fadeInEnd, 1]
        : [fadeInStart, fadeInEnd, fadeOutStart, fadeOutEnd],
    prefersReduced
      ? isFirst || isLast
        ? ['0px', '0px', '0px']
        : ['0px', '0px', '0px', '0px']
      : isFirst
        ? ['0px', '0px', '-24px']
        : isLast
          ? ['28px', '0px', '0px']
          : ['28px', '0px', '0px', '-24px']
  );

  // 4. Independent per-album scroll-scrubbed 3D rotation (0 deg -> 180 deg)
  const scrollFlipDeg = useTransform(
    scrollYProgress,
    [flipStart, flipEnd],
    prefersReduced ? [0, 0] : [0, 180]
  );

  // Optional manual click flip offset (adds smoothly without ever fighting scroll!)
  const [manualToggle, setManualToggle] = useState(false);
  const [scrollPassedMid, setScrollPassedMid] = useState(false);
  const manualOffsetTarget = useMotionValue(0);
  const manualOffsetSpring = useSpring(manualOffsetTarget, {
    stiffness: 180,
    damping: 26,
    mass: 0.6,
  });

  // Reset manual toggle cleanly when this slide is no longer active
  useEffect(() => {
    if (!isActive && manualToggle) {
      setManualToggle(false);
      manualOffsetTarget.set(0);
    }
  }, [isActive, manualToggle, manualOffsetTarget]);

  useMotionValueEvent(scrollFlipDeg, 'change', (deg) => {
    const passed = deg >= 90;
    setScrollPassedMid((prev) => (prev !== passed ? passed : prev));
  });

  const combinedRotateY = useTransform(
    [scrollFlipDeg, manualOffsetSpring],
    ([sDeg, mDeg]: number[]) => sDeg + mDeg
  );

  const showingBack = manualToggle ? !scrollPassedMid : scrollPassedMid;

  const handleManualFlip = () => {
    const next = !manualToggle;
    setManualToggle(next);
    manualOffsetTarget.set(next ? 180 : 0);
  };

  // 5. Kinetic Typography transforms (size & side shift smoothly inside this album)
  const titleScale = useTransform(
    scrollYProgress,
    [start, flipStart, flipEnd, end],
    prefersReduced ? [1, 1, 1, 1] : [1.04, 1, 0.9, 0.88]
  );
  const titleX = useTransform(
    scrollYProgress,
    [start, end],
    prefersReduced
      ? ['0px', '0px']
      : isOdd
        ? ['18px', '-18px']
        : ['-18px', '18px']
  );
  const yearX = useTransform(
    scrollYProgress,
    [start, end],
    prefersReduced
      ? ['0px', '0px']
      : isOdd
        ? ['-20px', '20px']
        : ['20px', '-20px']
  );

  const isAlbumOrTrackPlaying =
    playingTrackId === album.id || (playingTrackId?.startsWith(`${album.id}::`) ?? false);
  const isBuffering = isAlbumOrTrackPlaying && audioStatus === 'loading';

  const localizeType = (type: AlbumItem['type']) => {
    if (lang === 'es') return type;
    return type === 'Compilación' ? 'Compilation' : type;
  };

  const handleToggleMainPlay = () => {
    if (isAlbumOrTrackPlaying) {
      onStopSound();
    } else {
      onPlayAlbum(album);
    }
  };

  // Compact 2-column tracklist on LP back cover when > 8 songs so ALL tracks fit with ZERO nested scroll!
  const useTwoColumns = tracks.length > 8;

  return (
    <motion.div
      style={{
        opacity: slideOpacity,
        pointerEvents: isActive ? 'auto' : 'none',
        zIndex: isActive ? 10 : 5,
      }}
      aria-hidden={!isActive}
      className="absolute inset-0 flex items-center will-change-[opacity]"
    >
      {/* Full-Bleed Atmospheric Midnight Studio Album Wash (Translucent in center so 3D Cassette Deck shines behind) */}
      <motion.div
        aria-hidden="true"
        style={{ scale: bgScale }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={album.coverImage}
          alt=""
          className="w-full h-full object-cover object-center opacity-22 grayscale-[55%] contrast-125"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(125deg, rgba(11,16,27,0.72) 0%, rgba(11,16,27,0.28) 48%, rgba(15,23,38,0.72) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,16,27,0.58) 0%, transparent 32%, rgba(11,16,27,0.76) 100%)',
          }}
        />
      </motion.div>

      {/* Unboxed Editorial Stage Foreground */}
      <motion.div
        style={{ y: contentY }}
        className="relative z-10 site-container py-16 lg:pr-24 will-change-transform"
      >
        <div
          className={`grid grid-cols-1 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] gap-8 lg:gap-14 items-center ${
            isOdd ? 'lg:[&>*:first-child]:order-2 lg:[&>*:last-child]:order-1' : ''
          }`}
        >
          {/* 3D 180-Degree Flipping LP Sleeve */}
          <div className="min-w-0 flex flex-col gap-4 w-full max-w-[340px] sm:max-w-[440px] mx-auto lg:mx-0">
            <div className="album-flip-scene relative w-full aspect-square">
              <motion.div
                style={{ rotateY: combinedRotateY }}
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
                    src={album.coverImage}
                    alt={`${album.title} — Rels B (${album.year})`}
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(7,7,7,0.84) 0%, transparent 100%)',
                    }}
                  />
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-xs text-[var(--ink-primary)]">
                    <span className="font-semibold tabular-nums">{catalogNumber}</span>
                    <span className="text-[var(--ink-secondary)]">
                      {lang === 'es' ? 'Portada oficial' : 'Official front sleeve'}
                    </span>
                  </div>
                </div>

                {/* BACK FACE (180 deg): Complete Verified Tracklist Printed on the Vinyl Back Cover */}
                <div
                  className="album-face-back absolute inset-0 flex flex-col justify-between p-4 sm:p-5 border overflow-hidden"
                  style={{
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-discog-surface)',
                    borderColor: `color-mix(in srgb, ${album.theme.accent} 55%, rgba(244,243,240,0.22))`,
                    boxShadow: 'var(--shadow-stage)',
                  }}
                >
                  {/* Back Cover Header */}
                  <div
                    className="pb-2.5 border-b flex items-baseline justify-between gap-2 shrink-0"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm sm:text-base text-[var(--ink-primary)] truncate">
                        {album.title}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] truncate">{album.label}</p>
                    </div>
                    <span
                      className="text-xs font-semibold tabular-nums shrink-0"
                      style={{ color: album.theme.accent }}
                    >
                      {tracks.length} {lang === 'es' ? 'temas' : 'tracks'}
                    </span>
                  </div>

                  {/* Full Verified Tracklist (2 columns when >8 tracks so all songs fit cleanly with no scroll trap!) */}
                  <ol
                    className={`list-none p-0 my-3 flex-1 content-start grid gap-x-4 ${
                      useTwoColumns ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                    }`}
                  >
                    {tracks.map((track, tIdx) => {
                      const trackKey = `${album.id}::${tIdx}`;
                      const isThisTrackPlaying = playingTrackId === trackKey;
                      const hasPreview = Boolean(track.previewUrl);

                      return (
                        <li
                          key={`${track.title}-${tIdx}`}
                          className="py-1.5 border-b border-white/10 min-w-0"
                        >
                          {hasPreview ? (
                            <button
                              type="button"
                              tabIndex={isActive && showingBack ? 0 : -1}
                              onClick={() => onPlayTrackFromAlbum(album, track, trackKey)}
                              className="w-full flex items-center justify-between gap-2 text-left group cursor-pointer"
                              aria-label={
                                isThisTrackPlaying
                                  ? `${lang === 'es' ? 'Pausar' : 'Pause'} ${track.title}`
                                  : `${lang === 'es' ? 'Reproducir' : 'Play'} ${track.title}`
                              }
                            >
                              <span className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className="w-4 text-xs tabular-nums shrink-0"
                                  style={{
                                    color: isThisTrackPlaying
                                      ? album.theme.accent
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
                                  className="text-xs truncate transition-colors duration-150 group-hover:text-[var(--ink-primary)]"
                                  style={{
                                    color: isThisTrackPlaying
                                      ? album.theme.accent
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
                              <span className="flex items-center gap-1.5 min-w-0">
                                <span className="w-4 text-xs tabular-nums text-[var(--ink-muted)] shrink-0">
                                  {String(tIdx + 1).padStart(2, '0')}
                                </span>
                                <span className="text-xs text-[var(--ink-secondary)] truncate">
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
                    className="pt-2 border-t flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)] shrink-0"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="tabular-nums">
                      {catalogNumber} — {album.year}
                    </span>
                    <span>
                      {lang === 'es' ? 'Pulsa un tema para escuchar' : 'Click a track to preview'}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Flip Toggle + Subtle Pigment Swatch */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                tabIndex={isActive ? 0 : -1}
                onClick={handleManualFlip}
                className="inline-flex items-center gap-2 min-h-[44px] text-xs font-medium text-[var(--ink-primary)] border-b border-white/30 hover:border-white transition-colors duration-200 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {showingBack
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
                  style={{ backgroundColor: album.theme.accent }}
                />
                <span
                  className="w-4 h-1 rounded-full"
                  style={{ backgroundColor: album.theme.secondary }}
                />
              </div>
            </div>
          </div>

          {/* Kinetic Typography & Rich Editorial Dossier */}
          <div
            className={`min-w-0 flex flex-col gap-4 sm:gap-5 ${
              isOdd ? 'lg:items-end lg:text-right' : 'lg:items-start lg:text-left'
            }`}
          >
            {/* Counter-Drifting Archival Year + Index */}
            <div
              className={`w-full flex flex-wrap items-baseline justify-between gap-4 border-b pb-3 ${
                isOdd ? 'lg:flex-row-reverse' : ''
              }`}
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <motion.span
                style={{
                  x: yearX,
                  fontSize: 'clamp(2.5rem, 5.2vw, 4.4rem)',
                  color: album.theme.accent,
                }}
                className="font-display font-extrabold tabular-nums leading-none tracking-[-0.04em] will-change-transform inline-block"
              >
                {album.year}
              </motion.span>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[var(--ink-secondary)]">
                <span>{localizeType(album.type)}</span>
                <span>{album.releaseDate[lang]}</span>
                <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                  {String(index + 1).padStart(2, '0')} / {String(TOTAL).padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Scaling & Side-Drifting Album Title */}
            <motion.div
              style={{
                x: titleX,
                scale: titleScale,
                transformOrigin: isOdd ? 'right center' : 'left center',
              }}
              className="min-w-0 will-change-transform"
            >
              <h3
                className="font-display font-extrabold tracking-[-0.03em] leading-[1.0] text-[var(--ink-primary)]"
                style={{ fontSize: 'clamp(2rem, 4.5vw, 3.7rem)' }}
              >
                {album.title}
              </h3>
              <p className="font-serif-editorial italic text-xl sm:text-2xl mt-1.5 text-[var(--ink-secondary)]">
                {album.moodLabel[lang]}
              </p>
            </motion.div>

            {/* Editorial Synopsis */}
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-[var(--ink-primary)]/90 max-w-2xl">
              {album.summary[lang]}
            </p>

            {/* Minimalist Icon-Only Playback & Streaming Controls */}
            <div
              className={`flex items-center gap-3 pt-2 ${
                isOdd ? 'lg:justify-end' : 'lg:justify-start'
              }`}
            >
              <button
                type="button"
                tabIndex={isActive ? 0 : -1}
                onClick={handleToggleMainPlay}
                aria-pressed={isAlbumOrTrackPlaying}
                aria-label={
                  isAlbumOrTrackPlaying
                    ? `${lang === 'es' ? 'Pausar' : 'Pause'} ${album.title}`
                    : `Play ${album.title}`
                }
                title={
                  isAlbumOrTrackPlaying
                    ? `${lang === 'es' ? 'Pausar' : 'Pause'} ${album.title}`
                    : `Play ${album.title}`
                }
                className="w-12 h-12 rounded-full inline-flex items-center justify-center interactive-lift cursor-pointer"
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
              </button>

              <a
                href={`https://open.spotify.com/search/${encodeURIComponent(album.spotifyQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isActive ? 0 : -1}
                aria-label={`Spotify — ${album.title}`}
                title={`Spotify — ${album.title}`}
                className="w-12 h-12 rounded-full inline-flex items-center justify-center border border-white/25 text-[var(--ink-primary)] hover:border-white hover:bg-white/10 transition-colors duration-200"
              >
                <SpotifyIcon className="w-5 h-5" />
              </a>

              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(album.youtubeQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isActive ? 0 : -1}
                aria-label={`YouTube — ${album.title}`}
                title={`YouTube — ${album.title}`}
                className="w-12 h-12 rounded-full inline-flex items-center justify-center border border-white/25 text-[var(--ink-primary)] hover:border-white hover:bg-white/10 transition-colors duration-200"
              >
                <YouTubeIcon className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function DiscographyChronology({
  lang,
  onActiveAlbumChange,
  playingTrackId,
  audioStatus,
  deckMuted,
  onPlayAlbum,
  onPlayTrackFromAlbum,
  onStopSound,
  onUnlockDeckAudio,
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

  // Track which album index is active strictly for rail highlight, pointerEvents & windowing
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
  const isAnyCurrentPlaying =
    playingTrackId === currentAlbum.id ||
    (playingTrackId?.startsWith(`${currentAlbum.id}::`) ?? false);

  const jumpToAlbum = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const trackTop = rect.top + window.scrollY;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    // Land cleanly on the Front Cover reveal of the chosen album
    const targetProgress = (index + 0.16) / TOTAL;
    const targetY = trackTop + targetProgress * scrollable;

    setActiveIndex(index);
    onActiveAlbumChange(CHRONOLOGICAL_DISCOGRAPHY[index]);

    window.scrollTo({
      top: targetY,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  // Subtle bottom audio spectrum bar
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;
    const accent = currentAlbum.theme.accent;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 120;
      const cssH = canvas.clientHeight || 20;

      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const gap = 3;
      const barW = Math.max(2, (cssW - gap * (BAR_COUNT - 1)) / BAR_COUNT);
      const levels = isAnyCurrentPlaying ? officialAudio.getVisualizerLevels(BAR_COUNT) : null;
      const bars = smoothedBarsRef.current;

      for (let i = 0; i < BAR_COUNT; i += 1) {
        const target =
          isAnyCurrentPlaying && !prefersReduced && levels
            ? (levels[i] ?? 0.2)
            : isAnyCurrentPlaying
              ? 0.42 + 0.18 * Math.sin(i * 0.6)
              : 0.16 + 0.08 * Math.abs(Math.sin(i * 0.55 + 0.4));

        bars[i] += (target - bars[i]) * 0.25;
        const h = Math.max(2, bars[i] * (cssH - 2));
        ctx.fillStyle = isAnyCurrentPlaying ? accent : 'rgba(244, 243, 240, 0.34)';
        ctx.globalAlpha = isAnyCurrentPlaying ? 0.78 + bars[i] * 0.22 : 0.45;
        ctx.beginPath();
        ctx.roundRect(i * (barW + gap), cssH - h, barW, h, 1.5);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (isAnyCurrentPlaying && !prefersReduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isAnyCurrentPlaying, currentAlbum.theme.accent, prefersReduced]);

  // Smooth scrubbed global progress hairline
  const railProgressScale = useTransform(scrollYProgress, [0, 1], [SLICE, 1]);

  return (
    <section
      id="discografia"
      aria-label={UI_COPY.chronology.heading[lang]}
      className="relative border-t"
      style={{
        backgroundColor: 'var(--bg-discog)',
        borderColor: 'rgba(134, 175, 224, 0.16)',
      }}
    >
      {/* Editorial Intro Header */}
      <div
        className="site-container relative z-10 pt-16 pb-12 lg:pt-20 lg:pb-14 border-b"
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
              ? 'Cada obra gira suavemente 180° al avanzar el scroll para descubrir su contraportada con el tracklist completo y luego se desvanece limpiamente dando paso al siguiente disco.'
              : 'Every album rotates smoothly 180° on scroll to reveal its back sleeve with the full tracklist, then cross-dissolves seamlessly into the next release.'}
          </p>
        </div>
      </div>

      {/* Pinned 14-Album Cross-Dissolve & 3D Flip Cinema Track */}
      <div
        ref={trackRef}
        className="relative"
        style={{ height: `${TOTAL * 155}svh` }}
      >
        <div className="sticky top-0 z-10 h-[100svh] w-full overflow-hidden">
          {/* Windowed Per-Slide Cross-Dissolve Layers (renders active +/- 1 simultaneously for seamless fade!) */}
          {CHRONOLOGICAL_DISCOGRAPHY.map((album, idx) => {
            if (Math.abs(idx - activeIndex) > 1) return null;
            return (
              <AlbumSlide
                key={album.id}
                album={album}
                index={idx}
                isActive={idx === activeIndex}
                scrollYProgress={scrollYProgress}
                prefersReduced={prefersReduced}
                lang={lang}
                playingTrackId={playingTrackId}
                audioStatus={audioStatus}
                onPlayAlbum={onPlayAlbum}
                onPlayTrackFromAlbum={onPlayTrackFromAlbum}
                onStopSound={onStopSound}
              />
            );
          })}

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

          {/* Bottom Progress Hairline + Deck Auto-Play Unlock + Spectrum + Mobile Prev/Next */}
          <div className="absolute bottom-5 inset-x-0 z-20 site-container flex items-center justify-between gap-4">
            <div className="flex-1 h-[2px] rounded-full overflow-hidden bg-white/15">
              <motion.div
                style={{
                  scaleX: railProgressScale,
                  backgroundColor: currentAlbum.theme.accent,
                }}
                className="h-full w-full origin-left will-change-transform"
              />
            </div>

            {(audioStatus === 'blocked' || deckMuted) && (
              <button
                type="button"
                onClick={onUnlockDeckAudio}
                className="inline-flex items-center gap-2 min-h-[38px] px-3.5 rounded-full text-xs font-semibold border cursor-pointer shrink-0 interactive-lift"
                style={{
                  backgroundColor: 'var(--bg-discog-surface)',
                  borderColor: currentAlbum.theme.accent,
                  color: 'var(--ink-primary)',
                }}
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0" style={{ color: currentAlbum.theme.accent }} />
                <span>
                  {lang === 'es' ? 'Activar casetera' : 'Enable deck audio'}
                </span>
              </button>
            )}

            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="hidden sm:block w-28 h-5 shrink-0"
            />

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
