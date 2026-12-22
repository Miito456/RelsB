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
import { Disc3, Play, Square, Sparkles } from 'lucide-react';
import {
  DISCOGRAPHY,
  HERO_ERA_IDS,
  UI_COPY,
  type AlbumItem,
  type Lang,
} from '../data/artistData';

interface HeroSectionProps {
  lang: Lang;
  activeAlbum: AlbumItem;
  onSelectAlbum: (album: AlbumItem) => void;
  isCurrentAlbumPlaying: boolean;
  onToggleAlbumPreview: (album: AlbumItem) => void;
}

export function HeroSection({
  lang,
  activeAlbum,
  onSelectAlbum,
  isCurrentAlbumPlaying,
  onToggleAlbumPreview,
}: HeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, active: false });

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], prefersReduced ? [1.02, 1.02] : [1.04, 1.16]);
  const contentY = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['0%', '14%']);

  // Interactive 3D tilt for the official album portrait card
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [10, -10]), { stiffness: 260, damping: 24 });
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-12, 12]), { stiffness: 260, damping: 24 });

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

  return (
    <section
      id="inicio"
      ref={heroRef}
      className="relative min-h-[min(100svh,940px)] flex flex-col justify-end overflow-hidden era-morph"
      style={{ backgroundColor: 'var(--era-bg)' }}
    >
      {/* Dynamic Official Album Cover Atmospheric Backdrop */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 will-change-transform"
        style={{ y: bgY, scale: bgScale }}
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={activeAlbum.id}
            src={activeAlbum.coverImage}
            alt=""
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 0.42, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="w-full h-full object-cover object-center blur-[2px]"
          />
        </AnimatePresence>

        {/* Rich dynamic color-morphing scrim */}
        <div
          className="absolute inset-0 era-morph"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in srgb, var(--era-bg) 72%, transparent) 0%, color-mix(in srgb, var(--era-bg) 48%, transparent) 38%, color-mix(in srgb, var(--era-bg) 92%, transparent) 84%, var(--era-bg) 100%)',
          }}
        />

        {/* Animated Album-Tinted Ambient Orbs */}
        <div
          className="ambient-orb absolute -top-24 -left-20 w-[520px] h-[520px] rounded-full blur-[120px] opacity-40 era-morph"
          style={{ backgroundColor: 'var(--era-accent)' }}
        />
        <div
          className="ambient-orb absolute bottom-0 right-[-8%] w-[460px] h-[460px] rounded-full blur-[130px] opacity-30 era-morph"
          style={{ backgroundColor: 'var(--era-secondary)', animationDelay: '-5s' }}
        />
      </motion.div>

      {/* Main Content Grid — fits cleanly inside 1280x800 viewport */}
      <motion.div
        style={{ y: contentY }}
        className="relative z-10 site-container pt-24 pb-10 sm:pb-12 lg:pb-14"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-8 lg:gap-12 items-end">
          {/* Left Column: Monumental Title, Copy, Actions */}
          <div className="min-w-0 flex flex-col gap-5">
            <div>
              <motion.h1
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-extrabold leading-[0.86] tracking-[-0.04em] text-[var(--ink-primary)]"
                style={{ fontSize: 'clamp(3.6rem, 10vw, 7.6rem)' }}
              >
                RELS B
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="font-serif-editorial text-2xl sm:text-3xl lg:text-4xl mt-3 era-morph"
                style={{ color: 'var(--era-accent)' }}
              >
                Daniel Heredia Vidal — {UI_COPY.hero.location[lang]}
              </motion.p>
            </div>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="text-base sm:text-lg leading-relaxed max-w-xl text-[var(--ink-primary)]/90"
            >
              {UI_COPY.hero.subtitle[lang]}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <button
                type="button"
                onClick={scrollToDiscography}
                className="inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold interactive-lift era-morph cursor-pointer"
                style={{
                  backgroundColor: 'var(--era-accent)',
                  color: 'var(--era-ink-on-accent)',
                }}
              >
                <Disc3 className="w-4 h-4" />
                <span>{UI_COPY.hero.ctaPrimary[lang]}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleAlbumPreview(activeAlbum)}
                aria-pressed={isCurrentAlbumPlaying}
                className="inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold border interactive-lift era-morph cursor-pointer"
                style={{
                  backgroundColor: isCurrentAlbumPlaying
                    ? 'var(--era-glow)'
                    : 'color-mix(in srgb, var(--era-surface) 76%, transparent)',
                  borderColor: isCurrentAlbumPlaying ? 'var(--era-accent)' : 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                {isCurrentAlbumPlaying ? (
                  <Square className="w-3.5 h-3.5" style={{ color: 'var(--era-accent)' }} />
                ) : (
                  <Play className="w-4 h-4" style={{ color: 'var(--era-accent)' }} />
                )}
                <span>
                  {isCurrentAlbumPlaying
                    ? `${UI_COPY.hero.pausePreview[lang]} (${activeAlbum.previewTrack ?? activeAlbum.title})`
                    : `${UI_COPY.hero.ctaSecondary[lang]} (${activeAlbum.previewTrack ?? activeAlbum.title})`}
                </span>
              </button>
            </motion.div>
          </div>

          {/* Right Column: Interactive 3D Official Portrait Sleeve */}
          <div className="perspective-stage flex justify-start lg:justify-end">
            <motion.div
              onMouseMove={handleCardMove}
              onMouseLeave={handleCardLeave}
              style={{
                rotateX: prefersReduced ? 0 : rotateX,
                rotateY: prefersReduced ? 0 : rotateY,
                transformStyle: 'preserve-3d',
              }}
              className="relative w-full max-w-[330px] sm:max-w-[360px] rounded-[var(--radius-lg)] p-3 border era-morph cursor-pointer"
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
              <div
                className="absolute inset-0 rounded-[var(--radius-lg)] era-morph"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--era-surface) 84%, transparent)',
                  borderColor: 'var(--border-warm)',
                  boxShadow: 'var(--shadow-stage)',
                }}
              />

              <div className="relative z-10 overflow-hidden rounded-[var(--radius-md)] aspect-square">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeAlbum.id}
                    src={activeAlbum.coverImage}
                    alt={`${activeAlbum.title} — Rels B (${activeAlbum.year})`}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 1.07 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="w-full h-full object-cover"
                  />
                </AnimatePresence>

                {/* Dynamic 3D Specular Sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: glarePos.active ? 0.35 : 0,
                    background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(255,255,255,0.65), transparent 55%)`,
                  }}
                />
              </div>

              <div className="relative z-10 mt-3.5 px-1 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display font-bold text-base text-[var(--ink-primary)] truncate">
                    {activeAlbum.title}
                  </p>
                  <p className="text-xs text-[var(--ink-secondary)] truncate">
                    {activeAlbum.theme.paletteName[lang]}
                  </p>
                </div>

                {/* Real Color Swatches extracted from this cover */}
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
                    style={{ backgroundColor: activeAlbum.theme.surface }}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Live Album-Color Switcher Bar (Daddy Yankee chromatic dynamism!) */}
        <div
          className="mt-8 pt-5 border-t flex flex-col gap-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--ink-secondary)]">
            <Sparkles className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--era-accent)' }} />
            <span>{UI_COPY.hero.palettePickerLabel[lang]}</span>
          </div>

          <div
            role="tablist"
            aria-label={UI_COPY.hero.palettePickerLabel[lang]}
            className="flex flex-wrap items-center gap-2"
          >
            {heroAlbums.map((album) => {
              const isSelected = album.id === activeAlbum.id;
              return (
                <button
                  key={album.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectAlbum(album)}
                  className="relative inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium border interactive-lift cursor-pointer"
                  style={{
                    backgroundColor: isSelected
                      ? album.theme.accent
                      : 'color-mix(in srgb, var(--era-surface) 75%, transparent)',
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
