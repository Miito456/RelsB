import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { Compass, MapPin } from 'lucide-react';
import {
  ACHIEVEMENTS,
  TOUR_MILESTONES,
  UI_COPY,
  type Lang,
  type TourMilestone,
} from '../data/artistData';

type RegionFilter = 'all' | TourMilestone['region'];

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TourGeoVisual {
  x: number; // SVG 640x310 coordinate
  y: number;
  coords: string;
  image: string;
  objectPosition: string;
  shortLabel: { es: string; en: string };
}

// Home origin in Palma de Mallorca on the 640x310 transatlantic coordinate map
const PALMA_HUB = { x: 472, y: 112 };

const TOUR_GEO_VISUALS: Record<string, TourGeoVisual> = {
  'madrid-metropolitano-2026': {
    x: 446,
    y: 109,
    coords: '40.4362° N, 3.5995° W',
    image: '/images/user/rels-concert-fire-hero.jpg',
    objectPosition: 'center 32%',
    shortLabel: { es: 'Madrid', en: 'Madrid' },
  },
  'mallorca-son-moix-2025': {
    x: 472,
    y: 112,
    coords: '39.5900° N, 2.6300° E',
    image: '/images/user/rels-mallorca-smiley.jpg',
    objectPosition: 'center 28%',
    shortLabel: { es: 'Palma', en: 'Palma' },
  },
  'madrid-movistar-2025': {
    x: 443,
    y: 116,
    coords: '40.4240° N, 3.6717° W',
    image: '/images/user/rels-backstage-crown.jpg',
    objectPosition: 'center 24%',
    shortLabel: { es: 'Madrid Arena', en: 'Madrid Arena' },
  },
  'barcelona-sant-jordi-2025': {
    x: 468,
    y: 102,
    coords: '41.3634° N, 2.1526° E',
    image: '/images/user/rels-concert-hero.jpg',
    objectPosition: 'center 42%',
    shortLabel: { es: 'Barcelona', en: 'Barcelona' },
  },
  'cdmx-palacio-2025': {
    x: 158,
    y: 154,
    coords: '19.4051° N, 99.0996° W',
    image: '/images/user/rels-anewstar-stage.jpg',
    objectPosition: 'center 52%',
    shortLabel: { es: 'CDMX (6 noches)', en: 'Mexico City (6 nights)' },
  },
  'cdmx-foro-sol-2023': {
    x: 150,
    y: 162,
    coords: '19.4044° N, 99.0956° W',
    image: '/images/user/rels-forosol-press.jpg',
    objectPosition: 'center 22%',
    shortLabel: { es: 'Foro Sol', en: 'Foro Sol' },
  },
  'sudamerica-2025': {
    x: 248,
    y: 256,
    coords: '34.5944° S, 58.4478° W',
    image: '/images/user/rels-concert-hero.jpg',
    objectPosition: 'center 50%',
    shortLabel: { es: 'Sudamérica', en: 'South America' },
  },
  'internacional-2025-2026': {
    x: 186,
    y: 116,
    coords: '33.9416° N, 118.4085° W',
    image: '/images/user/rels-anewstar-stage.jpg',
    objectPosition: 'center 45%',
    shortLabel: { es: 'América y Europa', en: 'Americas & Europe' },
  },
};

