import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowDownRight, Disc3, Loader2, Play, Square, Sparkles } from 'lucide-react';
import {
  DISCOGRAPHY,
  HERO_ERA_IDS,
  UI_COPY,
  type AlbumItem,
  type Lang,
} from '../data/artistData';
import type { PlayerStatus } from '../utils/audioPlayer';

interface HeroSectionProps {
  lang: Lang;
  activeAlbum: AlbumItem;
  onSelectAlbum: (album: AlbumItem) => void;
  isCurrentAlbumPlaying: boolean;
  audioStatus: PlayerStatus;
  onToggleAlbumPreview: (album: AlbumItem) => void;
}

export function HeroSection({
  lang,
  activeAlbum,
  onSelectAlbum,
  isCurrentAlbumPlaying,
  audioStatus,
  onToggleAlbumPreview,
}: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, active: false });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['0%', '14%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], prefersReduced ? [1.02, 1.02] : [1.02, 1.1]);
  const contentY = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['0%', '10%']);

  // Interactive 3D tilt for the sharp official album sleeve
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [9, -9]), { stiffness: 260, damping: 24 });
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-10, 10]), { stiffness: 260, damping: 24 });

  const heroAlbums = HERO_ERA_IDS.map((id) => DISCOGRAPHY.find((a) => a.id === id)).filter(
    (a): a is AlbumItem => Boolean(a)
  );

  const handleCardMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xNorm = (e.clientX - rect.left) / rect.width;
    const yNorm = (e.clientY - rect.top) / rect.height;
    rawX.set(xNorm - 0.5);
    rawY.set(yNorm - 0.5);
    setGlarePos({ x: xNorm * 100, y: yNorm * 100, active: true });
  };

  const handleCardLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setGlarePos((prev) => ({ ...prev, active: false }));
  };

  const scrollToDiscography = () => {
    const el = document.getElementById('discografia');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isBufferingCurrent = isCurrentAlbumPlaying && audioStatus === 'loading';

  return (
    <section
      id="inicio"
      ref={heroRef}
      className="relative min-h-[min(100svh,880px)] flex flex-col justify-center overflow-hidden era-morph"
      style={{ backgroundColor: 'var(--era-bg)' }}
    >
      {/* Atmospheric Concert Stage Backdrop — distinct from foreground official album sleeve */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 will-change-transform"
        style={{ y: bgY, scale: bgScale }}
      >
        <img
          src="/images/hero-stage.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-28"
        />

        {/* Clean dark tonal scrim tinted by active album background (zero neon blur blobs) */}
        <div
          className="absolute inset-0 era-morph"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in srgb, var(--era-bg) 82%, transparent) 0%, color-mix(in srgb, var(--era-bg) 68%, transparent) 42%, color-mix(in srgb, var(--era-bg) 96%, transparent) 88%, var(--era-bg) 100%)',
          }}
        />
      </motion.div>

      {/* Main Content Grid — balanced vertical rhythm inside 1280x800 and 1440x900 */}
      <motion.div
        style={{ y: contentY }}
        className="relative z-10 site-container pt-28 pb-10 sm:pb-12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-10 lg:gap-12 items-center">
          {/* Left Column: Display Headline, High-Contrast Subtitle, Single-Line Actions */}
          <div className="min-w-0 flex flex-col gap-5">
            <div>
              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-extrabold leading-[0.88] tracking-[-0.04em] text-[var(--ink-primary)]"
                style={{ fontSize: 'clamp(3.25rem, 7.6vw, 6rem)' }}
              >
                RELS B
              </motion.h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.68, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="font-serif-editorial text-2xl sm:text-3xl lg:text-[2.15rem] mt-3 leading-tight text-[var(--ink-primary)]"
              >
                Daniel Heredia Vidal —{' '}
                <span className="era-morph" style={{ color: 'var(--era-secondary)' }}>
                  {UI_COPY.hero.location[lang]}
                </span>
              </motion.p>
            </div>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg leading-relaxed max-w-xl text-[var(--ink-secondary)]"
            >
              {UI_COPY.hero.subtitle[lang]}
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <button
                type="button"
                onClick={scrollToDiscography}
                className="inline-flex items-center gap-2.5 rounded-full min-h-[48px] px-6 py-3 text-sm font-semibold interactive-lift era-morph cursor-pointer"
                style={{
                  backgroundColor: 'var(--era-accent)',
                  color: 'var(--era-ink-on-accent)',
                }}
              >
                <Disc3 className="w-4 h-4 shrink-0" />
                <span>{UI_COPY.hero.ctaPrimary[lang]}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleAlbumPreview(activeAlbum)}
                aria-pressed={isCurrentAlbumPlaying}
                className="inline-flex items-center gap-2.5 rounded-full min-h-[48px] px-5 py-3 text-sm font-semibold border interactive-lift era-morph cursor-pointer max-w-full"
                style={{
                  backgroundColor: 'var(--era-surface)',
                  borderColor: isCurrentAlbumPlaying ? 'var(--era-accent)' : 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                {isBufferingCurrent ? (
                  <Loader2 className="w-4 h-4 shrink-0 animate-spin" style={{ color: 'var(--era-accent)' }} />
                ) : isCurrentAlbumPlaying ? (
                  <Square className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--era-accent)' }} />
                ) : (
                  <Play className="w-4 h-4 shrink-0" style={{ color: 'var(--era-accent)' }} />
                )}
                <span className="truncate">
                  {isCurrentAlbumPlaying
                    ? UI_COPY.hero.pausePreview[lang]
                    : `${UI_COPY.hero.ctaSecondary[lang]}: ${activeAlbum.previewTrack ?? activeAlbum.title}`}
                </span>
              </button>
            </motion.div>
          </div>

          {/* Right Column: Interactive 3D Official Album Sleeve */}
          <div className="perspective-stage flex justify-start lg:justify-end">
            <motion.div
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
              style={{
                rotateX: prefersReduced ? 0 : rotateX,
                rotateY: prefersReduced ? 0 : rotateY,
                transformStyle: 'preserve-3d',
                backgroundColor: 'var(--era-surface)',
                borderColor: 'var(--border-warm)',
                boxShadow: 'var(--shadow-stage)',
              }}
              className="relative w-full max-w-[360px] rounded-[var(--radius-lg)] p-3.5 border era-morph cursor-pointer"
              onClick={() => onToggleAlbumPreview(activeAlbum)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onToggleAlbumPreview(activeAlbum);
                }
              }}
              aria-label={
                lang === 'es'
                  ? `Reproducir preview de ${activeAlbum.title}`
                  : `Play preview of ${activeAlbum.title}`
              }
            >
              <div className="relative overflow-hidden rounded-[var(--radius-md)] aspect-square">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeAlbum.id}
                    src={activeAlbum.coverImage}
                    alt={`${activeAlbum.title} — Rels B (${activeAlbum.year})`}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>

                {/* Subtle 3D Specular Sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: glarePos.active ? 0.28 : 0,
                    background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.58), transparent 54%)`,
                  }}
                />
              </div>

              {/* Zero horizontal padding offset so title aligns flush with cover left edge */}
              <div className="mt-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display font-bold text-base text-[var(--ink-primary)] truncate">
                    {activeAlbum.title}
                  </p>
                  <p className="text-xs text-[var(--ink-secondary)] truncate">
                    {activeAlbum.theme.paletteName[lang]}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/25"
                    style={{ backgroundColor: activeAlbum.theme.accent }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/25"
                    style={{ backgroundColor: activeAlbum.theme.secondary }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/25"
                    style={{ backgroundColor: activeAlbum.theme.bg }}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Curated Single-Row 4-Era Palette Switcher (<=4 working-memory ceiling) */}
        <div
          className="mt-10 pt-5 border-t flex flex-col gap-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
              <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--era-accent)' }} />
              <span>{UI_COPY.hero.palettePickerLabel[lang]}</span>
            </div>

            <button
              type="button"
              onClick={scrollToDiscography}
              className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--era-accent)] transition-colors duration-200 cursor-pointer"
            >
              <span>{lang === 'es' ? 'Ver los 14 discos' : 'All 14 releases'}</span>
              <ArrowDownRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div
            role="group"
            aria-label={UI_COPY.hero.palettePickerLabel[lang]}
            className="flex flex-wrap items-center gap-2.5"
          >
            {heroAlbums.map((album) => {
              const isSelected = album.id === activeAlbum.id;
              return (
                <button
                  key={album.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onSelectAlbum(album)}
                  className="inline-flex items-center gap-2 rounded-full min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium border interactive-lift cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? album.theme.accent : 'var(--era-surface)',
                    borderColor: isSelected ? album.theme.accent : 'var(--border-subtle)',
                    color: isSelected ? album.theme.inkOnAccent : 'var(--ink-primary)',
                  }}
                >
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/20"
                    style={{
                      backgroundColor: isSelected ? album.theme.inkOnAccent : album.theme.accent,
                    }}
                  />
                  <span>{album.title}</span>
                  <span className="tabular-nums opacity-75">{album.year}</span>
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
