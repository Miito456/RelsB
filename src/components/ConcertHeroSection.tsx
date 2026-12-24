import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/artistData';
import { ScrollAwareLoopVideo } from './ScrollAwareLoopVideo';

interface ConcertHeroSectionProps {
  lang: Lang;
}

export function ConcertHeroSection({ lang }: ConcertHeroSectionProps) {
  const prefersReduced = false;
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

  const scrollToBio = () => {
    const el = document.getElementById('biografia');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="inicio"
      data-theme="dark"
      data-nav-theme="dark"
      ref={trackRef}
      className="relative z-20 h-[200svh] theme-surface-dark"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-end">
        {/* Full-bleed Opening Concert Video Loop */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 will-change-transform"
          style={{
            opacity: photoOpacity,
            scale: photoScale,
            filter: photoBlur,
          }}
        >
          <ScrollAwareLoopVideo
            src="/videos/hero-live-loop.mp4"
            poster="/videos/hero-live-poster.jpg"
            priority
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,5,5,0.74) 0%, rgba(5,5,5,0.34) 22%, rgba(5,5,5,0.08) 44%, rgba(5,5,5,0.34) 68%, rgba(5,5,5,0.9) 100%)',
            }}
          />
        </motion.div>

        {/* Monumental Opening Typography: Daniel Heredia Vidal above RELS B */}
        <motion.div
          style={{ opacity: titleOpacity, y: titleY, scale: titleScale }}
          className="relative z-10 site-container pb-10 sm:pb-14 lg:pb-16 origin-bottom-left will-change-transform"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 lg:gap-12">
            <div className="min-w-0">
              <motion.p
                initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
                className="m-0 font-serif-editorial leading-tight text-[var(--ink-primary)] mb-2"
                style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.25rem)' }}
              >
                Daniel Heredia Vidal
              </motion.p>

              <motion.h1
                initial={prefersReduced ? false : { opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="m-0 font-display font-extrabold leading-[0.86] tracking-[-0.04em] text-[var(--ink-primary)]"
                style={{ fontSize: 'clamp(3.6rem, 9.2vw, 6rem)' }}
              >
                RELS B
              </motion.h1>
            </div>

            <motion.button
              type="button"
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={scrollToBio}
              className="inline-flex items-center gap-3 self-start lg:self-end min-h-[44px] py-2 text-sm font-medium text-[var(--ink-primary)] border-b border-white/35 hover:border-white transition-colors duration-200 cursor-pointer shrink-0"
            >
              <span>{UI_COPY.hero.scrollHint[lang]}</span>
              <ArrowDown className="w-4 h-4 shrink-0" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
