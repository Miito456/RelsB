import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Disc3, ArrowDownRight, Play, Square } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/artistData';

interface HeroSectionProps {
  lang: Lang;
  isSoundPlaying: boolean;
  onToggleSound: () => void;
}

export function HeroSection({ lang, isSoundPlaying, onToggleSound }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.15]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="inicio"
      ref={heroRef}
      className="relative min-h-[min(100svh,920px)] flex flex-col justify-end overflow-hidden"
      style={{ backgroundColor: 'var(--bg-obsidian)' }}
    >
      {/* Parallax Cinematic Stage Photography */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 will-change-transform"
        style={{ y: bgY, scale: bgScale }}
      >
        <img
          src="/images/hero-stage.jpg"
          alt=""
          className="w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(11,10,9,0.52) 0%, rgba(11,10,9,0.22) 38%, rgba(11,10,9,0.82) 82%, rgba(11,10,9,1) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 22% 74%, rgba(232,154,60,0.14) 0%, transparent 55%)',
          }}
        />
      </motion.div>

      {/* Foreground Content — guaranteed visible at 1280x800 without scrolling */}
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative z-10 site-container pt-28 pb-12 sm:pb-16 lg:pb-20"
      >
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-8 lg:gap-12 items-end">
          <div className="min-w-0">
            <motion.h1
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="font-display font-extrabold leading-[0.88] tracking-[-0.04em] text-[var(--ink-primary)]"
              style={{ fontSize: 'clamp(3.6rem, 11vw, 8.2rem)' }}
            >
              RELS B
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif-editorial text-2xl sm:text-3xl lg:text-4xl mt-3 text-[var(--accent-amber)]"
            >
              Daniel Heredia Vidal — {UI_COPY.hero.location[lang]}
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-6 max-w-xl"
          >
            <p className="text-base sm:text-lg leading-relaxed text-[var(--ink-primary)]/90">
              {UI_COPY.hero.subtitle[lang]}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToSection('discografia')}
                className="inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 text-sm font-semibold interactive-lift cursor-pointer"
                style={{
                  backgroundColor: 'var(--accent-amber)',
                  color: 'var(--ink-dark)',
                }}
              >
                <Disc3 className="w-4 h-4" />
                <span>{UI_COPY.hero.ctaPrimary[lang]}</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('trayectoria')}
                className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold border interactive-lift cursor-pointer"
                style={{
                  backgroundColor: 'rgba(11, 10, 9, 0.6)',
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-primary)',
                }}
              >
                <span>{UI_COPY.hero.ctaSecondary[lang]}</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                aria-pressed={isSoundPlaying}
                className="inline-flex items-center gap-2 rounded-full px-4 py-3.5 text-sm font-medium border interactive-lift cursor-pointer"
                style={{
                  backgroundColor: isSoundPlaying ? 'var(--accent-amber-soft)' : 'rgba(11, 10, 9, 0.5)',
                  borderColor: isSoundPlaying ? 'var(--border-warm)' : 'var(--border-subtle)',
                  color: isSoundPlaying ? 'var(--accent-amber)' : 'var(--ink-secondary)',
                }}
                title={isSoundPlaying ? UI_COPY.nav.soundOn[lang] : UI_COPY.nav.soundOff[lang]}
              >
                {isSoundPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{lang === 'es' ? 'Vibra balear' : 'Balearic mood'}</span>
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
