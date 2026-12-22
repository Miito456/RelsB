import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Play, Pause } from 'lucide-react';
import { DISCOGRAPHY, UI_COPY, type AlbumItem, type Lang } from '../data/artistData';

interface PostcardGallerySectionProps {
  lang: Lang;
  activeAlbum: AlbumItem;
  playingTrackId: string | null;
  onActivateAlbum: (album: AlbumItem) => void;
}

export function PostcardGallerySection({
  lang,
  activeAlbum,
  playingTrackId,
  onActivateAlbum,
}: PostcardGallerySectionProps) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Counter-scrolling horizontal parallax inspired by Daddy Yankee's La Postal archive
  const rowOneX = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['2%', '-8%']);
  const rowTwoX = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['-8%', '2%']);

  // Fixed off-by-one slice so all 14 releases appear once (including 2014 Change or Die)
  const rowOne = DISCOGRAPHY.slice(0, 7);
  const rowTwo = DISCOGRAPHY.slice(7, 14);

  const renderCard = (album: AlbumItem, tiltDeg: number) => {
    const isSelected = album.id === activeAlbum.id;
    const isPlaying = playingTrackId === album.id;

    return (
      <motion.button
        key={album.id}
        type="button"
        aria-pressed={isPlaying}
        onClick={() => onActivateAlbum(album)}
        whileHover={prefersReduced ? undefined : { y: -8, rotate: 0, scale: 1.03 }}
        whileTap={prefersReduced ? undefined : { scale: 0.985 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        style={{
          rotate: prefersReduced ? 0 : tiltDeg,
          backgroundColor: album.theme.surface,
          borderColor: isSelected ? album.theme.accent : 'var(--border-subtle)',
          boxShadow: '0 16px 36px rgba(0, 0, 0, 0.44)',
        }}
        className="group relative shrink-0 w-[220px] sm:w-[255px] text-left rounded-[var(--radius-md)] p-3 border cursor-pointer transition-colors duration-300"
      >
        <div className="relative aspect-square overflow-hidden rounded-[var(--radius-sm)]">
          <img
            src={album.coverImage}
            alt={`${album.title} — Rels B`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 ease-[var(--ease-expo)] group-hover:scale-105"
          />

          {/* Always-visible compact play badge so touch & keyboard users discover audio playback */}
          <span
            aria-hidden="true"
            className="absolute bottom-2.5 right-2.5 w-10 h-10 rounded-full inline-flex items-center justify-center border transition-transform duration-200 group-hover:scale-105"
            style={{
              backgroundColor: isPlaying ? album.theme.accent : 'rgba(11, 10, 9, 0.78)',
              borderColor: isPlaying ? album.theme.accent : 'rgba(246, 240, 230, 0.25)',
              color: isPlaying ? album.theme.inkOnAccent : 'var(--ink-primary)',
            }}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="font-display font-bold text-sm sm:text-base text-[var(--ink-primary)] truncate">
              {album.title}
            </p>
            <p
              className="text-xs tabular-nums"
              style={{ color: 'color-mix(in srgb, var(--ink-primary) 78%, transparent)' }}
            >
              {album.year}
            </p>
          </div>

          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: album.theme.accent }}
            />
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: album.theme.secondary }}
            />
          </div>
        </div>
      </motion.button>
    );
  };

  return (
    <section
      id="postales"
      ref={sectionRef}
      className="relative py-20 lg:py-28 overflow-hidden era-morph border-b"
      style={{
        backgroundColor: 'var(--era-bg)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="site-container mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl min-w-0">
          <h2
            className="font-display font-extrabold tracking-[-0.03em] leading-[1.04] text-[var(--ink-primary)]"
            style={{ fontSize: 'clamp(2rem, 4.2vw, 3.5rem)' }}
          >
            {UI_COPY.postcards.heading[lang]}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed">
            {UI_COPY.postcards.intro[lang]}
          </p>
        </div>

        <div
          className="inline-flex items-center gap-3 self-start lg:self-auto rounded-full px-4 py-2.5 border era-morph"
          style={{
            backgroundColor: 'var(--era-surface)',
            borderColor: 'var(--border-warm)',
          }}
        >
          <span
            aria-hidden="true"
            className="w-3 h-3 rounded-full era-morph"
            style={{ backgroundColor: 'var(--era-accent)' }}
          />
          <span className="text-xs sm:text-sm font-medium text-[var(--ink-primary)]">
            {activeAlbum.title} — {activeAlbum.theme.paletteName[lang]}
          </span>
        </div>
      </div>

      {/* Two counter-scrolling parallax ribbons of all 14 official covers */}
      <div className="flex flex-col gap-6 sm:gap-8">
        <motion.div
          style={{ x: rowOneX }}
          className="flex items-center gap-5 sm:gap-6 px-4 will-change-transform"
        >
          {rowOne.map((album, idx) => renderCard(album, idx % 2 === 0 ? -1.5 : 1.5))}
        </motion.div>

        <motion.div
          style={{ x: rowTwoX }}
          className="flex items-center gap-5 sm:gap-6 px-4 will-change-transform"
        >
          {rowTwo.map((album, idx) => renderCard(album, idx % 2 === 0 ? 1.5 : -1.5))}
        </motion.div>
      </div>
    </section>
  );
}
