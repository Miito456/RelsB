import { UI_COPY, type Lang } from '../data/artistData';
import {
  KineticImageFrame,
  MaskedKineticHeading,
  ScrollAppearText,
} from './EditorialMotion';

export function BiographySection({ lang }: { lang: Lang }) {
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
        {/* Opening Monograph Spread: Masked Kinetic Prose + Interactive Monochrome Portrait */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] gap-12 lg:gap-16 xl:gap-20 items-start">
          <div className="min-w-0 flex flex-col">
            <MaskedKineticHeading
              as="h2"
              text={UI_COPY.biography.heading[lang]}
              className="font-display font-extrabold tracking-[-0.032em] leading-[1.02] m-0 min-w-0 break-words"
              style={{
                fontSize: 'clamp(2.35rem, 4.6vw, 4.1rem)',
                color: 'var(--page-ink)',
                overflowWrap: 'break-word',
              }}
            />

            <ScrollAppearText
              shiftY={28}
              className="mt-10 lg:mt-14 pt-8 lg:pt-10 border-t border-[var(--page-border)] flex flex-col gap-6 max-w-[39rem]"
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
            </ScrollAppearText>
          </div>

          <figure className="m-0 min-w-0 w-full">
            <KineticImageFrame
              src="/images/user/rels-editorial-bw.jpg"
              alt={
                lang === 'es'
                  ? 'Retrato editorial en blanco y negro de Daniel Heredia Vidal (Rels B)'
                  : 'Monochrome editorial portrait of Daniel Heredia Vidal (Rels B)'
              }
              aspectClass="aspect-[3/4]"
              objectPosition="50% 20%"
              hoverLabel="Daniel Heredia — Palma"
            />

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
