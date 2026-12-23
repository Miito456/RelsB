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

interface QuoteVisualMeta {
  tabLabel: string;
  image: string;
  caption: { es: string; en: string };
}

const QUOTE_VISUALS: Record<string, QuoteVisualMeta> = {
  'quote-mama': {
    tabLabel: 'Foro Sol',
    image: '/images/user/rels-forosol-press.jpg',
    caption: {
      es: 'Presentación del histórico concierto del 6 de mayo en el Foro Sol, CDMX',
      en: 'Press conference for the historic May 6 Foro Sol show in Mexico City',
    },
  },
  'quote-dreams': {
    tabLabel: 'El País',
    image: '/images/user/rels-backstage-crown.jpg',
    caption: {
      es: 'Entre bastidores durante su gira mundial de arenas y estadios',
      en: 'Backstage during his global arena and stadium run',
    },
  },
  'quote-freedom': {
    tabLabel: 'Forbes',
    image: '/images/user/rels-forbes-cover.jpg',
    caption: {
      es: 'Portada de Forbes España — Los 100 españoles más creativos en el mundo de los negocios',
      en: 'Forbes Spain cover — 100 most creative Spaniards in business',
    },
  },
};

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function BiographySection({ lang }: { lang: Lang }) {
  const [quoteIndex, setQuoteIndex] = useState(0);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const primarySpreadRef = useRef<HTMLDivElement>(null);
  const diptychRef = useRef<HTMLDivElement>(null);
  const interludeRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: primaryProgress } = useScroll({
    target: primarySpreadRef,
    offset: ['start end', 'end start'],
  });

  const { scrollYProgress: diptychProgress } = useScroll({
    target: diptychRef,
    offset: ['start end', 'end start'],
  });

  const { scrollYProgress: interludeProgress } = useScroll({
    target: interludeRef,
    offset: ['start end', 'end start'],
  });

  const headingX = useTransform(
    primaryProgress,
    [0.05, 0.85],
    shouldReduceMotion ? [0, 0] : [-22, 18]
  );
  const headingScale = useTransform(
    primaryProgress,
    [0.05, 0.45, 0.9],
    shouldReduceMotion ? [1, 1, 1] : [0.98, 1, 1.01]
  );
  const headingOpacity = useTransform(
    primaryProgress,
    [0, 0.22, 0.85, 1],
    shouldReduceMotion ? [1, 1, 1, 1] : [0.45, 1, 1, 0.85]
  );

  const primaryClipPath = useTransform(
    primaryProgress,
    [0.04, 0.34],
    shouldReduceMotion
      ? ['inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']
      : ['inset(10% 0% 10% 0%)', 'inset(0% 0% 0% 0%)']
  );
  const primaryImageY = useTransform(
    primaryProgress,
    [0, 1],
    shouldReduceMotion ? ['0%', '0%'] : ['-6%', '6%']
  );
  const primaryImageScale = useTransform(
    primaryProgress,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [1.14, 1.05]
  );

  const leftFigureY = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [20, -20]
  );
  const leftImageY = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? ['0%', '0%'] : ['-5%', '5%']
  );
  const leftImageScale = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [1.12, 1.04]
  );

  const rightFigureY = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [-28, 28]
  );
  const rightImageY = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? ['0%', '0%'] : ['5%', '-5%']
  );
  const rightImageScale = useTransform(
    diptychProgress,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [1.05, 1.13]
  );

  const profileSilhouetteY = useTransform(
    primaryProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [20, -20]
  );

  const interludeY = useTransform(
    interludeProgress,
    [0, 1],
    shouldReduceMotion ? [0, 0] : [24, -22]
  );
  const interludeScale = useTransform(
    interludeProgress,
    [0, 0.55, 1],
    shouldReduceMotion ? [1, 1, 1] : [1.04, 1, 0.98]
  );

  const activeQuote = ARTIST_QUOTES[quoteIndex] ?? ARTIST_QUOTES[0];
  const activeVisual = QUOTE_VISUALS[activeQuote.id] ?? QUOTE_VISUALS['quote-mama'];

  const handlePrevQuote = () => {
    setQuoteIndex((prev) => (prev - 1 + ARTIST_QUOTES.length) % ARTIST_QUOTES.length);
  };

  const handleNextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % ARTIST_QUOTES.length);
  };

  return (
    <section
      id="biografia"
      data-theme="light"
      className="relative py-24 sm:py-32 lg:py-40 bg-transparent"
      style={{
        color: 'var(--page-ink)',
      }}
    >
      <div className="site-container relative z-10">
        {/* Opening Monograph Spread: Architectural Prose + Tall Monochrome Portrait */}
        <div
          ref={primarySpreadRef}
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-12 lg:gap-16 xl:gap-20 items-start"
        >
          <div className="min-w-0 flex flex-col">
            <div className="overflow-hidden py-1">
              <motion.h2
                style={{
                  x: headingX,
                  scale: headingScale,
                  opacity: headingOpacity,
                  fontSize: 'clamp(2.35rem, 4.6vw, 4.1rem)',
                  color: 'var(--page-ink)',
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
              style={{ borderColor: 'var(--page-border)' }}
            >
              <p
                className="m-0 text-xl sm:text-[1.35rem] leading-[1.48] font-medium"
                style={{ color: 'var(--page-ink)' }}
              >
                {UI_COPY.biography.lead[lang]}
              </p>

              <p
                className="m-0 text-base sm:text-[1.0625rem] leading-[1.72]"
                style={{ color: 'var(--page-ink-secondary)' }}
              >
                {UI_COPY.biography.body[lang]}
              </p>

              <p
                className="m-0 text-base sm:text-[1.0625rem] leading-[1.72]"
                style={{ color: 'var(--page-ink-secondary)' }}
              >
                {UI_COPY.biography.secondBody[lang]}
              </p>
            </motion.div>

            {/* Subtle Unboxed Monochrome Profile Silhouette (mix-blend-multiply melts into white canvas) */}
            <motion.figure
              style={{ y: profileSilhouetteY }}
              className="m-0 mt-10 lg:mt-14 flex items-end gap-5 will-change-transform"
            >
              <div
                className="w-[168px] sm:w-[205px] shrink-0 overflow-hidden"
                style={{
                  maskImage:
                    'linear-gradient(to top, transparent 0%, black 18%, black 100%)',
                  WebkitMaskImage:
                    'linear-gradient(to top, transparent 0%, black 18%, black 100%)',
                }}
              >
                <img
                  src="/images/user/rels-silhouette-profile.png"
                  alt={
                    lang === 'es'
                      ? 'Silueta de perfil en blanco y negro de Rels B'
                      : 'Monochrome profile silhouette of Rels B'
                  }
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto block mix-blend-multiply grayscale contrast-125 select-none"
                />
              </div>
              <figcaption
                className="pb-4 font-serif-editorial italic text-base sm:text-lg leading-snug"
                style={{ color: 'var(--page-ink-muted)' }}
              >
                {lang === 'es'
                  ? '«De Son Gotleu al mundo, sin perder el perfil.»'
                  : '"From Son Gotleu to the world, staying true to the silhouette."'}
              </figcaption>
            </motion.figure>
          </div>

          <figure className="m-0 min-w-0 w-full">
            <motion.div
              style={{
                clipPath: primaryClipPath,
                backgroundColor: 'var(--page-surface)',
              }}
              className="overflow-hidden aspect-[3/4] w-full rounded-[4px] will-change-transform"
            >
              <motion.div
                style={{ y: primaryImageY, scale: primaryImageScale }}
                className="w-full h-full will-change-transform"
              >
                <img
                  src="/images/user/rels-editorial-bw.jpg"
                  alt={
                    lang === 'es'
                      ? 'Retrato editorial en blanco y negro de Daniel Heredia Vidal (Rels B)'
                      : 'Monochrome editorial portrait of Daniel Heredia Vidal (Rels B)'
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
                borderColor: 'var(--page-border)',
                color: 'var(--page-ink-muted)',
              }}
            >
              <span>Daniel Heredia Vidal</span>
              <span className="tabular-nums">Palma de Mallorca</span>
            </figcaption>
          </figure>
        </div>

        {/* Horizontal Scroll-Parallax Diptych */}
        <div
          ref={diptychRef}
          className="mt-20 lg:mt-32 py-4 md:py-10 grid grid-cols-1 md:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-8 lg:gap-12 items-end"
        >
          <motion.figure
            style={{ y: leftFigureY }}
            className="m-0 min-w-0 w-full will-change-transform"
          >
            <div
              className="overflow-hidden aspect-square w-full rounded-[4px]"
              style={{ backgroundColor: 'var(--page-surface)' }}
            >
              <motion.div
                style={{ y: leftImageY, scale: leftImageScale }}
                className="w-full h-full will-change-transform"
              >
                <img
                  src="/images/user/rels-mallorca-smiley.jpg"
                  alt={
                    lang === 'es'
                      ? 'Rels B sonriendo bajo palmeras en Palma de Mallorca mostrando su tatuaje en la palma'
                      : 'Rels B smiling under palms in Palma de Mallorca showing his palm tattoo'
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
                borderColor: 'var(--page-border)',
                color: 'var(--page-ink-muted)',
              }}
            >
              {lang === 'es'
                ? 'Palma de Mallorca — Raíz e identidad'
                : 'Palma de Mallorca — Roots and identity'}
            </figcaption>
          </motion.figure>

          <motion.figure
            style={{ y: rightFigureY }}
            className="m-0 min-w-0 w-full md:pb-10 lg:pb-16 will-change-transform"
          >
            <div
              className="overflow-hidden aspect-[4/5] w-full rounded-[4px]"
              style={{ backgroundColor: 'var(--page-surface)' }}
            >
              <motion.div
                style={{ y: rightImageY, scale: rightImageScale }}
                className="w-full h-full will-change-transform"
              >
                <img
                  src="/images/user/rels-snow-horizon.jpg"
                  alt={
                    lang === 'es'
                      ? 'Retrato de perfil de Rels B frente a un horizonte nevado'
                      : 'Profile portrait of Rels B against a snow horizon'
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
                borderColor: 'var(--page-border)',
                color: 'var(--page-ink-muted)',
              }}
            >
              {lang === 'es'
                ? 'Del Mediterráneo a cualquier horizonte'
                : 'From the Mediterranean to any horizon'}
            </figcaption>
          </motion.figure>
        </div>

        {/* Illustrated Press & Quotes Spread (Paired with Real Foro Sol, Forbes & Backstage Photos!) */}
        <div
          className="mt-20 lg:mt-32 pt-10 lg:pt-14 pb-12 lg:pb-16 border-t border-b"
          style={{ borderColor: 'var(--page-border)' }}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-6 pb-8 border-b"
            style={{ borderColor: 'var(--page-border)' }}
          >
            <div
              role="tablist"
              aria-label={lang === 'es' ? 'Seleccionar testimonio' : 'Select editorial quote'}
              className="flex flex-wrap items-center gap-6 sm:gap-8"
            >
              {ARTIST_QUOTES.map((quote, idx) => {
                const isCurrent = idx === quoteIndex;
                const meta = QUOTE_VISUALS[quote.id];

                return (
                  <button
                    key={quote.id}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    onClick={() => setQuoteIndex(idx)}
                    className="min-h-[44px] py-2 text-sm sm:text-base font-medium border-b-2 cursor-pointer transition-colors duration-200 hover:text-[var(--page-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--page-ink)]"
                    style={{
                      backgroundColor: 'transparent',
                      borderColor: isCurrent ? 'var(--page-ink)' : 'transparent',
                      color: isCurrent ? 'var(--page-ink)' : 'var(--page-ink-muted)',
                    }}
                  >
                    {meta?.tabLabel ?? quote.source[lang]}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <span
                className="text-sm tabular-nums mr-2"
                style={{ color: 'var(--page-ink-muted)' }}
              >
                {String(quoteIndex + 1).padStart(2, '0')} / {String(ARTIST_QUOTES.length).padStart(2, '0')}
              </span>

              <button
                type="button"
                onClick={handlePrevQuote}
                aria-label={lang === 'es' ? 'Cita anterior' : 'Previous quote'}
                className="w-11 h-11 rounded-full inline-flex items-center justify-center border cursor-pointer interactive-lift hover:border-[var(--page-ink)]"
                style={{
                  borderColor: 'var(--page-border)',
                  color: 'var(--page-ink)',
                  backgroundColor: 'transparent',
                }}
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleNextQuote}
                aria-label={lang === 'es' ? 'Siguiente cita' : 'Next quote'}
                className="w-11 h-11 rounded-full inline-flex items-center justify-center border cursor-pointer interactive-lift hover:border-[var(--page-ink)]"
                style={{
                  borderColor: 'var(--page-border)',
                  color: 'var(--page-ink)',
                  backgroundColor: 'transparent',
                }}
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="pt-10 lg:pt-14" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeQuote.id}
                initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                transition={{ duration: 0.42, ease: EASE_EXPO }}
                className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] gap-8 lg:gap-14 items-center"
              >
                {/* Matching Real Press / Concert Photograph */}
                <figure className="m-0 min-w-0 w-full max-w-[400px]">
                  <div
                    className="overflow-hidden aspect-[4/5] w-full rounded-[4px]"
                    style={{ backgroundColor: 'var(--page-surface)' }}
                  >
                    <img
                      src={activeVisual.image}
                      alt={activeVisual.caption[lang]}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <figcaption
                    className="mt-3 pt-2.5 border-t text-xs sm:text-sm leading-snug"
                    style={{
                      borderColor: 'var(--page-border)',
                      color: 'var(--page-ink-muted)',
                    }}
                  >
                    {activeVisual.caption[lang]}
                  </figcaption>
                </figure>

                {/* Monumental Serif Quote */}
                <figure className="m-0 flex flex-col gap-6 lg:gap-8 min-w-0">
                  <blockquote
                    className="font-serif-editorial m-0 leading-[1.12] tracking-[-0.015em]"
                    style={{
                      fontSize: 'clamp(1.9rem, 3.8vw, 3.35rem)',
                      color: 'var(--page-ink)',
                    }}
                  >
                    {activeQuote.text[lang]}
                  </blockquote>

                  <figcaption
                    className="text-sm sm:text-base font-medium leading-relaxed"
                    style={{ color: 'var(--page-ink-secondary)' }}
                  >
                    {activeQuote.source[lang]}
                  </figcaption>
                </figure>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Quiet Negative-Space Gallery Interlude ("por ti" chair study dissolving into the white page) */}
        <div
          ref={interludeRef}
          className="mt-20 lg:mt-28 flex flex-col items-center text-center"
        >
          <motion.figure
            style={{ y: interludeY, scale: interludeScale }}
            className="m-0 w-full max-w-[270px] sm:max-w-[325px] will-change-transform"
          >
            <div
              className="overflow-hidden"
              style={{
                maskImage:
                  'linear-gradient(to bottom, transparent 0%, black 14%, black 88%, transparent 100%)',
                WebkitMaskImage:
                  'linear-gradient(to bottom, transparent 0%, black 14%, black 88%, transparent 100%)',
              }}
            >
              <img
                src="/images/user/rels-por-ti-chair.png"
                alt={
                  lang === 'es'
                    ? 'Rels B sentado frente a un muro blanco minimalista con la frase por ti'
                    : 'Rels B seated facing a minimalist white gallery wall reading por ti'
                }
                loading="lazy"
                decoding="async"
                className="w-full h-auto block mix-blend-multiply grayscale contrast-115 select-none"
              />
            </div>
            <figcaption
              className="mt-3 font-serif-editorial italic text-sm sm:text-base"
              style={{ color: 'var(--page-ink-muted)' }}
            >
              {lang === 'es'
                ? 'Pausa antes de la obra — 2014 a 2026'
                : 'A quiet pause before the catalog — 2014 to 2026'}
            </figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}
