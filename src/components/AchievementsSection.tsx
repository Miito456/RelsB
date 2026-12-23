import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { Compass, MapPin } from 'lucide-react';
import {
  ACHIEVEMENTS,
  TOUR_MILESTONES,
  UI_COPY,
  type AchievementItem,
  type Lang,
  type TourMilestone,
} from '../data/artistData';

type RegionFilter = 'all' | TourMilestone['region'];

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface TourGeoVisual {
  x: number;
  y: number;
  coords: string;
  image: string;
  objectPosition: string;
  shortLabel: { es: string; en: string };
}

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

function formatGroupedNumber(value: number, lang: Lang): string {
  return Math.round(value).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US');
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

// Per-achievement Neue Montreal-inspired typographic specimen & scroll-scrubbed counter config
interface SpecimenConfig {
  from: number;
  to: number;
  format: (val: number, lang: Lang) => string;
  secondaryCounter?: {
    from: number;
    to: number;
    format: (val: number, lang: Lang) => string;
  };
  fontFamily: 'grotesk' | 'serif' | 'display';
  italic?: boolean;
  fontSizeClamp: string;
  weightRange: [number, number]; // Variable wght axis scrubbed on scroll!
  scaleRange: [number, number];
  letterSpacingRange: [string, string];
  xDriftRange: [number, number];
  unitSuffix?: { es: string; en: string };
}

const ACHIEVEMENT_SPECIMENS: Record<string, SpecimenConfig> = {
  'foro-sol': {
    from: 0,
    to: 65000,
    format: (v, lang) => formatGroupedNumber(v, lang),
    unitSuffix: { es: 'personas', en: 'people' },
    fontFamily: 'grotesk',
    fontSizeClamp: 'clamp(3.6rem, 10.5vw, 8.8rem)',
    weightRange: [150, 900],
    scaleRange: [0.84, 1.03],
    letterSpacingRange: ['0.06em', '-0.055em'],
    xDriftRange: [-26, 16],
  },
  'palacio-seis-noches': {
    from: 0,
    to: 6,
    format: (v, lang) => `${Math.round(v)} ${lang === 'es' ? 'noches' : 'nights'}`,
    secondaryCounter: {
      from: 0,
      to: 100000,
      format: (v, lang) =>
        `+${formatGroupedNumber(v, lang)} ${lang === 'es' ? 'asistentes' : 'attendees'}`,
    },
    fontFamily: 'serif',
    italic: true,
    fontSizeClamp: 'clamp(3.4rem, 8.6vw, 7.2rem)',
    weightRange: [400, 400],
    scaleRange: [0.88, 1.04],
    letterSpacingRange: ['0.03em', '-0.03em'],
    xDriftRange: [28, -18],
  },
  'metropolitano-2026': {
    from: 0,
    to: 60000,
    format: (v, lang) => `+${formatGroupedNumber(v, lang)}`,
    unitSuffix: { es: 'Madrid · 2026', en: 'Madrid · 2026' },
    fontFamily: 'display',
    fontSizeClamp: 'clamp(3.2rem, 9vw, 7.8rem)',
    weightRange: [400, 800],
    scaleRange: [0.85, 1.02],
    letterSpacingRange: ['0.08em', '-0.045em'],
    xDriftRange: [-22, 22],
  },
  'spotify-global-no1': {
    from: 10,
    to: 1,
    format: (v) => `#${Math.max(1, Math.round(v))} Global`,
    secondaryCounter: {
      from: 0,
      to: 1100,
      format: (v, lang) =>
        `+${formatGroupedNumber(v, lang)}M ${lang === 'es' ? 'streams en «A Mí»' : 'streams on "A Mí"'}`,
    },
    fontFamily: 'grotesk',
    italic: true,
    fontSizeClamp: 'clamp(3.2rem, 8.2vw, 6.8rem)',
    weightRange: [200, 900],
    scaleRange: [0.86, 1.04],
    letterSpacingRange: ['0.05em', '-0.045em'],
    xDriftRange: [24, -14],
  },
  'exportacion-global': {
    from: 0,
    to: 80,
    format: (v) => `>${Math.round(v)}%`,
    secondaryCounter: {
      from: 0,
      to: 14500,
      format: (v, lang) =>
        `+${formatGroupedNumber(v, lang)}M ${lang === 'es' ? 'streams globales' : 'global streams'}`,
    },
    fontFamily: 'grotesk',
    fontSizeClamp: 'clamp(3.8rem, 10vw, 8.6rem)',
    weightRange: [120, 900],
    scaleRange: [0.82, 1.03],
    letterSpacingRange: ['0.07em', '-0.06em'],
    xDriftRange: [-28, 18],
  },
  'mallorca-son-moix': {
    from: 0,
    to: 20000,
    format: (v, lang) => formatGroupedNumber(v, lang),
    unitSuffix: { es: 'Son Moix', en: 'Son Moix' },
    fontFamily: 'serif',
    italic: false,
    fontSizeClamp: 'clamp(3.4rem, 9vw, 7.6rem)',
    weightRange: [400, 400],
    scaleRange: [0.87, 1.04],
    letterSpacingRange: ['0.04em', '-0.03em'],
    xDriftRange: [22, -22],
  },
};

// Reactive scroll-scrubbed number renderer (0 -> target smoothly tied to scroll position)
function ScrollScrubbedText({
  progress,
  from,
  to,
  format,
  lang,
  prefersReduced,
}: {
  progress: MotionValue<number>;
  from: number;
  to: number;
  format: (v: number, lang: Lang) => string;
  lang: Lang;
  prefersReduced: boolean;
}) {
  const [display, setDisplay] = useState<string>(() =>
    format(prefersReduced ? to : from, lang)
  );

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(format(to, lang));
    }
  }, [prefersReduced, to, format, lang]);

  useMotionValueEvent(progress, 'change', (p) => {
    if (prefersReduced) return;
    // Count completes cleanly by the time the item hits viewport center (p = 0.46)
    const t = Math.min(1, Math.max(0, (p - 0.04) / 0.42));
    // Quintic ease-out for crisp Swiss mechanical deceleration
    const eased = 1 - Math.pow(1 - t, 3);
    const val = from + (to - from) * eased;
    setDisplay(format(val, lang));
  });

  return <>{display}</>;
}

