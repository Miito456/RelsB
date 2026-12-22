import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Bookmark, Check, Disc3, Palette } from 'lucide-react';
import { CAREER_ERAS, UI_COPY, type Lang } from '../data/artistData';

export interface TimelineSectionProps {
  lang: Lang;
  activeAlbumId: string;
  onApplyEraAlbum: (albumId: string) => void;
}

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function TimelineSection({
  lang,
  activeAlbumId,
  onApplyEraAlbum,
}: TimelineSectionProps) {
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
  const isActiveEraApplied = activeAlbumId === activeEra.albumId;

  return (
    <section
      id="trayectoria"
      className="relative overflow-x-clip py-24 lg:py-36 era-morph"
      style={{
        backgroundColor: 'var(--era-bg)',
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
                      className="font-display font-extrabold tabular-nums tracking-[-0.04em] leading-none block era-morph"
                      style={{
                        fontSize: 'clamp(2.75rem, 5.4vw, 4.75rem)',
                        color: activeEra.theme.accent,
                      }}
                    >
                      {activeEra.years}
                    </motion.span>
                  </AnimatePresence>
                </div>

                <span
                  className="text-sm font-semibold tabular-nums shrink-0"
                  style={{ color: 'var(--ink-secondary)' }}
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
                    className="rounded-full min-h-[44px] px-4 py-2 inline-flex items-center justify-center text-xs sm:text-sm font-semibold tabular-nums border cursor-pointer interactive-lift era-morph"
                    style={{
                      backgroundColor: isSelected
                        ? era.theme.accent
                        : 'var(--era-surface)',
                      borderColor: isSelected
                        ? era.theme.accent
                        : 'var(--border-subtle)',
                      color: isSelected
                        ? era.theme.inkOnAccent
                        : 'var(--ink-secondary)',
                    }}
                  >
                    {era.years}
                  </button>
                );
              })}
            </nav>

            {/* Square Archival Official Photograph Frame with Era-Color Border Morph */}
            <div
              className="relative w-full aspect-square overflow-hidden border era-morph"
              style={{
                borderRadius: 'var(--radius-lg)',
                borderColor: `color-mix(in srgb, ${activeEra.theme.accent} 62%, transparent)`,
                backgroundColor: 'var(--era-surface)',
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
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(180deg, color-mix(in srgb, ${activeEra.theme.bg} 8%, transparent) 0%, color-mix(in srgb, ${activeEra.theme.bg} 24%, transparent) 55%, color-mix(in srgb, ${activeEra.theme.bg} 90%, transparent) 100%)`,
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="w-3.5 h-3.5 rounded-[4px] border shrink-0"
                        style={{
                          backgroundColor: activeEra.theme.accent,
                          borderColor: 'var(--border-strong)',
                        }}
                      />
                      <span
                        aria-hidden="true"
                        className="w-3.5 h-3.5 rounded-[4px] border shrink-0"
                        style={{
                          backgroundColor: activeEra.theme.secondary,
                          borderColor: 'var(--border-strong)',
                        }}
                      />
                      <span
                        className="text-xs font-medium"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {activeEra.theme.paletteName[lang]}
                      </span>
                    </div>

                    <p
                      className="font-display font-bold text-base sm:text-lg leading-snug m-0 min-w-0 break-words"
                      style={{ color: 'var(--ink-primary)' }}
                    >
                      {activeEra.headline[lang]}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Apply Era Album Palette Action */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                aria-pressed={isActiveEraApplied}
                onClick={() => onApplyEraAlbum(activeEra.albumId)}
                className="inline-flex items-center justify-center gap-2.5 rounded-full min-h-[44px] px-5 py-2.5 text-sm font-semibold border cursor-pointer interactive-lift era-morph"
                style={{
                  backgroundColor: isActiveEraApplied
                    ? activeEra.theme.accent
                    : 'var(--era-surface)',
                  borderColor: isActiveEraApplied
                    ? activeEra.theme.accent
                    : `color-mix(in srgb, ${activeEra.theme.accent} 58%, transparent)`,
                  color: isActiveEraApplied
                    ? activeEra.theme.inkOnAccent
                    : 'var(--ink-primary)',
                }}
              >
                {isActiveEraApplied ? (
                  <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Palette
                    className="w-4 h-4 shrink-0"
                    style={{ color: activeEra.theme.accent }}
                    aria-hidden="true"
                  />
                )}
                <span>
                  {isActiveEraApplied
                    ? lang === 'es'
                      ? 'Colores de esta era activos'
                      : 'Era colors active'
                    : lang === 'es'
                      ? 'Activar colores de esta era'
                      : 'Apply era colors'}
                </span>
              </button>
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
                  className="h-full w-full origin-left rounded-full will-change-transform era-morph"
                  style={{ backgroundColor: activeEra.theme.accent }}
                />
              </div>
              <div
                className="flex items-center justify-between text-xs font-medium tabular-nums"
                style={{ color: 'var(--ink-secondary)' }}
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
                  className="p-6 sm:p-8 lg:p-10 border era-morph cursor-pointer"
                  style={{
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: isActive
                      ? 'var(--era-surface)'
                      : 'var(--era-bg)',
                    borderColor: isActive
                      ? era.theme.accent
                      : 'var(--border-subtle)',
                  }}
                >
                  {/* Mobile Inline Era Photograph Header */}
                  <div
                    className="lg:hidden flex items-center gap-4 mb-5 pb-5 border-b"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <img
                      src={era.image}
                      alt={`${era.years} ${era.title[lang]}`}
                      loading="lazy"
                      decoding="async"
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border"
                      style={{
                        borderColor: isActive
                          ? era.theme.accent
                          : 'var(--border-subtle)',
                        backgroundColor: 'var(--era-bg)',
                      }}
                    />
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <span
                        className="text-xs font-medium"
                        style={{ color: 'var(--ink-secondary)' }}
                      >
                        {era.theme.paletteName[lang]}
                      </span>
                      <span
                        className="font-serif-editorial text-lg leading-snug"
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        {era.title[lang]}
                      </span>
                    </div>
                  </div>

                  {/* Chapter Years, Palette Swatches & Accessible Era Trigger */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className="font-display font-bold text-lg sm:text-xl tabular-nums era-morph"
                        style={{
                          color: isActive
                            ? era.theme.accent
                            : 'var(--ink-secondary)',
                        }}
                      >
                        {era.years}
                      </span>

                      <div
                        className="inline-flex items-center gap-1.5"
                        aria-hidden="true"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-[4px] border"
                          style={{
                            backgroundColor: era.theme.accent,
                            borderColor: 'var(--border-strong)',
                          }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-[4px] border"
                          style={{
                            backgroundColor: era.theme.secondary,
                            borderColor: 'var(--border-strong)',
                          }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveIndex(index);
                      }}
                      aria-pressed={isActive}
                      aria-label={
                        lang === 'es'
                          ? `Seleccionar etapa ${era.years}: ${era.title.es}`
                          : `Select era ${era.years}: ${era.title.en}`
                      }
                      className="min-h-[44px] px-3 py-2 -my-2 -mr-3 rounded-[var(--radius-sm)] text-sm font-medium bg-transparent border-0 cursor-pointer transition-colors inline-flex items-center"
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
                    className="mt-6 pt-5 border-t flex items-start gap-3 era-morph"
                    style={{
                      borderColor: isActive
                        ? `color-mix(in srgb, ${era.theme.accent} 45%, transparent)`
                        : 'var(--border-subtle)',
                    }}
                  >
                    <Bookmark
                      className="w-4 h-4 shrink-0 mt-1 era-morph"
                      style={{
                        color: isActive
                          ? era.theme.accent
                          : 'var(--ink-secondary)',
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
                      style={{ color: 'var(--ink-secondary)' }}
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
                          className="rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-medium border era-morph"
                          style={{
                            backgroundColor: isActive
                              ? 'var(--era-bg)'
                              : 'var(--era-surface)',
                            borderColor: isActive
                              ? `color-mix(in srgb, ${era.theme.accent} 42%, transparent)`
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
