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
      className="py-12 sm:py-16 lg:py-20 border-b border-white/20 overflow-x-clip"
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
  const stageRef = useRef<HTMLDivElement>(null);
  const ledgerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });

  const { scrollYProgress: ledgerProgress } = useScroll({
    target: ledgerRef,
    offset: ['start start', 'end end'],
  });

  // Smooth cross-fade between two full-color concert videos as the user scrolls through the milestones
  const stageVideoOpacity = useTransform(ledgerProgress, [0.42, 0.58], [1, 0]);
  const crowdVideoOpacity = useTransform(ledgerProgress, [0.42, 0.58], [0, 1]);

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

  return (
    <section
      id="hazanas"
      data-theme="light"
      data-nav-theme="light"
      className="relative bg-transparent text-[var(--page-ink)] py-20 lg:py-28"
    >
      <div className="site-container relative z-10">
        {/* Opening Monumental Stage Frame — Real A NEW ★ STAR Live Stadium Photo */}
        <figure ref={stageRef} className="m-0">
          <motion.div
            style={{ clipPath: stageClipPath }}
            className="group relative w-full overflow-hidden min-h-[460px] sm:min-h-[560px] lg:min-h-[650px] border border-[var(--page-border)] bg-[var(--bg-obsidian)] will-change-transform"
          >
            <motion.div
              style={{ scale: stageScale, y: stageY }}
              className="absolute -inset-y-8 inset-x-0 will-change-transform"
            >
              <ScrollAwareLoopVideo
                src="/videos/achievements-stage-loop.mp4"
                poster="/videos/achievements-stage-poster.jpg"
                ariaLabel={
                  lang === 'es'
                    ? 'Video en directo del A New Star World Tour de Rels B'
                    : 'Live video from Rels B A New Star World Tour'
                }
                className={`w-full h-full object-cover object-center ${
                  prefersReducedMotion
                    ? ''
                    : 'transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]'
                }`}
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

        {/* Full-Bleed Dual-Video Cinema Backdrop Behind Scrolling Achievements Ledger */}
      </div>

      <div
        id="hazanas-cinema"
        ref={ledgerRef}
        data-nav-theme="dark"
        className="relative mt-16 lg:mt-24 bg-[#050505] text-[#ffffff]"
      >
        {/* Pinned Full-Color Dual Concert Video Layer */}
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

          {/* Clean dark cinema scrim guaranteeing >10:1 AAA contrast on white kinetic figures */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(5,5,5,0.82) 0%, rgba(5,5,5,0.6) 18%, rgba(5,5,5,0.62) 82%, rgba(5,5,5,0.86) 100%)',
            }}
          />
        </div>

        {/* Scrolling Achievements Ledger Overlaid Cleanly Above the Pinned Videos */}
        <div className="relative z-10 -mt-[100svh] pt-16 pb-24 site-container">
          <div className="border-t border-white/20">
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
        </div>
      </div>
    </section>
  );
}
