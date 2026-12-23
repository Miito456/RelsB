import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ARTIST_QUOTES, type Lang } from '../data/artistData';

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ForbesQuoteSection({ lang }: { lang: Lang }) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const photoY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? ['0%', '0%'] : ['-5%', '5%']
  );
  const photoScale = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? [1, 1] : [1.1, 1.02]
  );

  const forbesQuote =
    ARTIST_QUOTES.find((q) => q.id === 'quote-freedom') ?? ARTIST_QUOTES[ARTIST_QUOTES.length - 1];

  return (
    <section
      id="forbes"
      ref={sectionRef}
      data-theme="light"
      aria-label="Forbes"
      className="relative py-24 sm:py-32 lg:py-40 bg-transparent"
      style={{ color: 'var(--page-ink)' }}
    >
      <div className="site-container relative z-10">
        <div
          className="pt-10 lg:pt-14 pb-10 lg:pb-14 border-t border-b grid grid-cols-1 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] gap-10 lg:gap-16 items-center"
          style={{ borderColor: 'var(--page-border)' }}
        >
          {/* Real Forbes Spain Cover Photo */}
          <figure className="m-0 min-w-0 w-full max-w-[400px]">
            <div
              className="overflow-hidden aspect-[4/5] w-full rounded-[4px]"
              style={{ backgroundColor: 'var(--page-surface)' }}
            >
              <motion.div
                style={{ y: photoY, scale: photoScale }}
                className="w-full h-full will-change-transform"
              >
                <img
                  src="/images/user/rels-forbes-cover.jpg"
                  alt={
                    lang === 'es'
                      ? 'Portada de Forbes España — Rels B entre los 100 españoles más creativos en el mundo de los negocios'
                      : 'Forbes Spain cover — Rels B among the 100 most creative Spaniards in business'
                  }
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover object-top"
                />
              </motion.div>
            </div>
            <figcaption
              className="mt-3 pt-2.5 border-t text-xs sm:text-sm leading-snug"
              style={{
                borderColor: 'var(--page-border)',
                color: 'var(--page-ink-muted)',
              }}
            >
              {lang === 'es'
                ? 'Portada de Forbes España — Los 100 españoles más creativos en el mundo de los negocios'
                : 'Forbes Spain cover — 100 most creative Spaniards in business'}
            </figcaption>
          </figure>

          {/* Monumental Forbes Editorial Quote */}
          <motion.figure
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.72, ease: EASE_EXPO }}
            className="m-0 flex flex-col gap-6 lg:gap-8 min-w-0"
          >
            <blockquote
              className="font-serif-editorial m-0 leading-[1.12] tracking-[-0.015em]"
              style={{
                fontSize: 'clamp(1.95rem, 3.8vw, 3.4rem)',
                color: 'var(--page-ink)',
              }}
            >
              {forbesQuote.text[lang]}
            </blockquote>

            <figcaption
              className="text-sm sm:text-base font-medium leading-relaxed"
              style={{ color: 'var(--page-ink-secondary)' }}
            >
              {forbesQuote.source[lang]}
            </figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}
