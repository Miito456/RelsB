import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ARTIST_QUOTES, UI_COPY, type Lang } from '../data/artistData';

interface CoordinateItem {
  id: string;
  label: { es: string; en: string };
  value: { es: string; en: string };
}

const BIO_COORDINATES: CoordinateItem[] = [
  {
    id: 'birth',
    label: { es: 'Nacimiento', en: 'Born' },
    value: {
      es: '18 oct 1993, Palma de Mallorca',
      en: 'Oct 18, 1993, Palma de Mallorca',
    },
  },
  {
    id: 'origin',
    label: { es: 'Origen', en: 'Origin' },
    value: {
      es: 'Son Gotleu, Rels Beats',
      en: 'Son Gotleu, Rels Beats',
    },
  },
  {
    id: 'structure',
    label: { es: 'Estructura', en: 'Structure' },
    value: {
      es: 'Flakk Team & Dale Play',
      en: 'Flakk Team & Dale Play',
    },
  },
  {
    id: 'reach',
    label: { es: 'Alcance', en: 'Reach' },
    value: {
      es: '+14.500M streams en Spotify',
      en: '14.5B+ Spotify streams',
    },
  },
];

const QUOTE_TAB_LABELS: Record<string, string> = {
  'quote-mama': 'Foro Sol',
  'quote-dreams': 'El País',
  'quote-freedom': 'Forbes',
};

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function BiographySection({ lang }: { lang: Lang }) {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const primarySpreadRef = useRef<HTMLDivElement>(null);
  const diptychRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: primaryProgress } = useScroll({
    target: primarySpreadRef,
    offset: ['start end', 'end start'],
  });

  const { scrollYProgress: diptychProgress } = useScroll({
    target: diptychRef,
    offset: ['start end', 'end start'],
  });

  // Scroll-scrubbed horizontal drift, subtle scale, and opacity on the main editorial heading
  const headingX = useTransform(
    primaryProgress,
    [0.05, 0.85],
    shouldReduceMotion ? [0, 0] : [-26, 20]
  );
  const headingScale = useTransform(
    primaryProgress,
    [0.05, 0.45, 0.9],
    shouldReduceMotion ? [1, 1, 1] : [0.975, 1, 1.015]
  );
  const headingOpacity = useTransform(
    primaryProgress,
    [0, 0.22, 0.82, 1],
    shouldReduceMotion ? [1, 1, 1, 1] : [0.42, 1, 1, 0.82]
  );

  // Scroll-scrubbed darkroom curtain clipPath + vertical parallax on the primary monochrome portrait
  const primaryClipPath = useTransform(
    primaryProgress,
    [0.04, 0.36],
    shouldReduceMotion
      ? ['inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']
      : ['inset(12% 0% 12% 0%)', 'inset(0% 0% 0% 0%)']
  );
  const primaryImageY = useTransform(
    primaryProgress,
    [0, 1],
    shouldReduceMotion ? ['0%', '0%'] : ['-7%', '7%']
  );
  const primaryImageScale = useTransform(
    primaryProgress,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [1.16, 1.07]
  );

  // Opposing vertical scroll parallax + subtle scale drift for the full-color museum-print diptych
  const leftFigureY = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [22, -22]
  );
  const leftImageY = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? ['0%', '0%'] : ['-5%', '5%']
  );
  const leftImageScale = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [1.13, 1.05]
  );

  const rightFigureY = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [-30, 30]
  );
  const rightImageY = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? ['0%', '0%'] : ['6%', '-6%']
  );
  const rightImageScale = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [1.06, 1.14]
  );

  const activeQuote = ARTIST_QUOTES[quoteIndex] ?? ARTIST_QUOTES[0];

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
      id="biografia"
      className="relative py-24 sm:py-32 lg:py-40 border-t"
      style={{
        backgroundColor: 'var(--bg-obsidian)',
        color: 'var(--ink-primary)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="site-container">
        {/* Chapter I Opening Spread: Architectural Prose + Tall Monochrome Portrait */}
        <div
          ref={primarySpreadRef}
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-12 lg:gap-16 xl:gap-20 items-start"
        >
          {/* Left Column: Monumental Display Title + Pure Editorial Prose */}
          <div className="min-w-0 flex flex-col">
            <div className="overflow-hidden py-1">
              <motion.h2
                style={{
                  x: headingX,
                  scale: headingScale,
                  opacity: headingOpacity,
                  fontSize: 'clamp(2.35rem, 4.6vw, 4.1rem)',
                  color: 'var(--ink-primary)',
                  overflowWrap: 'break-word',
                  transformOrigin: 'left center',
                }}
                className="font-display font-extrabold tracking-[-0.032em] leading-[1.01] m-0 min-w-0 break-words will-change-transform"
              >
                {UI_COPY.biography.heading[lang]}
              </motion.h2>
            </div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.75, delay: 0.08, ease: EASE_EXPO }}
              className="mt-10 lg:mt-14 pt-8 lg:pt-10 border-t flex flex-col gap-6 max-w-[39rem]"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <p
                className="m-0 text-xl sm:text-[1.35rem] leading-[1.48] font-medium"
                style={{ color: 'var(--ink-primary)' }}
              >
                {UI_COPY.biography.lead[lang]}
              </p>

              <p
                className="m-0 text-base sm:text-[1.0625rem] leading-[1.72]"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {UI_COPY.biography.body[lang]}
              </p>

              <p
                className="m-0 text-base sm:text-[1.0625rem] leading-[1.72]"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {UI_COPY.biography.secondBody[lang]}
              </p>
            </motion.div>
          </div>

          {/* Right Column: Primary Editorial Centerpiece (Monochrome Portrait with Scrubbed Curtain Reveal) */}
          <figure className="m-0 min-w-0 w-full">
            <motion.div
              style={{
                clipPath: primaryClipPath,
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
              className="overflow-hidden aspect-[3/4] w-full rounded-[4px] border will-change-transform"
            >
              <motion.div
                style={{ y: primaryImageY, scale: primaryImageScale }}
                className="w-full h-full will-change-transform"
              >
                <img
                  src="/images/user/rels-editorial-bw.jpg"
                  alt={
                    lang === 'es'
                      ? 'Retrato editorial en blanco y negro de Daniel Heredia Vidal (Rels B) con chaqueta oscura'
                      : 'Monochrome editorial portrait of Daniel Heredia Vidal (Rels B) in a dark jacket'
                  }
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_20%]"
                />
              </motion.div>
            </motion.div>

            <figcaption
              className="mt-4 pt-3 border-t flex items-baseline justify-between gap-4 text-sm"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-muted)',
              }}
            >
              <span>Daniel Heredia Vidal</span>
              <span className="tabular-nums">Palma de Mallorca</span>
            </figcaption>
          </figure>
        </div>

        {/* Biographical Hairline Coordinates Ledger (Zero Boxes) */}
        <dl
          className="mt-20 lg:mt-28 m-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {BIO_COORDINATES.map((item, idx) => {
            const dividerClasses = [
              idx < 3 ? 'border-b' : '',
              idx < 2 ? 'sm:border-b' : 'sm:border-b-0',
              idx % 2 === 0 ? 'sm:border-r sm:pr-6' : 'sm:pl-6',
              'lg:border-b-0',
              idx < 3 ? 'lg:border-r lg:pr-6' : 'lg:border-r-0 lg:pr-0',
              idx > 0 ? 'lg:pl-6' : 'lg:pl-0',
            ]
              .filter(Boolean)
              .join(' ');

            return (
              <motion.div
                key={item.id}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.55,
                  delay: shouldReduceMotion ? 0 : idx * 0.05,
                  ease: EASE_EXPO,
                }}
                className={`py-6 lg:py-7 flex flex-col gap-2 min-w-0 ${dividerClasses}`}
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <dt
                  className="text-sm font-normal"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {item.label[lang]}
                </dt>
                <dd
                  className="m-0 font-display font-bold text-lg sm:text-[1.15rem] tracking-[-0.02em] leading-snug tabular-nums"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  {item.value[lang]}
                </dd>
              </motion.div>
            );
          })}
        </dl>

        {/* Horizontal Scroll-Parallax Diptych — Rich Color Museum Prints Against Pitch-Black Obsidian */}
        <div
          ref={diptychRef}
          className="mt-20 lg:mt-32 py-4 md:py-10 grid grid-cols-1 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-8 lg:gap-12 items-end"
        >
          {/* Left Photo: Mallorca Palms & Smiley Palm Tattoo */}
          <motion.figure
            style={{ y: leftFigureY }}
            className="m-0 min-w-0 w-full will-change-transform"
          >
            <div
              className="overflow-hidden aspect-square w-full rounded-[4px] border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <motion.div
                style={{ y: leftImageY, scale: leftImageScale }}
                className="w-full h-full will-change-transform"
              >
                <img
                  src="/images/user/rels-mallorca-smiley.jpg"
                  alt={
                    lang === 'es'
                      ? 'Rels B sonriendo bajo palmeras en Palma de Mallorca mostrando el tatuaje de carita feliz en la palma de la mano'
                      : 'Rels B smiling under palm trees in Palma de Mallorca showing the smiley-face tattoo on his palm'
                  }
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-center"
                />
              </motion.div>
            </div>

            <figcaption
              className="mt-4 pt-3 border-t text-sm"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-muted)',
              }}
            >
              {lang === 'es'
                ? 'Palma de Mallorca — Raíz e identidad'
                : 'Palma de Mallorca — Roots and identity'}
            </figcaption>
          </motion.figure>

          {/* Right Photo: Glacial Horizon Counter-Parallax Portrait */}
          <motion.figure
            style={{ y: rightFigureY }}
            className="m-0 min-w-0 w-full md:pb-10 lg:pb-16 will-change-transform"
          >
            <div
              className="overflow-hidden aspect-[4/5] w-full rounded-[4px] border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <motion.div
                style={{ y: rightImageY, scale: rightImageScale }}
                className="w-full h-full will-change-transform"
              >
                <img
                  src="/images/user/rels-snow-horizon.jpg"
                  alt={
                    lang === 'es'
                      ? 'Retrato de perfil de Rels B frente a un horizonte nevado bajo el cielo despejado'
                      : 'Profile portrait of Rels B against a crisp glacial snow horizon under a clear sky'
                  }
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-[50%_28%]"
                />
              </motion.div>
            </div>

            <figcaption
              className="mt-4 pt-3 border-t text-sm"
              style={{
                borderColor: 'var(--border-subtle)',
                color: 'var(--ink-muted)',
              }}
            >
              {lang === 'es'
                ? 'Del Mediterráneo a cualquier horizonte'
                : 'From the Mediterranean to any horizon'}
            </figcaption>
          </motion.figure>
        </div>

        {/* Giant Verified Quotes Moment (Full-Width Hairline-Delimited Darkroom Monochrome) */}
        <div
          className="mt-20 lg:mt-32 pt-10 lg:pt-14 pb-12 lg:pb-16 border-t border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {/* Editorial Source Tabs + Prev/Next 44x44 Controls */}
          <div
            className="flex flex-wrap items-center justify-between gap-6 pb-8 border-b"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div
              role="tablist"
              aria-label={
                lang === 'es'
                  ? 'Seleccionar cita verificada'
                  : 'Select verified quote'
              }
              className="flex flex-wrap items-center gap-6 sm:gap-8"
            >
              {ARTIST_QUOTES.map((quote, idx) => {
                const isCurrent = idx === quoteIndex;
                const tabLabel =
                  QUOTE_TAB_LABELS[quote.id] ?? quote.source[lang];

                return (
                  <button
                    key={quote.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    onClick={() => setQuoteIndex(idx)}
                    className="min-h-[44px] py-2 text-sm sm:text-base font-medium border-b-2 cursor-pointer transition-colors duration-200 hover:text-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink-primary)]"
                    style={{
                      backgroundColor: 'transparent',
                      borderColor: isCurrent
                        ? 'var(--ink-primary)'
                        : 'transparent',
                      color: isCurrent
                        ? 'var(--ink-primary)'
                        : 'var(--ink-muted)',
                    }}
                  >
                    {tabLabel}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span
                className="text-sm tabular-nums mr-2"
                style={{ color: 'var(--ink-muted)' }}
              >
                {String(quoteIndex + 1).padStart(2, '0')} /{' '}
                {String(ARTIST_QUOTES.length).padStart(2, '0')}
              </span>

              <button
                type="button"
                onClick={handlePrevQuote}
                aria-label={
                  lang === 'es' ? 'Cita anterior' : 'Previous quote'
                }
                className="w-11 h-11 rounded-full inline-flex items-center justify-center border cursor-pointer interactive-lift hover:border-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-primary)',
                  backgroundColor: 'transparent',
                }}
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleNextQuote}
                aria-label={lang === 'es' ? 'Siguiente cita' : 'Next quote'}
                className="w-11 h-11 rounded-full inline-flex items-center justify-center border cursor-pointer interactive-lift hover:border-[var(--ink-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--ink-primary)',
                  backgroundColor: 'transparent',
                }}
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Monumental Serif Quote Stage */}
          <div
            className="pt-10 lg:pt-14 min-h-[210px] sm:min-h-[240px] lg:min-h-[270px]"
            aria-live="polite"
          >
            <AnimatePresence mode="wait">
              <motion.figure
                key={activeQuote.id}
                initial={
                  shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }
                }
                transition={{ duration: 0.38, ease: EASE_EXPO }}
                className="m-0 flex flex-col gap-6 lg:gap-8"
              >
                <blockquote
                  className="font-serif-editorial m-0 leading-[1.12] tracking-[-0.015em] max-w-[60rem]"
                  style={{
                    fontSize: 'clamp(2rem, 4.2vw, 3.5rem)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  {activeQuote.text[lang]}
                </blockquote>

                <figcaption
                  className="text-sm sm:text-base leading-relaxed"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  {activeQuote.source[lang]}
                </figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
