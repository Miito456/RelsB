import { useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { Calendar, MapPin } from 'lucide-react';
import {
  TOUR_MILESTONES,
  UI_COPY,
  type Lang,
  type TourMilestone,
} from '../data/artistData';

type RegionFilter = 'all' | TourMilestone['region'];

function localizeCountry(country: string, lang: Lang): string {
  if (lang === 'es') return country;
  switch (country) {
    case 'España':
      return 'Spain';
    case 'México':
      return 'Mexico';
    case 'Internacional':
      return 'International';
    case 'Argentina, Chile y Colombia':
      return 'Argentina, Chile & Colombia';
    default:
      return country;
  }
}

function localizeCity(city: string, lang: Lang): string {
  if (lang === 'es') return city;
  switch (city) {
    case 'Ciudad de México':
      return 'Mexico City';
    case 'Sudamérica':
      return 'South America';
    case 'América y Europa':
      return 'Americas & Europe';
    default:
      return city;
  }
}

function localizeTourName(tourName: string, lang: Lang): string {
  if (lang === 'es') return tourName;
  return tourName
    .replace(/\bClausura\b/g, 'Finale')
    .replace(/\bInicio\b/g, 'Kickoff')
    .replace(/\bHito histórico\b/g, 'Historic Milestone');
}

export function TourSection({ lang }: { lang: Lang }) {
  const prefersReducedMotion = useReducedMotion();
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');

  const { scrollYProgress } = useScroll({
    target: bannerRef,
    offset: ['start end', 'end start'],
  });

  const imageScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1.12, 1.0],
  );
  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['-5%', '5%'],
  );

  const regionTabs: { id: RegionFilter; label: string }[] = useMemo(
    () => [
      { id: 'all', label: lang === 'es' ? 'Todas' : 'All' },
      { id: 'España', label: lang === 'es' ? 'España' : 'Spain' },
      { id: 'México', label: lang === 'es' ? 'México' : 'Mexico' },
      { id: 'Latinoamérica', label: lang === 'es' ? 'Latinoamérica' : 'Latin America' },
      { id: 'Internacional', label: lang === 'es' ? 'Internacional' : 'International' },
    ],
    [lang],
  );

  const filteredMilestones = useMemo(() => {
    if (regionFilter === 'all') return TOUR_MILESTONES;
    return TOUR_MILESTONES.filter((item) => item.region === regionFilter);
  }, [regionFilter]);

  return (
    <section
      id="directo"
      className="relative bg-[var(--era-surface)] era-morph border-t border-[var(--border-subtle)] py-24 lg:py-32"
    >
      <div className="site-container">
        {/* Wide Full-Width Cinematic Stadium Banner */}
        <div
          ref={bannerRef}
          className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] min-h-[380px] sm:min-h-[460px] lg:min-h-[540px] flex items-end bg-[var(--era-bg)] era-morph"
          style={{
            boxShadow: 'var(--shadow-stage)',
          }}
        >
          <motion.div
            style={{ scale: imageScale, y: imageY }}
            className="absolute inset-0 will-change-transform"
          >
            <img
              src="/images/stadium-tour.jpg"
              alt={
                lang === 'es'
                  ? 'Rels B en directo frente a un estadio lleno'
                  : 'Rels B performing live in front of a sold-out stadium'
              }
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* Dark era-harmonized vertical legibility scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(to top, var(--era-bg) 0%, color-mix(in srgb, var(--era-bg) 82%, transparent) 38%, color-mix(in srgb, var(--era-surface) 32%, transparent) 72%, color-mix(in srgb, var(--era-bg) 28%, transparent) 100%)',
            }}
          />

          {/* Overlay Headline & Intro */}
          <div className="relative z-10 w-full p-7 sm:p-10 lg:p-14 max-w-3xl">
            <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.03em] leading-[1.03] text-[var(--ink-primary)] min-w-0 break-words">
              {UI_COPY.tour.heading[lang]}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed max-w-2xl">
              {UI_COPY.tour.intro[lang]}
            </p>
          </div>
        </div>

        {/* Interactive Region Filter Pills */}
        <div className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label={
              lang === 'es' ? 'Filtrar hitos de gira por región' : 'Filter tour milestones by region'
            }
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-[var(--radius-pill)] bg-[var(--era-bg)] era-morph border border-[var(--border-subtle)] self-start"
          >
            {regionTabs.map((tab) => {
              const active = regionFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setRegionFilter(tab.id)}
                  className={`relative px-4 py-2 text-sm font-medium rounded-[var(--radius-pill)] transition-colors duration-200 cursor-pointer ${
                    active
                      ? 'text-[var(--era-ink-on-accent)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tour-region-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 34 }
                      }
                      className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--era-accent)] era-morph"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="tabular-nums text-sm text-[var(--ink-muted)]">
            {filteredMilestones.length}{' '}
            {lang === 'es'
              ? filteredMilestones.length === 1
                ? 'hito histórico'
                : 'hitos históricos'
              : filteredMilestones.length === 1
                ? 'historic stop'
                : 'historic stops'}
          </span>
        </div>

        {/* Architectural Concert Itinerary Ledger */}
        <div className="mt-7 border-t border-[var(--border-subtle)]">
          <AnimatePresence mode="popLayout">
            {filteredMilestones.map((milestone) => (
              <motion.article
                key={milestone.id}
                layout={!prefersReducedMotion}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.28,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="group grid grid-cols-1 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.25fr)_minmax(0,1.5fr)] gap-4 lg:gap-8 items-start py-6 sm:py-7 px-2 sm:px-4 border-b border-[var(--border-subtle)] hover:bg-[color-mix(in_srgb,var(--era-accent)_9%,var(--era-bg))] hover:border-[color-mix(in_srgb,var(--era-accent)_38%,transparent)] transition-colors duration-200"
              >
                {/* Date & Tour Name */}
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                    <Calendar
                      className="w-4 h-4 text-[var(--era-accent)] era-morph shrink-0"
                      aria-hidden="true"
                    />
                    <span>{milestone.dateLabel[lang]}</span>
                  </div>
                  <p className="mt-1.5 text-sm text-[var(--ink-muted)] pl-6 leading-snug">
                    {localizeTourName(milestone.tourName, lang)}
                  </p>
                </div>

                {/* Venue & City / Country */}
                <div className="min-w-0">
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)] group-hover:text-[var(--era-accent)] transition-colors duration-200 leading-snug min-w-0 break-words">
                    {milestone.venue}
                  </h3>
                  <div className="mt-1.5 inline-flex items-center gap-2 text-sm text-[var(--ink-secondary)]">
                    <MapPin
                      className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--era-accent)] transition-colors duration-200 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {localizeCity(milestone.city, lang)},{' '}
                      {localizeCountry(milestone.country, lang)}
                    </span>
                  </div>
                </div>

                {/* Verified Milestone Highlight */}
                <p className="min-w-0 text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  {milestone.highlight[lang]}
                </p>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