// Kinetic Neue Montreal-inspired Achievement Row with variable weight, scale, tracking & live scroll counter
function KineticAchievementRow({
  item,
  index,
  lang,
  prefersReduced,
}: {
  item: AchievementItem;
  index: number;
  lang: Lang;
  prefersReduced: boolean;
}) {
  const rowRef = useRef<HTMLElement>(null);
  const specimen = ACHIEVEMENT_SPECIMENS[item.id] ?? ACHIEVEMENT_SPECIMENS['foro-sol'];

  const { scrollYProgress } = useScroll({
    target: rowRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.35,
  });

  // Variable font weight scrubbed continuously on scroll (Hairline -> Black!)
  const wght = useTransform(
    smoothProgress,
    [0.04, 0.48],
    prefersReduced ? [specimen.weightRange[1], specimen.weightRange[1]] : specimen.weightRange
  );
  const fontVariationSettings = useTransform(wght, (w) => `'wght' ${Math.round(w)}`);

  // Dynamic scale & tracking morphing on scroll
  const figureScale = useTransform(
    smoothProgress,
    [0.04, 0.48, 0.92],
    prefersReduced
      ? [1, 1, 1]
      : [specimen.scaleRange[0], specimen.scaleRange[1], specimen.scaleRange[1] - 0.03]
  );

  const figureTracking = useTransform(
    smoothProgress,
    [0.05, 0.48],
    prefersReduced
      ? [specimen.letterSpacingRange[1], specimen.letterSpacingRange[1]]
      : specimen.letterSpacingRange
  );

  const figureX = useTransform(
    smoothProgress,
    [0.04, 0.88],
    prefersReduced ? [0, 0] : specimen.xDriftRange
  );

  // Opposing subtle kinetic drift on title & story block
  const titleX = useTransform(
    smoothProgress,
    [0.06, 0.85],
    prefersReduced ? [0, 0] : index % 2 === 0 ? [18, -12] : [-18, 12]
  );

  const fontClass =
    specimen.fontFamily === 'serif'
      ? 'font-serif-editorial'
      : specimen.fontFamily === 'display'
        ? 'font-display'
        : 'font-grotesk';

  const isRightAligned = index % 2 === 1;

  return (
    <article
      ref={rowRef}
      className="py-12 sm:py-16 lg:py-20 border-b border-[var(--page-border)] overflow-x-clip"
    >
      {/* Top Monumental Variable-Weight Scroll Counter Band */}
      <div
        className={`flex flex-col gap-3 ${
          isRightAligned ? 'lg:items-end lg:text-right' : 'lg:items-start lg:text-left'
        }`}
      >
        <motion.div
          style={{
            x: figureX,
            scale: figureScale,
            letterSpacing: figureTracking,
            fontVariationSettings,
            transformOrigin: isRightAligned ? 'right center' : 'left center',
            fontSize: specimen.fontSizeClamp,
          }}
          className={`${fontClass} ${
            specimen.italic ? 'italic' : ''
          } m-0 tabular-nums leading-[0.9] text-[var(--page-ink)] will-change-transform select-none flex flex-wrap items-baseline gap-x-4 gap-y-1 ${
            isRightAligned ? 'lg:justify-end' : 'lg:justify-start'
          }`}
        >
          <span>
            <ScrollScrubbedText
              progress={smoothProgress}
              from={specimen.from}
              to={specimen.to}
              format={specimen.format}
              lang={lang}
              prefersReduced={prefersReduced}
            />
          </span>

          {specimen.unitSuffix && (
            <span
              className="font-serif-editorial italic font-normal tracking-[-0.015em] text-[var(--page-ink-secondary)]"
              style={{ fontSize: 'clamp(1.35rem, 3.2vw, 2.75rem)' }}
            >
              {specimen.unitSuffix[lang]}
            </span>
          )}
        </motion.div>

        {specimen.secondaryCounter && (
          <p className="m-0 tabular-nums text-sm sm:text-base font-semibold text-[var(--page-ink-secondary)] tracking-[-0.01em]">
            <ScrollScrubbedText
              progress={smoothProgress}
              from={specimen.secondaryCounter.from}
              to={specimen.secondaryCounter.to}
              format={specimen.secondaryCounter.format}
              lang={lang}
              prefersReduced={prefersReduced}
            />
          </p>
        )}
      </div>

      {/* Bottom Architectural Metadata & Editorial Narrative */}
      <motion.div
        style={{ x: titleX }}
        className={`mt-7 sm:mt-9 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-y-4 lg:gap-x-12 items-baseline will-change-transform ${
          isRightAligned ? 'lg:[&>*:first-child]:order-2 lg:[&>*:last-child]:order-1' : ''
        }`}
      >
        <div className="min-w-0">
          <h3
            className={`m-0 ${
              index % 3 === 1 ? 'font-serif-editorial italic font-normal' : 'font-display font-bold'
            } tracking-[-0.02em] leading-[1.12] text-[var(--page-ink)] min-w-0 break-words`}
            style={{
              fontSize: index % 3 === 1 ? 'clamp(1.65rem, 2.8vw, 2.35rem)' : 'clamp(1.3rem, 2.2vw, 1.75rem)',
              overflowWrap: 'break-word',
            }}
          >
            {item.title[lang]}
          </h3>

          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm text-[var(--page-ink-muted)]">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[var(--page-ink)]" aria-hidden="true" />
              <span>{item.location[lang]}</span>
            </span>
            <span className="tabular-nums font-semibold text-[var(--page-ink)]">
              {item.year}
            </span>
          </div>
        </div>

        <p className="m-0 text-sm sm:text-base text-[var(--page-ink-secondary)] leading-relaxed min-w-0 max-w-2xl">
          {item.detail[lang]}
        </p>
      </motion.div>
    </article>
  );
}

