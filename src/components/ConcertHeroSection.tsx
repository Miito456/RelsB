import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/artistData';

interface ConcertHeroSectionProps {
  lang: Lang;
}

export function ConcertHeroSection({ lang }: ConcertHeroSectionProps) {
  const prefersReduced = useReducedMotion();
  const trackRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end start'],
  });

  // Scroll-scrubbed cinema dissolve of the live fire concert photo
  const photoOpacity = useTransform(
    scrollYProgress,
    [0, 0.54, 0.92],
    prefersReduced ? [1, 1, 0.25] : [1, 0.7, 0]
  );
  const photoScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [1, 1] : [1.01, 1.16]
  );
  const photoBlur = useTransform(
    scrollYProgress,
    [0, 0.45, 0.95],
    prefersReduced ? ['blur(0px)', 'blur(0px)', 'blur(0px)'] : ['blur(0px)', 'blur(3px)', 'blur(15px)']
  );

  const titleOpacity = useTransform(
    scrollYProgress,
    [0, 0.4, 0.7],
    prefersReduced ? [1, 1, 0.4] : [1, 0.85, 0]
  );
  const titleY = useTransform(
    scrollYProgress,
    [0, 0.75],
    prefersReduced ? ['0%', '0%'] : ['0%', '-20%']
  );
  const titleScale = useTransform(
    scrollYProgress,
    [0, 0.75],
    prefersReduced ? [1, 1] : [1, 0.93]
  );

  // Smooth warm Mallorcan Limestone veil rising as the concert photo dissolves into Biography
  const bioBridgeOpacity = useTransform(
    scrollYProgress,
    [0.58, 0.98],
    prefersReduced ? [0, 0] : [0, 1]
  );

  const scrollToBio = () => {
    const el = document.getElementById('biografia');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="inicio"
      ref={trackRef}
      className="relative z-20 h-[200svh]"
      style={{ backgroundColor: 'var(--bg-obsidian)' }}
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-end">
        {/* Full-bleed Opening Concert Photo: Rels B mid-leap with stage fire */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 will-change-transform"
          style={{
            opacity: photoOpacity,
            scale: photoScale,
            filter: photoBlur,
          }}
        >
          <img
            src="/images/user/rels-concert-fire-hero.jpg"
            alt=""
            className="w-full h-full object-cover object-[center_34%]"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,7,7,0.46) 0%, rgba(7,7,7,0.1) 34%, rgba(7,7,7,0.34) 64%, rgba(7,7,7,0.9) 100%)',
            }}
          />
        </motion.div>

        {/* Warm Mallorcan Limestone dissolve bridge into Act II Biography */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: bioBridgeOpacity,
            backgroundColor: 'var(--bg-limestone)',
          }}
        />

        {/* Monumental Opening Typography */}
        <motion.div
          style={{ opacity: titleOpacity, y: titleY, scale: titleScale }}
          className="relative z-10 site-container pb-10 sm:pb-14 lg:pb-16 origin-bottom-left will-change-transform"
        >
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] gap-6 lg:gap-12 items-end">
            <div className="min-w-0">
              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="font-display font-extrabold leading-[0.86] tracking-[-0.04em] text-[var(--ink-primary)]"
                style={{ fontSize: 'clamp(3.6rem, 9.2vw, 6rem)' }}
              >
                RELS B
              </motion.h1>

              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="font-serif-editorial text-2xl sm:text-3xl lg:text-[2.25rem] mt-2.5 leading-tight text-[var(--ink-primary)]"
              >
                Daniel Heredia Vidal — {UI_COPY.hero.location[lang]}
              </motion.p>
            </div>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col lg:items-end gap-5"
            >
              <p className="text-base sm:text-lg leading-relaxed text-[var(--ink-primary)]/90 max-w-md lg:text-right">
                {UI_COPY.hero.subtitle[lang]}
              </p>

              <button
                type="button"
                onClick={scrollToBio}
                className="inline-flex items-center gap-3 self-start lg:self-end min-h-[44px] py-2 text-sm font-medium text-[var(--ink-primary)] border-b border-white/35 hover:border-white transition-colors duration-200 cursor-pointer"
              >
                <span>{UI_COPY.hero.scrollHint[lang]}</span>
                <ArrowDown className="w-4 h-4 shrink-0" />
              </button>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
