import { ArrowUpRight } from 'lucide-react';
import { OFFICIAL_LINKS, UI_COPY, type Lang } from '../data/artistData';

interface FooterProps {
  lang: Lang;
}

const CHAPTERS = [
  { id: 'postales', key: 'postcards' as const },
  { id: 'origenes', key: 'origins' as const },
  { id: 'trayectoria', key: 'timeline' as const },
  { id: 'discografia', key: 'discography' as const },
  { id: 'colaboraciones', key: 'collaborators' as const },
  { id: 'directo', key: 'live' as const },
];

export function Footer({ lang }: FooterProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer
      className="border-t pt-20 pb-24 sm:pb-14 era-morph"
      style={{
        backgroundColor: 'var(--era-bg)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="site-container">
        {/* Monumental Masthead */}
        <div className="pb-14 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
          <p
            className="font-display font-extrabold leading-[0.86] tracking-[-0.04em] text-[var(--ink-primary)] select-none"
            style={{ fontSize: 'clamp(3.8rem, 15vw, 12.5rem)' }}
          >
            RELS B
          </p>
          <p className="mt-5 max-w-2xl text-base sm:text-lg text-[var(--ink-secondary)]">
            {UI_COPY.footer.tagline[lang]}
          </p>
        </div>

        {/* Links & Navigation Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 py-14">
          <div className="md:col-span-4">
            <h3 className="font-display text-base font-bold text-[var(--ink-primary)] mb-5">
              {UI_COPY.footer.navigate[lang]}
            </h3>
            <ul className="flex flex-col gap-3">
              {CHAPTERS.map((ch) => (
                <li key={ch.id}>
                  <button
                    type="button"
                    onClick={() => scrollTo(ch.id)}
                    className="text-sm text-[var(--ink-secondary)] hover:text-[var(--era-accent)] transition-colors duration-200 cursor-pointer"
                  >
                    {UI_COPY.nav[ch.key][lang]}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-8">
            <h3 className="font-display text-base font-bold text-[var(--ink-primary)] mb-5">
              {UI_COPY.footer.channels[lang]}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {OFFICIAL_LINKS.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-xl px-4 py-3.5 border interactive-lift era-morph"
                  style={{
                    backgroundColor: 'var(--era-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="min-w-0">
                    <span className="block text-sm font-semibold text-[var(--ink-primary)] group-hover:text-[var(--era-accent)] transition-colors duration-200">
                      {link.label}
                    </span>
                    <span className="block text-xs text-[var(--ink-muted)] truncate">
                      {link.handle}
                    </span>
                  </div>
                  <ArrowUpRight className="w-4 h-4 shrink-0 text-[var(--ink-secondary)] group-hover:text-[var(--era-accent)] transition-colors duration-200" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div
          className="pt-8 border-t flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-[var(--ink-muted)]"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <p>{UI_COPY.footer.credits[lang]}</p>
          <p className="tabular-nums">Daniel Heredia Vidal — Palma de Mallorca (1993–2026)</p>
        </div>
      </div>
    </footer>
  );
}
