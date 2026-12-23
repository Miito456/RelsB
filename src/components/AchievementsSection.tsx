import { useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { MapPin } from 'lucide-react';
import {
  ACHIEVEMENTS,
  TOUR_MILESTONES,
  UI_COPY,
  type Lang,
  type TourMilestone,
} from '../data/artistData';

type RegionFilter = 'all' | TourMilestone['region'];

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function localizeTourLocation(milestone: TourMilestone, lang: Lang): string {
  if (lang === 'es') {
    return `${milestone.city}, ${milestone.country}`;
  }

  const cityMap: Record<string, string> = {
    'Ciudad de México': 'Mexico City',
    Sudamérica: 'South America',
    'América y Europa': 'Americas & Europe',
  };

  const countryMap: Record<string, string> = {
    España: 'Spain',
    México: 'Mexico',
    'Argentina, Chile y Colombia': 'Argentina, Chile & Colombia',
    Internacional: 'International',
  };

  const city = cityMap[milestone.city] ?? milestone.city;
  const country = countryMap[milestone.country] ?? milestone.country;
  return `${city}, ${country}`;
}

function localizeTourName(tourName: string, lang: Lang): string {
  if (lang === 'es') return tourName;
  return tourName
    .replace(' — Clausura', ' — Finale')
    .replace(' — Inicio', ' — Opening')
    .replace(' — Hito histórico', ' — Historic milestone');
}

function localizeVenue(venue: string, lang: Lang): string {
  if (lang === 'es') return venue;
  return venue
    .replace('Buenos Aires, Santiago y Bogotá', 'Buenos Aires, Santiago & Bogotá')
    .replace('Lima, Quito y EE. UU.', 'Lima, Quito & United States');
}

export function AchievementsSection({ lang }: { lang: Lang }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const stageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });

  // Scroll-scrubbed theater aperture reveal on Photo 6 ("A NEW ★ STAR")
  const stageClipPath = useTransform(
    scrollYProgress,
    [0.04, 0.34],
    prefersReducedMotion
      ? ['inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']
      : ['inset(8% 5% 8% 5%)', 'inset(0% 0% 0% 0%)']
  );

  const stageScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1.1, 1.01]
  );

  const stageY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['-4%', '4%']
  );

  // Kinetic horizontal drift on the overlay heading and subtitle
  const overlayHeadingX = useTransform(
    scrollYProgress,
    [0.08, 0.85],
    prefersReducedMotion ? [0, 0] : [-28, 24]
  );

  const overlayIntroX = useTransform(
    scrollYProgress,
    [0.08, 0.85],
    prefersReducedMotion ? [0, 0] : [18, -14]
  );

  const regionTabs: { id: RegionFilter; label: string }[] = useMemo(
    () => [
      { id: 'all', label: lang === 'es' ? 'Todas' : 'All' },
      { id: 'España', label: lang === 'es' ? 'España' : 'Spain' },
      { id: 'México', label: lang === 'es' ? 'México' : 'Mexico' },
      {
        id: 'Latinoamérica',
        label: lang === 'es' ? 'Latinoamérica' : 'Latin America',
      },
      {
        id: 'Internacional',
        label: lang === 'es' ? 'Internacional' : 'International',
      },
    ],
    [lang]
  );

  const filteredMilestones = useMemo(() => {
    if (regionFilter === 'all') return TOUR_MILESTONES;
    return TOUR_MILESTONES.filter((item) => item.region === regionFilter);
  }, [regionFilter]);

  return (
    <section
      id="hazanas"
      className="relative bg-[var(--bg-obsidian)] text-[var(--ink-primary)] py-24 lg:py-36 border-t border-[var(--border-subtle)]"
    >
      <div className="site-container relative z-10">
        {/* Opening Monumental Stage Frame — Real A NEW ★ STAR Live Stadium Photo with Scrubbed Theater Aperture */}
        <figure ref={stageRef} className="m-0">
          <motion.div
            style={{ clipPath: stageClipPath }}
            className="relative w-full overflow-hidden min-h-[460px] sm:min-h-[560px] lg:min-h-[650px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] will-change-transform"
          >
            <motion.div
              style={{ scale: stageScale, y: stageY }}
              className="absolute -inset-y-8 inset-x-0 will-change-transform"
            >
              <img
                src="/images/user/rels-anewstar-stage.jpg"
                alt={
                  lang === 'es'
                    ? 'Escenario monumental del A New Star World Tour de Rels B iluminando el estadio'
                    : 'Monumental A New Star World Tour stadium stage of Rels B'
                }
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-[50%_56%]"
              />
            </motion.div>

            {/* Clean neutral obsidian bottom legibility scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, color-mix(in srgb, var(--bg-obsidian) 96%, transparent) 0%, color-mix(in srgb, var(--bg-obsidian) 78%, transparent) 32%, color-mix(in srgb, var(--bg-obsidian) 20%, transparent) 62%, transparent 100%)',
              }}
            />

            {/* Overlay Display Heading & Intro with Kinetic Horizontal Drift */}
            <div className="relative z-10 flex flex-col justify-end min-h-[460px] sm:min-h-[560px] lg:min-h-[650px] p-6 sm:p-10 lg:p-14">
              <div className="max-w-3xl min-w-0 overflow-hidden">
                <motion.h2
                  style={{
                    x: overlayHeadingX,
                    fontSize: 'clamp(2.1rem, 4.8vw, 4.1rem)',
                    overflowWrap: 'break-word',
                  }}
                  className="font-display font-extrabold tracking-[-0.03em] leading-[1.02] text-[var(--ink-primary)] min-w-0 break-words will-change-transform"
                >
                  {UI_COPY.achievements.heading[lang]}
                </motion.h2>
                <motion.p
                  style={{ x: overlayIntroX }}
                  className="mt-4 max-w-2xl text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed will-change-transform"
                >
                  {UI_COPY.achievements.intro[lang]}
                </motion.p>
              </div>
            </div>
          </motion.div>
        </figure>

        {/* Monumental Achievements Ledger — Edge-to-edge hairline rows in crisp silver-ivory, ZERO cards */}
        <div className="mt-16 lg:mt-24 border-t border-[var(--border-subtle)]">
          {ACHIEVEMENTS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.65,
                delay: prefersReducedMotion ? 0 : idx * 0.05,
                ease: EASE_EXPO,
              }}
              className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.05fr)_minmax(0,1.22fr)] gap-y-4 lg:gap-x-10 xl:gap-x-12 items-baseline py-8 sm:py-10 lg:py-12 border-b border-[var(--border-subtle)]"
            >
              {/* Left Column: Giant Tabular Figure in High-Contrast Silver-Ivory */}
              <div className="min-w-0">
                <p
                  className="m-0 font-display font-extrabold tabular-nums tracking-[-0.03em] leading-[0.98] text-[var(--ink-primary)] min-w-0 break-words"
                  style={{ fontSize: 'clamp(2rem, 3.8vw, 3.2rem)' }}
                >
                  {item.figure[lang]}
                </p>
              </div>

              {/* Middle Column: Title + Location & Year */}
              <div className="min-w-0">
                <h3
                  className="m-0 font-display font-bold text-xl sm:text-2xl tracking-[-0.015em] leading-snug text-[var(--ink-primary)] min-w-0 break-words"
                  style={{ overflowWrap: 'break-word' }}
                >
                  {item.title[lang]}
                </h3>
                <div className="mt-2.5 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm text-[var(--ink-muted)]">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.location[lang]}</span>
                  </span>
                  <span className="tabular-nums font-medium text-[var(--ink-secondary)]">
                    {item.year}
                  </span>
                </div>
              </div>

              {/* Right Column: Verified Editorial Story */}
              <p className="m-0 text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed min-w-0">
                {item.detail[lang]}
              </p>
            </motion.article>
          ))}
        </div>

        {/* Compact Hairline Concert Ledger */}
        <div className="mt-20 lg:mt-28 pt-14 border-t border-[var(--border-subtle)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8">
            <h3
              className="m-0 font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-[-0.02em] leading-[1.08] text-[var(--ink-primary)] min-w-0 break-words"
              style={{ overflowWrap: 'break-word' }}
            >
              {UI_COPY.achievements.tourLedgerHeading[lang]}
            </h3>

            {/* Understated Architectural Underline Region Tabs */}
            <div
              role="tablist"
              aria-label={
                lang === 'es'
                  ? 'Filtrar conciertos por región'
                  : 'Filter concert milestones by region'
              }
              className="flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-2 border-b border-[var(--border-subtle)]"
            >
              {regionTabs.map((tab) => {
                const isActive = regionFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setRegionFilter(tab.id)}
                    className={`relative min-h-[44px] py-2.5 text-sm font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink-primary)] ${
                      isActive
                        ? 'text-[var(--ink-primary)]'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="tour-region-underline"
                        transition={
                          prefersReducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 34 }
                        }
                        className="absolute left-0 right-0 -bottom-px h-[2px] bg-[var(--ink-primary)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)]">
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredMilestones.map((milestone) => (
                <motion.div
                  key={milestone.id}
                  layout={!prefersReducedMotion}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.32,
                    ease: EASE_EXPO,
                  }}
                  className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.62fr)_minmax(0,1.08fr)_minmax(0,0.72fr)_minmax(0,1.28fr)] gap-y-2 lg:gap-x-8 items-baseline py-5 sm:py-6 border-b border-[var(--border-subtle)]"
                >
                  {/* Date */}
                  <span className="tabular-nums text-sm text-[var(--ink-muted)]">
                    {milestone.dateLabel[lang]}
                  </span>

                  {/* Venue & Tour */}
                  <div className="min-w-0">
                    <p className="m-0 font-display font-bold text-base sm:text-lg text-[var(--ink-primary)] leading-snug break-words">
                      {localizeVenue(milestone.venue, lang)}
                    </p>
                    <p className="m-0 mt-0.5 font-serif-editorial italic text-base text-[var(--ink-secondary)] leading-snug">
                      {localizeTourName(milestone.tourName, lang)}
                    </p>
                  </div>

                  {/* City & Country */}
                  <span className="text-sm text-[var(--ink-secondary)]">
                    {localizeTourLocation(milestone, lang)}
                  </span>

                  {/* Highlight */}
                  <p className="m-0 text-sm text-[var(--ink-secondary)] leading-relaxed">
                    {milestone.highlight[lang]}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
