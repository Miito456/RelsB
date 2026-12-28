import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { Loader2, Pause, Play, RotateCw, ShoppingBag, Volume2 } from 'lucide-react';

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
  OFFICIAL_SHOP_ITEMS,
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

  // Subtle 3D "peek / invite to click" tilt window as each album scrolls into center stage
  const peekMidA = start + SLICE * 0.28;
  const peekMidB = start + SLICE * 0.56;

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

  // 4. Single smooth outward-to-inward 3D entrance settle (no double bounce!)
  const scrollPeekDeg = useTransform(
    scrollYProgress,
    [start, start + SLICE * 0.34],
    prefersReduced ? [0, 0] : [-18, 0]
  );

  // Subtle specular sheen sliding across the LP cover during scroll peek
  const sheenX = useTransform(
    scrollYProgress,
    [start, peekMidB, end],
    prefersReduced ? ['-140%', '-140%', '-140%'] : ['-130%', '140%', '220%']
  );

  // Direct-click 3D flip (0 deg <-> 180 deg) + silky spring hover edge-lift
  const [isFlipped, setIsFlipped] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const flipTarget = useMotionValue(0);
  const flipSpring = useSpring(flipTarget, {
    stiffness: 195,
    damping: 24,
    mass: 0.65,
  });
  const hoverPeekTarget = useMotionValue(0);
  const hoverPeekSpring = useSpring(hoverPeekTarget, {
    stiffness: 240,
    damping: 22,
    mass: 0.5,
  });

  // Reset flip cleanly when scrolling away to another album
  useEffect(() => {
    if (!isActive && (isFlipped || isHovered)) {
      setIsFlipped(false);
      setIsHovered(false);
      flipTarget.set(0);
      hoverPeekTarget.set(0);
    }
  }, [isActive, isFlipped, isHovered, flipTarget, hoverPeekTarget]);

  const combinedRotateY = useTransform(
    [scrollPeekDeg, flipSpring, hoverPeekSpring],
    ([peekDeg, fDeg, hDeg]: number[]) => {
      // Once flipped open to read tracklist, lock cleanly at 180 deg without wobble
      const activePeek = isFlipped ? 0 : peekDeg + hDeg;
      return fDeg + activePeek;
    }
  );

  const handleToggleFlip = () => {
    const next = !isFlipped;
    setIsFlipped(next);
    flipTarget.set(next ? 180 : 0);
    hoverPeekTarget.set(0);
  };

  // 5. Kinetic Typography transforms (size & side shift smoothly inside this album)
  const titleScale = useTransform(
    scrollYProgress,
    [start, peekMidA, peekMidB, end],
    prefersReduced ? [1, 1, 1, 1] : [1.04, 1, 0.92, 0.9]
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
      {/* Full-Bleed Atmospheric Monochrome Album Wash (Translucent in center so 3D Cassette Deck shines behind) */}
      <motion.div
        aria-hidden="true"
        style={{ scale: bgScale }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={album.coverImage}
          alt=""
          className="w-full h-full object-cover object-center opacity-22 grayscale contrast-125"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(125deg, color-mix(in srgb, var(--page-bg) 78%, transparent) 0%, color-mix(in srgb, var(--page-bg) 34%, transparent) 48%, color-mix(in srgb, var(--page-bg) 78%, transparent) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, var(--page-bg) 0%, transparent 26%, transparent 74%, var(--page-bg) 100%)',
          }}
        />
      </motion.div>

      {/* Unboxed Editorial Stage Foreground */}
      <motion.div
        style={{ y: contentY }}
        className="relative z-10 site-container pt-16 pb-20 sm:py-16 will-change-transform"
      >
        <div
          className={`grid grid-cols-1 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] gap-5 sm:gap-8 lg:gap-14 lg:pr-24 xl:pr-28 items-center ${
            isOdd ? 'lg:[&>*:first-child]:order-2 lg:[&>*:last-child]:order-1' : ''
          }`}
        >
          {/* Direct-Click 3D 180-Degree Flipping LP Sleeve with Scroll Peek Invitation */}
          <div className="min-w-0 flex flex-col gap-3 sm:gap-4 w-full max-w-[235px] sm:max-w-[340px] lg:max-w-[440px] mx-auto lg:mx-0">
            <div
              role="button"
              tabIndex={isActive ? 0 : -1}
              aria-pressed={isFlipped}
              aria-label={
                isFlipped
                  ? `${lang === 'es' ? 'Volver a la portada frontal de' : 'Flip back to front cover of'} ${album.title}`
                  : `${lang === 'es' ? 'Pulsa la portada para ver el tracklist de' : 'Click album cover to view tracklist of'} ${album.title}`
              }
              onClick={handleToggleFlip}
              onMouseEnter={() => {
                setIsHovered(true);
                if (!isFlipped && !prefersReduced) hoverPeekTarget.set(-14);
              }}
              onMouseLeave={() => {
                setIsHovered(false);
                hoverPeekTarget.set(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleToggleFlip();
                }
              }}
              className="album-flip-scene group relative w-full aspect-square cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[var(--ink-primary)]"
            >
              <motion.div
                style={{ rotateY: combinedRotateY }}
                whileHover={prefersReduced ? undefined : { scale: 1.015 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="album-flip-card relative w-full h-full"
              >
                {/* FRONT FACE (0 deg): Sharp Full-Color Official Album Artwork + Specular Glint + Click Invite */}
                <div
                  className="album-face absolute inset-0 overflow-hidden border"
                  style={{
                    borderRadius: 'var(--radius-sm)',
                    borderColor: isHovered
                      ? 'rgba(255, 255, 255, 0.52)'
                      : 'rgba(255, 255, 255, 0.22)',
                    boxShadow: 'var(--shadow-stage)',
                    backgroundColor: 'var(--bg-surface)',
                    transition: 'border-color 220ms ease',
                  }}
                >
                  <img
                    src={album.coverImage}
                    alt={`${album.title} — Rels B (${album.year})`}
                    className="w-full h-full object-cover"
                  />

                  {/* Scroll-driven light sheen sweeping across sleeve to invite clicking */}
                  <motion.div
                    aria-hidden="true"
                    style={{ x: sheenX }}
                    className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 will-change-transform"
                  >
                    <div
                      className="w-full h-full"
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.22) 50%, transparent 100%)',
                      }}
                    />
                  </motion.div>

                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-24 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(5,5,5,0.88) 0%, transparent 100%)',
                    }}
                  />

                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between gap-2 text-xs text-[var(--ink-primary)]">
                    <span className="font-semibold tabular-nums">{catalogNumber}</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/65 border border-white/25 backdrop-blur-sm text-[11px] font-medium text-[var(--ink-primary)] group-hover:bg-white group-hover:text-black transition-colors duration-200">
                      <RotateCw className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{lang === 'es' ? 'Ver contraportada' : 'Flip cover'}</span>
                    </span>
                  </div>
                </div>

                {/* BACK FACE (180 deg): Complete Verified Tracklist Printed on the Vinyl Back Cover */}
                <div
                  className="album-face-back absolute inset-0 flex flex-col justify-between p-4 sm:p-5 border overflow-hidden"
                  style={{
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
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
                    <span className="text-xs font-semibold tabular-nums shrink-0 text-[var(--ink-primary)]">
                      {tracks.length} {lang === 'es' ? 'temas' : 'tracks'}
                    </span>
                  </div>

                  {/* Full Verified Tracklist (2 columns when >8 tracks with clean scroll fallback on tiny screens) */}
                  <ol
                    className={`list-none p-0 my-2.5 sm:my-3 flex-1 min-h-0 overflow-y-auto tracklist-scroll pr-1 content-start grid gap-x-3 sm:gap-x-4 ${
                      useTwoColumns ? 'grid-cols-2' : 'grid-cols-1'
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
                              tabIndex={isActive && isFlipped ? 0 : -1}
                              onClick={(e) => {
                                e.stopPropagation();
                                onPlayTrackFromAlbum(album, track, trackKey);
                              }}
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
                                      ? 'var(--ink-primary)'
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
                                  className="text-[11px] sm:text-xs truncate transition-colors duration-150 group-hover:text-[var(--ink-primary)]"
                                  style={{
                                    color: isThisTrackPlaying
                                      ? 'var(--ink-primary)'
                                      : 'var(--ink-secondary)',
                                    fontWeight: isThisTrackPlaying ? 700 : 400,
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
                                <span className="text-[11px] sm:text-xs text-[var(--ink-secondary)] truncate">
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
                    <span className="inline-flex items-center gap-1.5 text-[var(--ink-primary)]">
                      <RotateCw className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>
                        {lang === 'es' ? 'Pulsa para volver' : 'Click to flip back'}
                      </span>
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Kinetic Typography & Rich Editorial Dossier */}
          <div
            className={`min-w-0 flex flex-col gap-2.5 sm:gap-4 lg:gap-5 ${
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
                  color: 'var(--ink-primary)',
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
            <p className="text-sm sm:text-base lg:text-lg leading-relaxed text-[var(--ink-primary)]/90 max-w-2xl line-clamp-3 sm:line-clamp-none">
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

              {!album.hideSpotify && (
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
              )}

              <a
                href={
                  album.youtubeUrl ??
                  `https://www.youtube.com/results?search_query=${encodeURIComponent(album.youtubeQuery)}`
                }
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={isActive ? 0 : -1}
                aria-label={`YouTube — ${album.title}`}
                title={`YouTube — ${album.title}`}
                className="w-12 h-12 rounded-full inline-flex items-center justify-center border border-white/25 text-[var(--ink-primary)] hover:border-white hover:bg-white/10 transition-colors duration-200"
              >
                <YouTubeIcon className="w-5 h-5" />
              </a>

              {(() => {
                const vinyl = OFFICIAL_SHOP_ITEMS.find((s) => s.albumId === album.id);
                if (!vinyl) return null;
                return (
                  <a
                    href={vinyl.buyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={isActive ? 0 : -1}
                    aria-label={
                      lang === 'es'
                        ? `Comprar vinilo oficial — ${album.title}`
                        : `Buy official vinyl — ${album.title}`
                    }
                    title={
                      lang === 'es'
                        ? `Comprar vinilo — ${album.title}`
                        : `Buy vinyl — ${album.title}`
                    }
                    className="w-12 h-12 rounded-full inline-flex items-center justify-center border border-white/25 text-[var(--ink-primary)] hover:border-white hover:bg-white/10 transition-colors duration-200"
                  >
                    <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                );
              })()}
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
  const prefersReduced = false;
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
    const accent = '#ffffff';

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
      data-theme="dark"
      data-nav-theme="dark"
      aria-label={UI_COPY.chronology.heading[lang]}
      className="relative bg-transparent"
    >
      {/* Editorial Intro Header */}
      <div className="site-container relative z-10 pt-20 pb-12 lg:pt-24 lg:pb-14">
        <div className="min-w-0">
          <p className="font-serif-editorial italic text-xl sm:text-2xl tabular-nums text-[var(--page-ink-secondary)]">
            2014 — 2026
          </p>
          <h2
            className="font-display font-extrabold tracking-[-0.03em] leading-[0.98] mt-2 text-[var(--page-ink)]"
            style={{ fontSize: 'clamp(2.4rem, 5vw, 4.4rem)' }}
          >
            {UI_COPY.chronology.heading[lang]}
          </h2>
        </div>
      </div>

      {/* Pinned 14-Album Cross-Dissolve & Direct-Click 3D Flip Cinema Track */}
      <div
        ref={trackRef}
        className="relative"
        style={{ height: `${TOTAL * 115}svh` }}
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
                      backgroundColor: isCurrent ? '#ffffff' : 'rgba(255,255,255,0.34)',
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
                  backgroundColor: '#ffffff',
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
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                <Volume2 className="w-3.5 h-3.5 shrink-0 text-[var(--ink-primary)]" />
                <span>
                  {lang === 'es' ? 'Activar audio' : 'Enable audio'}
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