export function AchievementsSection({ lang }: { lang: Lang }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>(TOUR_MILESTONES[0].id);
  const stageRef = useRef<HTMLDivElement>(null);
  const micStudyRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });

  const { scrollYProgress: micProgress } = useScroll({
    target: micStudyRef,
    offset: ['start end', 'end start'],
  });

  const micSilhouetteY = useTransform(
    micProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [24, -24]
  );
  const micSilhouetteScale = useTransform(
    micProgress,
    [0, 0.5, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.96, 1.02, 1]
  );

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

  const overlayHeadingWeight = useTransform(
    scrollYProgress,
    [0.06, 0.45],
    prefersReducedMotion ? [800, 800] : [400, 800]
  );
  const overlayHeadingVariation = useTransform(
    overlayHeadingWeight,
    (w) => `'wght' ${Math.round(w)}`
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
      data-theme="light"
      className="relative bg-transparent text-[var(--page-ink)] py-24 lg:py-36"
    >
      <div className="site-container relative z-10">
        {/* Opening Monumental Stage Frame — Real A NEW ★ STAR Live Stadium Photo */}
        <figure ref={stageRef} className="m-0">
          <motion.div
            style={{ clipPath: stageClipPath }}
            className="relative w-full overflow-hidden min-h-[460px] sm:min-h-[560px] lg:min-h-[650px] border border-[var(--page-border)] bg-[var(--bg-obsidian)] will-change-transform"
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

            {/* Pure Black legibility scrim */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(to top, rgba(5,5,5,0.94) 0%, rgba(5,5,5,0.72) 34%, rgba(5,5,5,0.18) 64%, transparent 100%)',
              }}
            />

            {/* Overlay Display Heading with Variable Weight & Horizontal Drift */}
            <div className="relative z-10 flex flex-col justify-end min-h-[460px] sm:min-h-[560px] lg:min-h-[650px] p-6 sm:p-10 lg:p-14">
              <div className="max-w-3xl min-w-0 overflow-hidden">
                <motion.h2
                  style={{
                    x: overlayHeadingX,
                    fontVariationSettings: overlayHeadingVariation,
                    fontSize: 'clamp(2.2rem, 5vw, 4.35rem)',
                    overflowWrap: 'break-word',
                  }}
                  className="font-display tracking-[-0.03em] leading-[1.0] text-[var(--ink-primary)] min-w-0 break-words will-change-transform"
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

        {/* Subtle Monochrome Stage Silhouette Interlude (mix-blend-multiply ink print on white canvas) */}
        <div
          ref={micStudyRef}
          className="mt-16 lg:mt-24 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-8 lg:gap-14 items-center"
        >
          <div className="min-w-0 max-w-xl">
            <p
              className="m-0 font-serif-editorial italic leading-[1.18] tracking-[-0.015em] text-[var(--page-ink)]"
              style={{ fontSize: 'clamp(1.65rem, 3.2vw, 2.65rem)' }}
            >
              {lang === 'es'
                ? 'Una sola voz al micrófono, multiplicada por decenas de miles de gargantas en cada estadio.'
                : 'One voice at the microphone, multiplied by tens of thousands across every arena.'}
            </p>
            <p className="m-0 mt-3 text-sm text-[var(--page-ink-muted)]">
              {lang === 'es'
                ? 'Desliza para ver cómo crecen las cifras verificadas de su trayectoria.'
                : 'Scroll to watch the verified milestones of his career unfold.'}
            </p>
          </div>

          <motion.figure
            style={{ y: micSilhouetteY, scale: micSilhouetteScale }}
            className="m-0 w-[210px] sm:w-[255px] lg:w-[295px] mx-auto md:mx-0 shrink-0 will-change-transform"
          >
            <div
              className="overflow-hidden"
              style={{
                maskImage:
                  'linear-gradient(to top, transparent 0%, black 16%, black 92%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to top, transparent 0%, black 16%, black 92%, transparent 100%)',
              }}
            >
              <img
                src="/images/user/rels-silhouette-mic.png"
                alt={
                  lang === 'es'
                    ? 'Silueta monocromática de Rels B de pie frente al micrófono'
                    : 'Monochrome silhouette of Rels B standing at the microphone'
                }
                loading="lazy"
                decoding="async"
                className="w-full h-auto block mix-blend-multiply grayscale contrast-125 select-none"
              />
            </div>
          </motion.figure>
        </div>

        {/* Neue Montreal-Inspired Swiss Kinetic Achievements Ledger (Variable Fonts + Scroll Counters 0 -> N) */}
        <div className="mt-10 lg:mt-14 border-t border-[var(--page-border-strong)]">
          {ACHIEVEMENTS.map((item, idx) => (
            <KineticAchievementRow
              key={item.id}
              item={item}
              index={idx}
              lang={lang}
              prefersReduced={prefersReducedMotion}
            />
          ))}
        </div>

        {/* Interactive Swiss Monochrome "Mapa de Noches Memorables" */}
        <div className="mt-20 lg:mt-28 pt-14 border-t border-[var(--page-border-strong)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10">
            <div className="min-w-0">
              <h3
                className="m-0 font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-[-0.025em] leading-[1.06] text-[var(--page-ink)] min-w-0 break-words"
                style={{ overflowWrap: 'break-word' }}
              >
                {UI_COPY.achievements.tourLedgerHeading[lang]}
              </h3>
              <p className="m-0 mt-2.5 text-sm sm:text-base text-[var(--page-ink-secondary)] max-w-xl">
                {lang === 'es'
                  ? 'Selecciona una parada o explora los puntos del mapa para recorrer la ruta desde Palma de Mallorca hasta los grandes estadios de España y América.'
                  : 'Select a stop or tap any coordinate pin to trace the route from Palma de Mallorca to iconic stadiums across Spain and the Americas.'}
              </p>
            </div>

            {/* Pure Monochrome Architectural Underline Region Tabs */}
            <div
              role="tablist"
              aria-label={
                lang === 'es'
                  ? 'Filtrar conciertos por región'
                  : 'Filter concert milestones by region'
              }
              className="flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-2 border-b border-[var(--page-border)]"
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
                    className={`relative min-h-[44px] py-2.5 text-sm font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--page-ink)] ${
                      isActive
                        ? 'text-[var(--page-ink)]'
                        : 'text-[var(--page-ink-muted)] hover:text-[var(--page-ink)]'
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
                        className="absolute left-0 right-0 -bottom-px h-[2px] bg-[var(--page-ink)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2-Column Monochrome Atlas Layout (Sticky Map + Live Concert Photo | Interactive Stop Ledger) */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] gap-10 lg:gap-14 items-start">
            <div className="lg:sticky lg:top-28 flex flex-col gap-6 min-w-0">
              {/* Crisp Black & White Coordinate Route Atlas */}
              <div className="relative overflow-hidden border-y border-[var(--page-border-strong)] py-4 bg-[var(--page-surface)]">
                <div className="flex items-center justify-between gap-3 px-3 pb-3 text-xs text-[var(--page-ink-secondary)]">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--page-ink)]">
                    <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{activeGeo.shortLabel[lang]}</span>
                  </span>
                  <span className="tabular-nums text-[var(--page-ink-muted)]">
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
                  {[62, 124, 186, 248].map((yLine) => (
                    <line
                      key={`lat-${yLine}`}
                      x1="0"
                      y1={yLine}
                      x2="640"
                      y2={yLine}
                      stroke="rgba(5,5,5,0.08)"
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
                      stroke="rgba(5,5,5,0.08)"
                      strokeWidth="1"
                    />
                  ))}

                  {/* Pure monochrome land silhouettes */}
                  <g fill="rgba(5,5,5,0.08)" stroke="rgba(5,5,5,0.24)" strokeWidth="1">
                    <path d="M 48 44 L 154 32 L 244 48 L 228 92 L 198 122 L 172 134 L 166 158 L 194 176 L 178 186 L 146 168 L 128 134 L 84 96 Z" />
                    <path d="M 196 186 L 246 182 L 296 206 L 284 248 L 254 286 L 226 296 L 214 260 L 204 222 Z" />
                    <path d="M 426 62 L 474 44 L 548 52 L 564 88 L 520 104 L 484 102 L 466 122 L 434 124 L 424 100 L 444 88 Z" />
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
                        stroke={isSelected ? '#050505' : 'rgba(5,5,5,0.25)'}
                        strokeWidth={isSelected ? 2 : 1}
                        strokeDasharray={isSelected ? undefined : '4 5'}
                      />
                    );
                  })}

                  {/* Origin marker: Palma de Mallorca */}
                  <circle cx={PALMA_HUB.x} cy={PALMA_HUB.y} r="3.5" fill="#050505" />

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
                            fill="rgba(5,5,5,0.1)"
                            stroke="#050505"
                            strokeWidth="1.25"
                          />
                        )}
                        <circle
                          cx={geo.x}
                          cy={geo.y}
                          r={isSelected ? 5.5 : 4}
                          fill={isSelected ? '#050505' : '#ffffff'}
                          stroke="#050505"
                          strokeWidth="1.75"
                        />
                        {isSelected && (
                          <text
                            x={geo.x > 400 ? geo.x - 12 : geo.x + 12}
                            y={geo.y - 10}
                            textAnchor={geo.x > 400 ? 'end' : 'start'}
                            fill="#050505"
                            fontSize="11"
                            fontWeight="700"
                          >
                            {geo.shortLabel[lang]}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Borderless Cross-Fading Real Concert Photo */}
              <figure className="m-0">
                <div className="relative aspect-[16/10] w-full overflow-hidden border border-[var(--page-border)] bg-[var(--bg-obsidian)]">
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
                        'linear-gradient(to top, rgba(5,5,5,0.92) 0%, rgba(5,5,5,0.48) 55%, transparent 100%)',
                    }}
                  />

                  <figcaption className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <p className="m-0 font-display font-bold text-base sm:text-lg text-[var(--ink-primary)] truncate">
                        {localizeVenue(activeMilestone.venue, lang)}
                      </p>
                      <p className="m-0 text-xs text-[var(--ink-secondary)] truncate">
                        {localizeTourLocation(activeMilestone, lang)}
                      </p>
                    </div>
                    <span className="text-xs tabular-nums text-[var(--ink-primary)] shrink-0">
                      {activeMilestone.dateLabel[lang]}
                    </span>
                  </figcaption>
                </div>
              </figure>
            </div>

            {/* Right Column: Interactive Pure Monochrome Hairline Stop Index */}
            <div className="border-t border-[var(--page-border-strong)] min-w-0">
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
                      className={`w-full text-left py-5 sm:py-6 px-3 sm:px-4 border-b border-[var(--page-border)] transition-colors duration-200 cursor-pointer flex flex-col gap-2 ${
                        isSelected
                          ? 'bg-[var(--page-ink)] text-[var(--page-bg)]'
                          : 'bg-transparent text-[var(--page-ink)] hover:bg-[var(--page-surface)]'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span
                          className={`tabular-nums text-xs font-semibold ${
                            isSelected ? 'opacity-80' : 'text-[var(--page-ink-muted)]'
                          }`}
                        >
                          {milestone.dateLabel[lang]}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs ${
                            isSelected ? 'opacity-85' : 'text-[var(--page-ink-secondary)]'
                          }`}
                        >
                          <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{localizeTourLocation(milestone, lang)}</span>
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="m-0 font-display font-bold text-lg sm:text-xl leading-snug break-words">
                          {localizeVenue(milestone.venue, lang)}
                        </p>
                        <p
                          className={`m-0 mt-0.5 font-serif-editorial italic text-base leading-snug ${
                            isSelected ? 'opacity-85' : 'text-[var(--page-ink-secondary)]'
                          }`}
                        >
                          {localizeTourName(milestone.tourName, lang)}
                        </p>
                      </div>

                      <p
                        className={`m-0 text-sm leading-relaxed ${
                          isSelected ? 'opacity-85' : 'text-[var(--page-ink-secondary)]'
                        }`}
                      >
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
