import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Disc3 } from 'lucide-react';
import { CAREER_ERAS, UI_COPY, type Lang } from '../data/artistData';

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function TimelineSection({ lang }: { lang: Lang }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const isManualScrollingRef = useRef(false);
  const manualScrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const elements = chapterRefs.current.filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualScrollingRef.current) return;

        let bestEntry: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (
              !bestEntry ||
              entry.intersectionRatio > bestEntry.intersectionRatio
            ) {
              bestEntry = entry;
            }
          }
        }

        if (bestEntry) {
          const idxAttr = bestEntry.target.getAttribute('data-era-index');
          if (idxAttr !== null) {
            const parsed = Number.parseInt(idxAttr, 10);
            if (!Number.isNaN(parsed)) {
              setActiveIndex(parsed);
            }
          }
        }
      },
      {
        rootMargin: '-28% 0px -42% 0px',
        threshold: [0.1, 0.35, 0.65],
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      if (manualScrollTimerRef.current !== null) {
        window.clearTimeout(manualScrollTimerRef.current);
      }
    };
  }, []);

  const handleJumpToEra = (index: number) => {
    setActiveIndex(index);
    const target = chapterRefs.current[index];
    if (!target) return;

    isManualScrollingRef.current = true;
    if (manualScrollTimerRef.current !== null) {
      window.clearTimeout(manualScrollTimerRef.current);
    }

    target.scrollIntoView({
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
      block: 'center',
    });

    manualScrollTimerRef.current = window.setTimeout(() => {
      isManualScrollingRef.current = false;
    }, 750);
  };

  const activeEra = CAREER_ERAS[activeIndex] ?? CAREER_ERAS[0];
  const progressRatio = (activeIndex + 1) / CAREER_ERAS.length;

  return (
    <section
      id="trayectoria"
      className="py-24 lg:py-36"
      style={{
        backgroundColor: 'var(--bg-obsidian)',
        color: 'var(--ink-primary)',
      }}
    >
      <div className="site-container">
        {/* Section Header */}
        <div className="max-w-3xl">
          <motion.h2
            initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE_EXPO }}
            className="font-display font-extrabold tracking-[-0.03em] leading-[1.02] min-w-0 break-words"
            style={{
              fontSize: 'clamp(2.25rem, 4.5vw, 4rem)',
              color: 'var(--ink-primary)',
            }}
          >
            {UI_COPY.timeline.heading[lang]}
          </motion.h2>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.08, ease: EASE_EXPO }}
            className="text-base sm:text-lg leading-relaxed mt-5 max-w-2xl"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {UI_COPY.timeline.intro[lang]}
          </motion.p>
        </div>

        {/* 2-Column Editorial Narrative */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-10 lg:gap-16 mt-14 lg:mt-20 items-start">
          {/* Left Column: Sticky Archival Stage */}
          <div className="lg:sticky lg:top-28 self-start flex flex-col gap-6 min-w-0">
            {/* Active Era Archival Year & Title */}
            <div className="flex flex-col gap-2 min-w-0">
              <div className="flex items-baseline justify-between gap-4">
                <div className="min-h-[3.5rem] sm:min-h-[4.5rem] flex items-center">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={activeEra.id}
                      initial={
                        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }
                      }
                      transition={{ duration: 0.35, ease: EASE_EXPO }}
                      className="font-display font-extrabold tabular-nums tracking-[-0.04em] leading-none block"
                      style={{
                        fontSize: 'clamp(2.75rem, 5.4vw, 4.75rem)',
                        color: 'var(--accent-amber)',
                      }}
                    >
                      {activeEra.years}
                    </motion.span>
                  </AnimatePresence>
                </div>

                <span
                  className="text-sm font-semibold tabular-nums shrink-0"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  0{activeIndex + 1} / 0{CAREER_ERAS.length}
                </span>
              </div>

              <p
                className="font-serif-editorial text-2xl sm:text-3xl leading-snug m-0"
                style={{ color: 'var(--ink-primary)' }}
              >
                {activeEra.title[lang]}
              </p>
            </div>

            {/* Era Selector Pills */}
            <nav
              aria-label={
                lang === 'es'
                  ? 'Capítulos de la trayectoria'
                  : 'Career timeline chapters'
              }
              className="flex flex-wrap gap-2"
            >
              {CAREER_ERAS.map((era, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={era.id}
                    type="button"
                    aria-current={isSelected ? 'step' : undefined}
                    onClick={() => handleJumpToEra(idx)}
                    className="rounded-full px-4 py-2 text-xs sm:text-sm font-semibold tabular-nums border cursor-pointer interactive-lift"
                    style={{
                      backgroundColor: isSelected
                        ? 'var(--accent-amber)'
                        : 'var(--bg-surface)',
                      borderColor: isSelected
                        ? 'var(--accent-amber)'
                        : 'var(--border-subtle)',
                      color: isSelected
                        ? 'var(--ink-dark)'
                        : 'var(--ink-secondary)',
                    }}
                  >
                    {era.years}
                  </button>
                );
              })}
            </nav>

            {/* Framed Editorial Photograph with Cross-fade */}
            <div
              className="relative w-full aspect-[4/3] overflow-hidden border"
              style={{
                borderRadius: 'var(--radius-lg)',
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-surface)',
                boxShadow: 'var(--shadow-stage)',
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeEra.id}
                  initial={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 1.04 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.99 }
                  }
                  transition={{ duration: 0.48, ease: EASE_EXPO }}
                  className="absolute inset-0 will-change-transform"
                >
                  <img
                    src={activeEra.image}
                    alt={`${activeEra.years} ${activeEra.title[lang]}`}
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(11,10,9,0.08) 0%, rgba(11,10,9,0.22) 52%, rgba(11,10,9,0.88) 100%)',
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                    <p
                      className="font-display font-bold text-base sm:text-lg leading-snug m-0"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {activeEra.headline[lang]}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Chapter Progress Indicator (scaleX only) */}
            <div className="flex flex-col gap-2">
              <div
                className="h-1 w-full rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--border-subtle)' }}
                aria-hidden="true"
              >
                <motion.div
                  animate={{ scaleX: progressRatio }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.45,
                    ease: EASE_EXPO,
                  }}
                  className="h-full w-full origin-left rounded-full will-change-transform"
                  style={{ backgroundColor: 'var(--accent-amber)' }}
                />
              </div>
              <div
                className="flex items-center justify-between text-xs"
                style={{ color: 'var(--ink-muted)' }}
              >
                <span>2014</span>
                <span>2026</span>
              </div>
            </div>
          </div>

          {/* Right Column: Continuous Narrative Chapters */}
          <div className="space-y-10 lg:space-y-16 min-w-0">
            {CAREER_ERAS.map((era, index) => {
              const isActive = index === activeIndex;

              return (
                <motion.article
                  key={era.id}
                  ref={(el) => {
                    chapterRefs.current[index] = el;
                  }}
                  data-era-index={index}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, ease: EASE_EXPO }}
                  onClick={() => setActiveIndex(index)}
                  className="p-6 sm:p-8 lg:p-10 border transition-colors cursor-pointer"
                  style={{
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: isActive
                      ? 'var(--bg-surface)'
                      : 'var(--bg-obsidian)',
                    borderColor: isActive
                      ? 'var(--border-warm)'
                      : 'var(--border-subtle)',
                  }}
                >
                  {/* Chapter Years & Era Label */}
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <span
                      className="font-display font-bold text-lg sm:text-xl tabular-nums"
                      style={{
                        color: isActive
                          ? 'var(--accent-amber)'
                          : 'var(--ink-muted)',
                      }}
                    >
                      {era.years}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveIndex(index);
                      }}
                      aria-pressed={isActive}
                      className="text-sm font-medium bg-transparent border-0 p-0 cursor-pointer transition-colors"
                      style={{
                        color: isActive
                          ? 'var(--ink-primary)'
                          : 'var(--ink-secondary)',
                      }}
                    >
                      {era.title[lang]}
                    </button>
                  </div>

                  {/* Chapter Headline */}
                  <h3
                    className="font-display font-extrabold text-2xl sm:text-[1.8rem] leading-[1.14] tracking-[-0.02em] mt-4 min-w-0 break-words"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {era.headline[lang]}
                  </h3>

                  {/* Chapter Story */}
                  <p
                    className="text-base sm:text-[1.0625rem] leading-relaxed mt-4"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {era.story[lang]}
                  </p>

                  {/* Verified Milestone */}
                  <div
                    className="mt-6 pt-5 border-t flex items-start gap-3 transition-colors"
                    style={{
                      borderColor: isActive
                        ? 'var(--border-warm)'
                        : 'var(--border-subtle)',
                    }}
                  >
                    <Bookmark
                      className="w-4 h-4 shrink-0 mt-1"
                      style={{
                        color: isActive
                          ? 'var(--accent-amber)'
                          : 'var(--ink-muted)',
                      }}
                      aria-hidden="true"
                    />
                    <p
                      className="font-serif-editorial text-xl sm:text-[1.35rem] leading-snug m-0"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {era.milestone[lang]}
                    </p>
                  </div>

                  {/* Key Releases Pills */}
                  <div
                    className="mt-7 pt-5 border-t flex flex-col gap-3"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      <Disc3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {lang === 'es' ? 'Lanzamientos clave' : 'Key releases'}
                      </span>
                    </div>

                    <ul className="list-none p-0 m-0 flex flex-wrap gap-2">
                      {era.keyReleases.map((release) => (
                        <li
                          key={release}
                          className="rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium border transition-colors"
                          style={{
                            backgroundColor: isActive
                              ? 'var(--bg-elevated)'
                              : 'var(--bg-surface)',
                            borderColor: isActive
                              ? 'var(--border-strong)'
                              : 'var(--border-subtle)',
                            color: isActive
                              ? 'var(--ink-primary)'
                              : 'var(--ink-secondary)',
                          }}
                        >
                          {release}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