function buildFlightArc(from: { x: number; y: number }, to: { x: number; y: number }): string {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 6) return '';
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2 - Math.min(72, dist * 0.24);
  return `M ${from.x} ${from.y} Q ${mx} ${my} ${to.x} ${to.y}`;
}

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
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(TOUR_MILESTONES[0].id);
  const stageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });

  // Scroll-scrubbed theater aperture reveal on "A NEW ★ STAR" live stadium photo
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

  // Keep selected milestone in sync when region filter changes
  useEffect(() => {
    if (!filteredMilestones.some((m) => m.id === selectedMilestoneId)) {
      const first = filteredMilestones[0];
      if (first) setSelectedMilestoneId(first.id);
    }
  }, [filteredMilestones, selectedMilestoneId]);

  const activeMilestone =
    filteredMilestones.find((m) => m.id === selectedMilestoneId) ??
    filteredMilestones[0] ??
    TOUR_MILESTONES[0];

  const activeGeo =
    TOUR_GEO_VISUALS[activeMilestone.id] ?? TOUR_GEO_VISUALS['madrid-metropolitano-2026'];

  return (
    <section
      id="hazanas"
      className="relative bg-[var(--bg-achievements)] text-[var(--ink-primary)] py-24 lg:py-36 border-t border-[rgba(229,184,105,0.18)]"
    >
      <div className="site-container relative z-10">
        {/* Opening Monumental Stage Frame — Real A NEW ★ STAR Live Stadium Photo with Scrubbed Theater Aperture */}
        <figure ref={stageRef} className="m-0">
          <motion.div
            style={{ clipPath: stageClipPath }}
            className="relative w-full overflow-hidden min-h-[460px] sm:min-h-[560px] lg:min-h-[650px] border border-[rgba(229,184,105,0.22)] bg-[var(--bg-achievements-surface)] will-change-transform"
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

            {/* Warm Espresso Bronze bottom legibility scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, color-mix(in srgb, var(--bg-achievements) 96%, transparent) 0%, color-mix(in srgb, var(--bg-achievements) 78%, transparent) 32%, color-mix(in srgb, var(--bg-achievements) 22%, transparent) 62%, transparent 100%)',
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

        {/* Monumental Achievements Ledger — Warm Antique Gold Figures + Hairline Rows */}
        <div className="mt-16 lg:mt-24 border-t border-[rgba(229,184,105,0.2)]">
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
              className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.05fr)_minmax(0,1.22fr)] gap-y-4 lg:gap-x-10 xl:gap-x-12 items-baseline py-8 sm:py-10 lg:py-12 border-b border-[rgba(229,184,105,0.16)]"
            >
              {/* Left Column: Giant Tabular Figure in Antique Gold */}
              <div className="min-w-0">
                <p
                  className="m-0 font-display font-extrabold tabular-nums tracking-[-0.03em] leading-[0.98] text-[var(--accent-gold)] min-w-0 break-words"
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
                    <MapPin className="w-3.5 h-3.5 shrink-0 text-[var(--accent-gold)]" aria-hidden="true" />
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

        {/* Dynamic Interactive "Mapa de Noches Memorables" — Transatlantic Route Map + Live Concert Photo + Hairline Ledger */}
        <div className="mt-20 lg:mt-28 pt-14 border-t border-[rgba(229,184,105,0.22)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10">
            <div className="min-w-0">
              <h3
                className="m-0 font-display font-bold text-2xl sm:text-3xl lg:text-4xl tracking-[-0.02em] leading-[1.08] text-[var(--ink-primary)] min-w-0 break-words"
                style={{ overflowWrap: 'break-word' }}
              >
                {UI_COPY.achievements.tourLedgerHeading[lang]}
              </h3>
              <p className="m-0 mt-2.5 text-sm sm:text-base text-[var(--ink-secondary)] max-w-xl">
                {lang === 'es'
                  ? 'Selecciona una parada o explora los puntos del mapa para recorrer la ruta desde Palma de Mallorca hasta los grandes estadios de España y América.'
                  : 'Select a stop or tap any coordinate pin to trace the route from Palma de Mallorca to iconic stadiums across Spain and the Americas.'}
              </p>
            </div>

            {/* Understated Architectural Underline Region Tabs */}
            <div
              role="tablist"
              aria-label={
                lang === 'es'
                  ? 'Filtrar conciertos por región'
                  : 'Filter concert milestones by region'
              }
              className="flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-2 border-b border-[rgba(229,184,105,0.2)]"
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
                    className={`relative min-h-[44px] py-2.5 text-sm font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-gold)] ${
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
                        className="absolute left-0 right-0 -bottom-px h-[2px] bg-[var(--accent-gold)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Editorial Atlas Layout (Sticky Map + Real Concert Photograph | Interactive Stop Index) */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] gap-10 lg:gap-14 items-start">
            {/* Left Column: Transatlantic SVG Flight Map + Cross-Fading Real Concert Photo */}
            <div className="lg:sticky lg:top-28 flex flex-col gap-6 min-w-0">
              {/* Interactive Vector Coordinate Atlas */}
              <div className="relative overflow-hidden border-y border-[rgba(229,184,105,0.22)] py-4 bg-[var(--bg-achievements-surface)]/55">
                <div className="flex items-center justify-between gap-3 px-2 pb-3 text-xs text-[var(--ink-secondary)]">
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--accent-gold)]">
                    <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{activeGeo.shortLabel[lang]}</span>
                  </span>
                  <span className="tabular-nums text-[var(--ink-muted)]">
                    {activeGeo.coords}
                  </span>
                </div>

                <svg
                  viewBox="0 0 640 310"
                  role="img"
                  aria-label={
                    lang === 'es'
                      ? 'Mapa interactivo de rutas de conciertos de Rels B entre España y América'
                      : 'Interactive concert route map of Rels B across Spain and the Americas'
                  }
                  className="w-full h-auto block select-none"
                >
                  {/* Subtle lat/lon cartographic grid lines */}
                  {[62, 124, 186, 248].map((yLine) => (
                    <line
                      key={`lat-${yLine}`}
                      x1="0"
                      y1={yLine}
                      x2="640"
                      y2={yLine}
                      stroke="rgba(229,184,105,0.08)"
                      strokeWidth="1"
                    />
                  ))}
                  {[128, 256, 384, 512].map((xLine) => (
                    <line
                      key={`lon-${xLine}`}
                      x1={xLine}
                      y1="0"
                      x2={xLine}
                      y2="310"
                      stroke="rgba(229,184,105,0.08)"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Minimalist editorial continent silhouettes (North America, South America, Europe/Iberia, North Africa) */}
                  <g fill="rgba(229,184,105,0.11)" stroke="rgba(229,184,105,0.22)" strokeWidth="1">
                    {/* North & Central America */}
                    <path d="M 48 44 L 154 32 L 244 48 L 228 92 L 198 122 L 172 134 L 166 158 L 194 176 L 178 186 L 146 168 L 128 134 L 84 96 Z" />
                    {/* South America */}
                    <path d="M 196 186 L 246 182 L 296 206 L 284 248 L 254 286 L 226 296 L 214 260 L 204 222 Z" />
                    {/* Western Europe & Iberian Peninsula */}
                    <path d="M 426 62 L 474 44 L 548 52 L 564 88 L 520 104 L 484 102 L 466 122 L 434 124 L 424 100 L 444 88 Z" />
                    {/* North Africa coastline */}
                    <path d="M 418 144 L 494 134 L 576 154 L 598 206 L 520 228 L 436 204 L 408 170 Z" />
                  </g>

                  {/* Curved Flight Arcs radiating from Palma de Mallorca */}
                  {filteredMilestones.map((m) => {
                    const geo = TOUR_GEO_VISUALS[m.id];
                    if (!geo) return null;
                    const arcPath = buildFlightArc(PALMA_HUB, geo);
                    if (!arcPath) return null;
                    const isSelected = m.id === activeMilestone.id;
                    return (
                      <path
                        key={`arc-${m.id}`}
                        d={arcPath}
                        fill="none"
                        stroke={isSelected ? '#e5b869' : 'rgba(229,184,105,0.28)'}
                        strokeWidth={isSelected ? 2 : 1.1}
                        strokeDasharray={isSelected ? undefined : '4 5'}
                      />
                    );
                  })}

                  {/* Origin marker: Palma de Mallorca */}
                  <circle cx={PALMA_HUB.x} cy={PALMA_HUB.y} r="3.5" fill="#f4eee4" />

                  {/* Interactive Concert Stop Pins */}
                  {filteredMilestones.map((m) => {
                    const geo = TOUR_GEO_VISUALS[m.id];
                    if (!geo) return null;
                    const isSelected = m.id === activeMilestone.id;
                    return (
                      <g
                        key={`pin-${m.id}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`${localizeVenue(m.venue, lang)} — ${localizeTourLocation(m, lang)}`}
                        onClick={() => setSelectedMilestoneId(m.id)}
                        onMouseEnter={() => setSelectedMilestoneId(m.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedMilestoneId(m.id);
                          }
                        }}
                        className="cursor-pointer focus:outline-none"
                      >
                        {isSelected && (
                          <circle
                            cx={geo.x}
                            cy={geo.y}
                            r="13"
                            fill="rgba(229,184,105,0.22)"
                            stroke="#e5b869"
                            strokeWidth="1.2"
                          />
                        )}
                        <circle
                          cx={geo.x}
                          cy={geo.y}
                          r={isSelected ? 5.5 : 4}
                          fill={isSelected ? '#e5b869' : '#f4f3f0'}
                          stroke="#18110c"
                          strokeWidth="1.5"
                        />
                        {isSelected && (
                          <text
                            x={geo.x > 400 ? geo.x - 12 : geo.x + 12}
                            y={geo.y - 10}
                            textAnchor={geo.x > 400 ? 'end' : 'start'}
                            fill="#f4f3f0"
                            fontSize="11"
                            fontWeight="600"
                          >
                            {geo.shortLabel[lang]}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Borderless Cross-Fading Concert Photograph Matched to Active Location */}
              <figure className="m-0">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-[rgba(229,184,105,0.24)] bg-[var(--bg-achievements-surface)]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeMilestone.id}
                      src={activeGeo.image}
                      alt={`${localizeVenue(activeMilestone.venue, lang)} — ${localizeTourLocation(activeMilestone, lang)}`}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                      transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: EASE_EXPO }}
                      className="w-full h-full object-cover"
                      style={{ objectPosition: activeGeo.objectPosition }}
                    />
                  </AnimatePresence>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-28"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(24,17,12,0.92) 0%, rgba(24,17,12,0.5) 55%, transparent 100%)',
                    }}
                  />

                  <figcaption className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <p className="m-0 font-display font-bold text-base sm:text-lg text-[var(--ink-primary)] truncate">
                        {localizeVenue(activeMilestone.venue, lang)}
                      </p>
                      <p className="m-0 text-xs text-[var(--accent-gold)] truncate">
                        {localizeTourLocation(activeMilestone, lang)}
                      </p>
                    </div>
                    <span className="text-xs tabular-nums text-[var(--ink-secondary)] shrink-0">
                      {activeMilestone.dateLabel[lang]}
                    </span>
                  </figcaption>
                </div>
              </figure>
            </div>

            {/* Right Column: Interactive Hairline Concert Stop Ledger */}
            <div className="border-t border-[rgba(229,184,105,0.2)] min-w-0">
              <AnimatePresence mode="popLayout" initial={false}>
                {filteredMilestones.map((milestone) => {
                  const isSelected = milestone.id === activeMilestone.id;
                  return (
                    <motion.button
                      key={milestone.id}
                      type="button"
                      layout={!prefersReducedMotion}
                      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.32,
                        ease: EASE_EXPO,
                      }}
                      onClick={() => setSelectedMilestoneId(milestone.id)}
                      onMouseEnter={() => setSelectedMilestoneId(milestone.id)}
                      onFocus={() => setSelectedMilestoneId(milestone.id)}
                      aria-pressed={isSelected}
                      className={`w-full text-left py-5 sm:py-6 px-3 sm:px-4 border-b border-[rgba(229,184,105,0.16)] transition-colors duration-200 cursor-pointer flex flex-col gap-2 ${
                        isSelected
                          ? 'bg-[var(--bg-achievements-surface)]'
                          : 'hover:bg-[var(--bg-achievements-surface)]/55'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span
                          className="tabular-nums text-xs font-semibold"
                          style={{
                            color: isSelected ? 'var(--accent-gold)' : 'var(--ink-muted)',
                          }}
                        >
                          {milestone.dateLabel[lang]}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-secondary)]">
                          <MapPin
                            className="w-3 h-3 shrink-0"
                            style={{ color: isSelected ? 'var(--accent-gold)' : 'var(--ink-muted)' }}
                            aria-hidden="true"
                          />
                          <span>{localizeTourLocation(milestone, lang)}</span>
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="m-0 font-display font-bold text-lg sm:text-xl text-[var(--ink-primary)] leading-snug break-words">
                          {localizeVenue(milestone.venue, lang)}
                        </p>
                        <p className="m-0 mt-0.5 font-serif-editorial italic text-base text-[var(--accent-gold)]/90 leading-snug">
                          {localizeTourName(milestone.tourName, lang)}
                        </p>
                      </div>

                      <p className="m-0 text-sm text-[var(--ink-secondary)] leading-relaxed">
                        {milestone.highlight[lang]}
                      </p>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
