import { ARTIST_QUOTES, type Lang } from '../data/artistData';
import {
  KineticImageFrame,
  MaskedKineticHeading,
  ScrollAppearText,
} from './EditorialMotion';

export function ForbesQuoteSection({ lang }: { lang: Lang }) {
  const forbesQuote =
    ARTIST_QUOTES.find((q) => q.id === 'quote-freedom') ?? ARTIST_QUOTES[ARTIST_QUOTES.length - 1];

  return (
    <section
      id="forbes"
      data-theme="light"
      data-nav-theme="light"
      aria-label="Forbes"
      className="relative py-24 sm:py-32 lg:py-40 bg-transparent"
      style={{ color: '#050505' }}
    >
      <div className="site-container relative z-10">
        <div
          className="pt-10 lg:pt-14 pb-10 lg:pb-14 border-t border-b grid grid-cols-1 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] gap-10 lg:gap-16 items-center"
          style={{ borderColor: 'var(--page-border)' }}
        >
          {/* Real Forbes Spain Cover Photo with Kinetic Aperture & Magnetic Hover */}
          <figure className="m-0 min-w-0 w-full max-w-[400px]">
            <KineticImageFrame
              src="/images/user/rels-forbes-cover.jpg"
              alt={
                lang === 'es'
                  ? 'Portada de Forbes España — Rels B entre los 100 españoles más creativos en el mundo de los negocios'
                  : 'Forbes Spain cover — Rels B among the 100 most creative Spaniards in business'
              }
              aspectClass="aspect-[4/5]"
              objectPosition="50% 0%"
              hoverLabel="Forbes España"
            />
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

          {/* Monumental Masked Kinetic Forbes Quote */}
          <figure className="m-0 flex flex-col gap-6 lg:gap-8 min-w-0">
            <MaskedKineticHeading
              as="blockquote"
              text={forbesQuote.text[lang]}
              className="font-serif-editorial m-0 leading-[1.12] tracking-[-0.015em]"
              style={{
                fontSize: 'clamp(1.95rem, 3.8vw, 3.4rem)',
                color: '#050505',
              }}
            />

            <ScrollAppearText shiftY={16}>
              <figcaption
                className="text-sm sm:text-base font-medium leading-relaxed"
                style={{ color: 'var(--ink-dark-secondary)' }}
              >
                {forbesQuote.source[lang]}
              </figcaption>
            </ScrollAppearText>
          </figure>
        </div>
      </div>
    </section>
  );
}
