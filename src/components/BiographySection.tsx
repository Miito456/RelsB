import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  Music2,
  Play,
  Quote,
  Volume2,
} from 'lucide-react';
import {
  ARTIST_QUOTES,
  SONIC_PILLARS,
  UI_COPY,
  type Lang,
} from '../data/artistData';
import type { SonicMood } from '../utils/ambientAudio';

export interface BiographySectionProps {
  lang: Lang;
  activeMood: SonicMood;
  isSoundPlaying: boolean;
  onSelectMood: (mood: SonicMood) => void;
}

interface OriginFact {
  id: string;
  label: { es: string; en: string };
  value: { es: string; en: string };
  detail?: { es: string; en: string };
}

const ORIGIN_FACTS: OriginFact[] = [
  {
    id: 'birth',
    label: { es: 'Nacimiento', en: 'Born' },
    value: { es: '18 oct 1993', en: 'Oct 18, 1993' },
    detail: { es: 'Palma de Mallorca', en: 'Palma de Mallorca' },
  },
  {
    id: 'reach',
    label: { es: 'Alcance', en: 'Global reach' },
    value: { es: '+14.500M', en: '14.5B+' },
    detail: { es: 'streams en Spotify', en: 'Spotify streams' },
  },
  {
    id: 'export',
    label: { es: 'Exportación', en: 'International share' },
    value: { es: '>80%', en: '>80%' },
    detail: { es: 'audiencia internacional', en: 'international audience' },
  },
  {
    id: 'structure',
    label: { es: 'Estructura', en: 'Structure' },
    value: { es: 'Flakk Team', en: 'Flakk Team' },
    detail: { es: 'y Dale Play Records', en: 'and Dale Play Records' },
  },
];

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function BiographySection({
  lang,
  activeMood,
  isSoundPlaying,
  onSelectMood,
}: BiographySectionProps) {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [selectedPillarId, setSelectedPillarId] = useState(SONIC_PILLARS[0].id);

  const shouldReduceMotion = useReducedMotion();
  const collageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: collageRef,
    offset: ['start end', 'end start'],
  });

  const primaryY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? ['0%', '0%'] : ['-6%', '6%']
  );

  const secondaryY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [26, -32]
  );

  const activeQuote = ARTIST_QUOTES[quoteIndex] ?? ARTIST_QUOTES[0];
  const activePillar =
    SONIC_PILLARS.find((pillar) => pillar.id === selectedPillarId) ??
    SONIC_PILLARS[0];

  const isPillarMoodPlaying =
    isSoundPlaying && activeMood === activePillar.mood;

  const handlePrevQuote = () => {
    setQuoteIndex(
      (prev) => (prev - 1 + ARTIST_QUOTES.length) % ARTIST_QUOTES.length
    );
  };

  const handleNextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % ARTIST_QUOTES.length);
  };

  return (
    <section
      id="origenes"
      className="py-24 lg:py-32"
      style={{
        backgroundColor: 'var(--bg-limestone)',
        color: 'var(--ink-dark)',
      }}
    >
      <div className="site-container">
        {/* Main Asymmetric Editorial Split */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-12 lg:gap-16 items-start">
          {/* Left Column: Narrative + Verified Quotes Switcher */}
          <div className="min-w-0 flex flex-col gap-8">
            <motion.h2
              initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, ease: EASE_EXPO }}
              className="font-display font-extrabold tracking-[-0.03em] leading-[1.02] min-w-0 break-words"
              style={{
                fontSize: 'clamp(2.2rem, 4.3vw, 3.8rem)',
                color: 'var(--ink-dark)',
              }}
            >
              {UI_COPY.biography.heading[lang]}
            </motion.h2>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: 0.08, ease: EASE_EXPO }}
              className="flex flex-col gap-5 max-w-2xl"
            >
              <p
                className="text-lg sm:text-xl leading-relaxed font-medium"
                style={{ color: 'var(--ink-dark)' }}
              >
                {UI_COPY.biography.lead[lang]}
              </p>
              <p
                className="text-base sm:text-[1.0625rem] leading-relaxed"
                style={{ color: 'var(--ink-dark-secondary)' }}
              >
                {UI_COPY.biography.body[lang]}
              </p>
            </motion.div>

            {/* Verified Quotes Switcher */}
            <div
              className="pt-8 mt-2 border-t"
              style={{ borderColor: 'var(--border-dark-subtle)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-2">
                  <Quote
                    className="w-4 h-4 shrink-0"
                    style={{
                      color:
                        'color-mix(in srgb, var(--era-accent) 62%, var(--ink-dark))',
                    }}
                    aria-hidden="true"
                  />
                  <span
                    className="text-sm font-medium"
                    style={{ color: 'var(--ink-dark-secondary)' }}
                  >
                    {lang === 'es'
                      ? 'En sus propias palabras'
                      : 'In his own words'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <div
                    role="tablist"
                    aria-label={
                      lang === 'es'
                        ? 'Seleccionar cita verificada'
                        : 'Select verified quote'
                    }
                    className="flex items-center gap-1.5 mr-1"
                  >
                    {ARTIST_QUOTES.map((quote, idx) => {
                      const isCurrent = idx === quoteIndex;
                      return (
                        <button
                          key={quote.id}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={
                            lang === 'es'
                              ? `Cita ${idx + 1} de ${ARTIST_QUOTES.length}`
                              : `Quote ${idx + 1} of ${ARTIST_QUOTES.length}`
                          }
                          onClick={() => setQuoteIndex(idx)}
                          className="px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums border cursor-pointer transition-colors"
                          style={{
                            backgroundColor: isCurrent
                              ? 'var(--ink-dark)'
                              : 'transparent',
                            borderColor: isCurrent
                              ? 'var(--ink-dark)'
                              : 'var(--border-dark-subtle)',
                            color: isCurrent
                              ? 'var(--ink-primary)'
                              : 'var(--ink-dark-secondary)',
                          }}
                        >
                          0{idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handlePrevQuote}
                    aria-label={
                      lang === 'es' ? 'Cita anterior' : 'Previous quote'
                    }
                    className="w-9 h-9 rounded-full inline-flex items-center justify-center border cursor-pointer interactive-lift"
                    style={{
                      borderColor: 'var(--border-dark-subtle)',
                      color: 'var(--ink-dark)',
                      backgroundColor: 'transparent',
                    }}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNextQuote}
                    aria-label={lang === 'es' ? 'Siguiente cita' : 'Next quote'}
                    className="w-9 h-9 rounded-full inline-flex items-center justify-center border cursor-pointer interactive-lift"
                    style={{
                      borderColor: 'var(--border-dark-subtle)',
                      color: 'var(--ink-dark)',
                      backgroundColor: 'transparent',
                    }}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="min-h-[155px] sm:min-h-[140px]">
                <AnimatePresence mode="wait">
                  <motion.figure
                    key={activeQuote.id}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                    transition={{ duration: 0.35, ease: EASE_EXPO }}
                    className="m-0 flex flex-col gap-4"
                  >
                    <blockquote
                      className="font-serif-editorial text-2xl sm:text-3xl lg:text-[2.1rem] leading-[1.22] m-0"
                      style={{ color: 'var(--ink-dark)' }}
                    >
                      {activeQuote.text[lang]}
                    </blockquote>
                    <figcaption
                      className="text-sm leading-snug"
                      style={{ color: 'var(--ink-dark-muted)' }}
                    >
                      {activeQuote.source[lang]}
                    </figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Right Column: Layered Multi-Speed Parallax Official Photography Collage + Origin Ledger */}
          <div className="min-w-0 flex flex-col gap-8">
            <figure className="m-0 flex flex-col gap-4">
              <div
                ref={collageRef}
                className="relative pb-8 sm:pb-10"
              >
                {/* Primary Sunlit Mallorca Official Portrait */}
                <div
                  className="relative overflow-hidden aspect-[4/5] w-full border"
                  style={{
                    borderRadius: 'var(--radius-lg)',
                    borderColor: 'var(--border-dark-subtle)',
                    backgroundColor: 'var(--bg-limestone-soft)',
                    boxShadow: 'var(--shadow-paper)',
                  }}
                >
                  <motion.div
                    style={{ y: primaryY }}
                    className="w-full h-full will-change-transform"
                  >
                    <img
                      src="/images/albums/fill-de-la-mar.jpg"
                      alt={
                        lang === 'es'
                          ? 'Retrato oficial de Rels B bajo el sol de Mallorca para fill de la mar'
                          : 'Official sunlit Mallorca portrait of Rels B for fill de la mar'
                      }
                      className="w-full h-full object-cover object-center scale-110"
                    />
                  </motion.div>
                </div>

                {/* Floating Counter-Parallax Archival Polaroid Contact Sheet Inset */}
                <motion.div
                  style={{ y: secondaryY }}
                  className="absolute bottom-0 left-3 sm:-left-6 z-10 w-[44%] sm:w-[45%] max-w-[224px] will-change-transform"
                >
                  <motion.div
                    initial={false}
                    animate={{ rotate: shouldReduceMotion ? 0 : -2 }}
                    whileHover={
                      shouldReduceMotion ? undefined : { rotate: 0, y: -4 }
                    }
                    transition={{ duration: 0.45, ease: EASE_EXPO }}
                    className="p-2 pb-3 sm:p-2.5 sm:pb-3.5 border"
                    style={{
                      backgroundColor: 'var(--bg-limestone)',
                      borderColor: 'var(--border-dark-strong)',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: 'var(--shadow-paper)',
                    }}
                  >
                    <div
                      className="overflow-hidden aspect-square w-full"
                      style={{
                        borderRadius: 'var(--radius-sm)',
                        backgroundColor: 'var(--bg-obsidian)',
                      }}
                    >
                      <img
                        src="/images/albums/nostalgia-ep.jpg"
                        alt={
                          lang === 'es'
                            ? 'Hoja de contactos oficial de nostalgia EP con momentos de estudio y directo de Rels B'
                            : 'Official nostalgia EP contact sheet showing Rels B studio and live moments'
                        }
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <div className="mt-2.5 px-0.5 flex items-baseline justify-between gap-2">
                      <span
                        className="font-serif-editorial text-sm sm:text-base leading-none"
                        style={{ color: 'var(--ink-dark)' }}
                      >
                        nostalgia EP
                      </span>
                      <span
                        className="text-xs tabular-nums"
                        style={{ color: 'var(--ink-dark-muted)' }}
                      >
                        2024
                      </span>
                    </div>
                  </motion.div>
                </motion.div>
              </div>

              <figcaption
                className="flex items-center justify-between gap-4 text-sm px-1"
                style={{ color: 'var(--ink-dark-muted)' }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Son Gotleu, Palma de Mallorca</span>
                </span>
                <span className="tabular-nums font-medium">1993 — 2026</span>
              </figcaption>
            </figure>

            {/* Refined 2-Column Typographic Origin Ledger */}
            <dl
              className="grid grid-cols-1 sm:grid-cols-2 m-0 border-t"
              style={{ borderColor: 'var(--border-dark-subtle)' }}
            >
              {ORIGIN_FACTS.map((fact, idx) => {
                const isLeftColumn = idx % 2 === 0;
                return (
                  <div
                    key={fact.id}
                    className={`py-4 sm:py-5 border-b flex flex-col gap-1 ${
                      isLeftColumn ? 'sm:pr-6 sm:border-r' : 'sm:pl-6'
                    }`}
                    style={{ borderColor: 'var(--border-dark-subtle)' }}
                  >
                    <dt
                      className="text-sm font-medium"
                      style={{ color: 'var(--ink-dark-muted)' }}
                    >
                      {fact.label[lang]}
                    </dt>
                    <dd
                      className="m-0 font-display font-bold text-xl sm:text-2xl tracking-[-0.02em] tabular-nums"
                      style={{ color: 'var(--ink-dark)' }}
                    >
                      {fact.value[lang]}
                    </dd>
                    {fact.detail && (
                      <dd
                        className="m-0 text-sm"
                        style={{ color: 'var(--ink-dark-secondary)' }}
                      >
                        {fact.detail[lang]}
                      </dd>
                    )}
                  </div>
                );
              })}
            </dl>
          </div>
        </div>

        {/* ADN Sonoro Interactive Module */}
        <div
          className="mt-16 lg:mt-24 p-6 sm:p-8 lg:p-10 border"
          style={{
            backgroundColor: 'var(--bg-limestone-soft)',
            borderColor: 'var(--border-dark-subtle)',
            borderRadius: 'var(--radius-lg)',
          }}
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="min-w-0 max-w-2xl">
              <h3
                className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl tracking-[-0.025em] leading-tight min-w-0 break-words"
                style={{ color: 'var(--ink-dark)' }}
              >
                {UI_COPY.biography.dnaHeading[lang]}
              </h3>
              <p
                className="text-sm sm:text-base mt-2 leading-relaxed"
                style={{ color: 'var(--ink-dark-secondary)' }}
              >
                {UI_COPY.biography.dnaSub[lang]}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onSelectMood(activePillar.mood)}
              aria-pressed={isPillarMoodPlaying}
              className="inline-flex items-center justify-center gap-2.5 self-start lg:self-auto rounded-full px-5 py-3 text-sm font-semibold border cursor-pointer interactive-lift era-morph shrink-0"
              style={{
                backgroundColor: isPillarMoodPlaying
                  ? 'var(--era-accent)'
                  : 'var(--ink-dark)',
                borderColor: isPillarMoodPlaying
                  ? 'var(--era-accent)'
                  : 'var(--ink-dark)',
                color: isPillarMoodPlaying
                  ? 'var(--era-ink-on-accent)'
                  : 'var(--ink-primary)',
              }}
            >
              {isPillarMoodPlaying ? (
                <Volume2 className="w-4 h-4 shrink-0" />
              ) : (
                <Play className="w-4 h-4 shrink-0" />
              )}
              <span>
                {isPillarMoodPlaying
                  ? lang === 'es'
                    ? 'Atmósfera activa'
                    : 'Mood playing'
                  : lang === 'es'
                    ? 'Escuchar esta vibra'
                    : 'Play this mood'}
              </span>
            </button>
          </div>

          {/* 4 Pillars Selector Row */}
          <div
            role="tablist"
            aria-label={UI_COPY.biography.dnaHeading[lang]}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-8 pb-7 border-b"
            style={{ borderColor: 'var(--border-dark-subtle)' }}
          >
            {SONIC_PILLARS.map((pillar, index) => {
              const isSelected = pillar.id === activePillar.id;
              const isThisPlaying = isSoundPlaying && activeMood === pillar.mood;

              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedPillarId(pillar.id)}
                  className="text-left px-4 py-3.5 rounded-[var(--radius-md)] border cursor-pointer transition-colors flex flex-col justify-between gap-2 min-w-0"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--ink-dark)'
                      : 'transparent',
                    borderColor: isSelected
                      ? 'var(--ink-dark)'
                      : 'var(--border-dark-subtle)',
                    color: isSelected
                      ? 'var(--ink-primary)'
                      : 'var(--ink-dark)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-xs font-semibold tabular-nums"
                      style={{
                        color: isSelected
                          ? 'var(--era-accent)'
                          : 'var(--ink-dark-muted)',
                      }}
                    >
                      0{index + 1}
                    </span>
                    {isThisPlaying && (
                      <Volume2
                        className="w-3.5 h-3.5 shrink-0"
                        style={{
                          color: isSelected
                            ? 'var(--era-accent)'
                            : 'color-mix(in srgb, var(--era-accent) 68%, var(--ink-dark))',
                        }}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <span className="font-display font-bold text-sm sm:text-[0.95rem] leading-snug">
                    {pillar.name[lang]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Selected Pillar Editorial Detail */}
          <div className="pt-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar.id}
                role="tabpanel"
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE_EXPO }}
                className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] gap-8 lg:gap-12 items-start"
              >
                {/* Pillar Description + ScaleX Intensity Bar */}
                <div className="min-w-0 flex flex-col gap-5">
                  <h4
                    className="font-serif-editorial text-3xl sm:text-4xl leading-[1.15] m-0"
                    style={{ color: 'var(--ink-dark)' }}
                  >
                    {activePillar.name[lang]}
                  </h4>

                  <p
                    className="text-base sm:text-[1.05rem] leading-relaxed m-0 max-w-xl"
                    style={{ color: 'var(--ink-dark-secondary)' }}
                  >
                    {activePillar.description[lang]}
                  </p>

                  <div className="pt-2 max-w-md flex flex-col gap-2.5">
                    <div className="flex items-baseline justify-between gap-4 text-sm">
                      <span
                        className="font-medium"
                        style={{ color: 'var(--ink-dark-secondary)' }}
                      >
                        {lang === 'es'
                          ? 'Peso en su identidad sonora'
                          : 'Weight in his sonic identity'}
                      </span>
                      <span
                        className="font-display font-bold tabular-nums"
                        style={{ color: 'var(--ink-dark)' }}
                      >
                        {activePillar.intensity}%
                      </span>
                    </div>

                    <div
                      className="h-2 w-full rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--border-dark-subtle)' }}
                      aria-hidden="true"
                    >
                      <motion.div
                        key={`scale-${activePillar.id}`}
                        initial={{
                          scaleX: shouldReduceMotion
                            ? activePillar.intensity / 100
                            : 0,
                        }}
                        animate={{ scaleX: activePillar.intensity / 100 }}
                        transition={{ duration: 0.65, ease: EASE_EXPO }}
                        className="h-full w-full origin-left rounded-full will-change-transform era-morph"
                        style={{
                          backgroundColor: isPillarMoodPlaying
                            ? 'color-mix(in srgb, var(--era-accent) 72%, var(--ink-dark))'
                            : 'var(--ink-dark)',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Signature Tracks Ledger */}
                <div className="min-w-0 flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <Music2
                      className="w-4 h-4 shrink-0"
                      style={{
                        color:
                          'color-mix(in srgb, var(--era-accent) 62%, var(--ink-dark))',
                      }}
                      aria-hidden="true"
                    />
                    <span
                      className="text-sm font-semibold"
                      style={{ color: 'var(--ink-dark)' }}
                    >
                      {lang === 'es'
                        ? 'Canciones representativas'
                        : 'Signature tracks'}
                    </span>
                  </div>

                  <ul
                    className="list-none p-0 m-0 border-t"
                    style={{ borderColor: 'var(--border-dark-subtle)' }}
                  >
                    {activePillar.signatureTracks.map((track, trackIdx) => (
                      <li
                        key={track}
                        className="py-3 border-b flex items-center justify-between gap-4"
                        style={{ borderColor: 'var(--border-dark-subtle)' }}
                      >
                        <span
                          className="font-medium text-sm sm:text-base"
                          style={{ color: 'var(--ink-dark)' }}
                        >
                          {track}
                        </span>
                        <span
                          className="text-xs font-semibold tabular-nums shrink-0"
                          style={{ color: 'var(--ink-dark-muted)' }}
                        >
                          0{trackIdx + 1}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
