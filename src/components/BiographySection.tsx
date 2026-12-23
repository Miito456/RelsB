import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { UI_COPY, type Lang } from '../data/artistData';

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function BiographySection({ lang }: { lang: Lang }) {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const primarySpreadRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: primaryProgress } = useScroll({
    target: primarySpreadRef,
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
            </motion.div>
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
      </div>
    </section>
  );
}
