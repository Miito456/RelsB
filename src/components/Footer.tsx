import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { OFFICIAL_LINKS, UI_COPY, type Lang } from '../data/artistData';

const CHAPTERS = [
  { id: 'biografia', key: 'origins' as const },
  { id: 'discografia', key: 'chronology' as const },
  { id: 'hazanas', key: 'achievements' as const },
  { id: 'colaboraciones', key: 'collaborators' as const },
];

export function Footer({ lang }: { lang: Lang }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const curtainRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: curtainRef,
    offset: ['start end', 'end end'],
  });

  const imageScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1.09, 1]
  );

  const imageOpacity = useTransform(
    scrollYProgress,
    [0, 0.72, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.42, 0.94, 1]
  );

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="relative z-10 bg-[var(--bg-obsidian)] text-[var(--ink-primary)] border-t border-[var(--border-subtle)]">
      {/* Emotional Peak-End Closing Curtain — Real Concert Photo ("gracias x venir / os amo <3") */}
      <div
        ref={curtainRef}
        className="relative w-full min-h-[68svh] sm:min-h-[78svh] overflow-hidden bg-[var(--bg-obsidian)]"
      >
        <motion.div
          style={{ scale: imageScale, opacity: imageOpacity }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src="/images/user/rels-gracias-closing.jpg"
            alt={
              lang === 'es'
                ? 'Pantalla de cierre en concierto de Rels B con el mensaje gracias x venir os amo <3'
                : 'Rels B closing concert screen reading gracias x venir os amo <3'
            }
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-[48%_56%]"
          />
        </motion.div>

        {/* Seamless top & bottom obsidian fades preserving the luminous stage message */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 sm:h-40"
          style={{
            background:
              'linear-gradient(to bottom, var(--bg-obsidian) 0%, color-mix(in srgb, var(--bg-obsidian) 65%, transparent) 45%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-48"
          style={{
            background:
              'linear-gradient(to top, var(--bg-obsidian) 0%, color-mix(in srgb, var(--bg-obsidian) 76%, transparent) 42%, transparent 100%)',
          }}
        />
      </div>

      {/* Quiet, Card-Free Editorial Footer below the photograph */}
      <div className="site-container pt-14 sm:pt-20 pb-24">
        {/* Closing Masthead & Monograph Note */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-12 border-b border-[var(--border-subtle)]">
          <p
            className="m-0 font-display font-extrabold leading-[0.88] tracking-[-0.04em] text-[var(--ink-primary)] select-none"
            style={{ fontSize: 'clamp(2.8rem, 8.5vw, 6.2rem)' }}
          >
            RELS B
          </p>
          <p className="m-0 max-w-xl text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed">
            {UI_COPY.footer.closingNote[lang]}
          </p>
        </div>

        {/* Navigation & Hairline Official Channels */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)] gap-12 lg:gap-16 py-12 sm:py-16">
          {/* Chapters Navigation */}
          <nav
            aria-label={UI_COPY.footer.navigate[lang]}
            className="min-w-0"
          >
            <h3 className="m-0 font-display text-base font-bold text-[var(--ink-primary)] pb-4 border-b border-[var(--border-subtle)]">
              {UI_COPY.footer.navigate[lang]}
            </h3>
            <ul className="list-none p-0 m-0">
              {CHAPTERS.map((chapter) => (
                <li
                  key={chapter.id}
                  className="border-b border-[var(--border-subtle)]"
                >
                  <button
                    type="button"
                    onClick={() => scrollTo(chapter.id)}
                    className="w-full min-h-[48px] py-3 text-left flex items-center justify-between text-base text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors duration-200 cursor-pointer"
                  >
                    <span>{UI_COPY.nav[chapter.key][lang]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Official Channels — Pure Typographic Hairline Rows (ZERO card boxes) */}
          <div className="min-w-0">
            <h3 className="m-0 font-display text-base font-bold text-[var(--ink-primary)] pb-4 border-b border-[var(--border-subtle)]">
              {UI_COPY.footer.channels[lang]}
            </h3>
            <ul className="list-none p-0 m-0">
              {OFFICIAL_LINKS.map((link) => (
                <li
                  key={link.id}
                  className="border-b border-[var(--border-subtle)]"
                >
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group min-h-[52px] py-3.5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-4 text-[var(--ink-primary)] hover:text-[var(--era-accent)] transition-colors duration-200"
                  >
                    <span
                      className={`font-display text-base sm:text-lg font-semibold truncate ${
                        prefersReducedMotion
                          ? ''
                          : 'transition-transform duration-200 ease-out group-hover:translate-x-1.5'
                      }`}
                    >
                      {link.label}
                    </span>
                    <span className="text-sm text-[var(--ink-muted)] truncate">
                      {link.handle}
                    </span>
                    <ArrowUpRight
                      className={`w-4 h-4 shrink-0 text-[var(--ink-secondary)] group-hover:text-[var(--era-accent)] ${
                        prefersReducedMotion
                          ? 'transition-colors duration-200'
                          : 'transition-[color,transform] duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5'
                      }`}
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Colophon */}
        <div className="pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-[var(--ink-muted)]">
          <p className="m-0">{UI_COPY.footer.credits[lang]}</p>
          <p className="m-0 tabular-nums shrink-0">
            Palma de Mallorca (1993–2026)
          </p>
        </div>
      </div>
    </footer>
  );
}
