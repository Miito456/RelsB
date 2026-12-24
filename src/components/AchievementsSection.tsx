import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { MapPin } from 'lucide-react';
import { ScrollAwareLoopVideo } from './ScrollAwareLoopVideo';
import {
  ACHIEVEMENTS,
  UI_COPY,
  type AchievementItem,
  type Lang,
} from '../data/artistData';

function formatGroupedNumber(value: number, lang: Lang): string {
  return Math.round(value).toLocaleString(lang === 'es' ? 'es-ES' : 'en-US');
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
  isLast,
  lang,
  prefersReduced,
}: {
  item: AchievementItem;
  index: number;
  isLast: boolean;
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
      className={`py-12 sm:py-16 lg:py-20 ${isLast ? '' : 'border-b border-white/12'} overflow-x-clip`}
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
          } m-0 tabular-nums leading-[0.9] text-[#ffffff] will-change-transform select-none flex flex-wrap items-baseline gap-x-4 gap-y-1 ${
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
              className="font-serif-editorial italic font-normal tracking-[-0.015em] text-[#d4d4d4]"
              style={{ fontSize: 'clamp(1.35rem, 3.2vw, 2.75rem)' }}
            >
              {specimen.unitSuffix[lang]}
            </span>
          )}
        </motion.div>

        {specimen.secondaryCounter && (
          <p className="m-0 tabular-nums text-sm sm:text-base font-semibold text-[#d4d4d4] tracking-[-0.01em]">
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
            } tracking-[-0.02em] leading-[1.12] text-[#ffffff] min-w-0 break-words`}
            style={{
              fontSize: index % 3 === 1 ? 'clamp(1.65rem, 2.8vw, 2.35rem)' : 'clamp(1.3rem, 2.2vw, 1.75rem)',
              overflowWrap: 'break-word',
            }}
          >
            {item.title[lang]}
          </h3>

          <div className="mt-2.5 flex flex-wrap items-baseline gap-x-5 gap-y-1 text-sm text-[#a8a8a8]">
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[#ffffff]" aria-hidden="true" />
              <span>{item.location[lang]}</span>
            </span>
            <span className="tabular-nums font-semibold text-[#ffffff]">
              {item.year}
            </span>
          </div>
        </div>

        <p className="m-0 text-sm sm:text-base text-[#d4d4d4] leading-relaxed min-w-0 max-w-2xl">
          {item.detail[lang]}
        </p>
      </motion.div>
    </article>
  );
}

export function AchievementsSection({ lang }: { lang: Lang }) {
  const prefersReducedMotion = false;
  const ledgerRef = useRef<HTMLElement>(null);

  const { scrollYProgress: ledgerProgress } = useScroll({
    target: ledgerRef,
    offset: ['start start', 'end end'],
  });

  // Smooth cross-fade between two full-color concert videos as the user scrolls through the milestones
  const stageVideoOpacity = useTransform(ledgerProgress, [0.42, 0.58], [1, 0]);
  const crowdVideoOpacity = useTransform(ledgerProgress, [0.42, 0.58], [0, 1]);

  // Kinetic Neue Montreal variable weight & horizontal drift for the unified section heading
  const headingX = useTransform(
    ledgerProgress,
    [0, 0.22],
    prefersReducedMotion ? [0, 0] : [-18, 20]
  );

  const headingWeight = useTransform(
    ledgerProgress,
    [0, 0.16],
    prefersReducedMotion ? [800, 800] : [400, 800]
  );
  const headingVariation = useTransform(
    headingWeight,
    (w) => `'wght' ${Math.round(w)}`
  );

  return (
    <section
      id="hazanas"
      ref={ledgerRef}
      data-theme="dark"
      data-nav-theme="dark"
      className="relative bg-[#050505] text-[#ffffff]"
    >
      {/* Pinned Full-Bleed Dual Concert Video Backdrop */}
      <div
        aria-hidden="true"
        className="sticky top-0 h-[100svh] w-full overflow-hidden pointer-events-none"
      >
        <motion.div
          style={{ opacity: stageVideoOpacity }}
          className="absolute inset-0 will-change-[opacity]"
        >
          <ScrollAwareLoopVideo
            src="/videos/achievements-stage-loop.mp4"
            poster="/videos/achievements-stage-poster.jpg"
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        <motion.div
          style={{ opacity: crowdVideoOpacity }}
          className="absolute inset-0 will-change-[opacity]"
        >
          <ScrollAwareLoopVideo
            src="/videos/achievements-crowd-loop.mp4"
            poster="/videos/achievements-crowd-poster.jpg"
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        {/* Seamless dark cinema vignette melting invisibly into Discografía above and Colaboraciones below */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #050505 0%, rgba(5,5,5,0.58) 16%, rgba(5,5,5,0.6) 84%, #050505 100%)',
          }}
        />
      </div>

      {/* Unified Scrolling Foreground: Monumental Heading + 6 Kinetic Achievement Counters */}
      <div className="relative z-10 -mt-[100svh] pt-28 sm:pt-36 lg:pt-40 pb-24 site-container overflow-x-clip">
        <div className="max-w-4xl min-w-0">
          <motion.h2
            style={{
              x: headingX,
              fontVariationSettings: headingVariation,
              fontSize: 'clamp(2.35rem, 5.4vw, 4.75rem)',
              overflowWrap: 'break-word',
            }}
            className="m-0 font-display tracking-[-0.032em] leading-[0.98] text-[#ffffff] min-w-0 break-words will-change-transform"
          >
            {UI_COPY.achievements.heading[lang]}
          </motion.h2>
        </div>

        <div className="mt-14 sm:mt-20">
          {ACHIEVEMENTS.map((item, idx) => (
            <KineticAchievementRow
              key={item.id}
              item={item}
              index={idx}
              isLast={idx === ACHIEVEMENTS.length - 1}
              lang={lang}
              prefersReduced={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
