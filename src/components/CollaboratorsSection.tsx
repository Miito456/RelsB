import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Mic2, Music2, Sliders } from 'lucide-react';
import {
  COLLABORATORS,
  ESSENTIAL_TRACKS,
  UI_COPY,
  type CollaboratorItem,
  type Lang,
} from '../data/artistData';

type CategoryFilter = 'all' | CollaboratorItem['category'];

export function CollaboratorsSection({ lang }: { lang: Lang }) {
  const prefersReducedMotion = useReducedMotion();
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const categoryTabs: { id: CategoryFilter; label: string }[] = useMemo(
    () => [
      { id: 'all', label: lang === 'es' ? 'Todos' : 'All' },
      { id: 'Producción', label: lang === 'es' ? 'Producción' : 'Production' },
      { id: 'Voces', label: lang === 'es' ? 'Voces' : 'Vocals' },
    ],
    [lang],
  );

  const filteredCollaborators = useMemo(() => {
    if (categoryFilter === 'all') return COLLABORATORS;
    return COLLABORATORS.filter((item) => item.category === categoryFilter);
  }, [categoryFilter]);

  const localizeCategory = (cat: CollaboratorItem['category']) => {
    if (lang === 'es') return cat;
    return cat === 'Producción' ? 'Production' : 'Vocals';
  };

  return (
    <section
      id="colaboraciones"
      className="relative bg-[var(--bg-obsidian)] py-24 lg:py-32"
    >
      <div className="site-container">
        {/* Part A: El círculo creativo de Flakk */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b border-[var(--border-subtle)]">
          <div className="max-w-2xl min-w-0">
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.025em] leading-[1.06] text-[var(--ink-primary)]">
              {UI_COPY.collaborators.heading[lang]}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[var(--ink-secondary)] leading-relaxed">
              {UI_COPY.collaborators.intro[lang]}
            </p>
          </div>

          <div
            role="tablist"
            aria-label={
              lang === 'es'
                ? 'Filtrar colaboradores por categoría'
                : 'Filter collaborators by category'
            }
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-[var(--radius-pill)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] self-start lg:self-auto"
          >
            {categoryTabs.map((tab) => {
              const active = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`relative px-4 py-2 text-sm font-medium rounded-[var(--radius-pill)] transition-colors duration-200 cursor-pointer ${
                    active
                      ? 'text-[var(--ink-dark)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="collab-category-pill"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 34 }
                      }
                      className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--accent-amber)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Architectural Grid (Flat, 1px hairline borders, no nested cards) */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {filteredCollaborators.map((collab) => (
              <motion.article
                key={collab.id}
                layout={!prefersReducedMotion}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col justify-between p-6 sm:p-7 rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-warm)] transition-colors duration-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)] leading-tight">
                      {collab.name}
                    </h3>
                    <span className="shrink-0 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)] mt-1">
                      {collab.category === 'Producción' ? (
                        <Sliders className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                      ) : (
                        <Mic2 className="w-3.5 h-3.5 text-[var(--accent-amber)]" />
                      )}
                      <span>{localizeCategory(collab.category)}</span>
                    </span>
                  </div>

                  <p className="mt-2 font-serif-editorial text-lg text-[var(--accent-amber)] leading-snug">
                    {collab.role[lang]}
                  </p>

                  <p className="mt-3.5 text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                    {collab.note[lang]}
                  </p>
                </div>

                <ul className="mt-6 pt-4 border-t border-[var(--border-subtle)] space-y-2">
                  {collab.featuredTracks.map((track) => (
                    <li
                      key={track}
                      className="flex items-start gap-2 text-sm text-[var(--ink-primary)] leading-snug"
                    >
                      <Music2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[var(--ink-muted)]" />
                      <span>{track}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {/* Part B: Himnos esenciales — Editorial Ledger */}
        <div className="mt-20 lg:mt-28 pt-16 border-t border-[var(--border-subtle)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] leading-[1.08] text-[var(--ink-primary)]">
              {UI_COPY.collaborators.essentialsHeading[lang]}
            </h3>
            <span className="tabular-nums text-sm text-[var(--ink-muted)]">
              {lang === 'es' ? '06 piezas fundamentales' : '06 essential records'}
            </span>
          </div>

          <div className="border-t border-[var(--border-subtle)]">
            {ESSENTIAL_TRACKS.map((track, idx) => {
              const indexLabel = String(idx + 1).padStart(2, '0');
              const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(
                `Rels B ${track.title}`,
              )}`;

              return (
                <div
                  key={track.id}
                  className="group grid grid-cols-[2.25rem_minmax(0,1fr)_auto] lg:grid-cols-[3.25rem_minmax(0,1.25fr)_4.5rem_minmax(0,0.95fr)_minmax(0,1.65fr)_auto] gap-x-5 gap-y-2 items-center py-5 px-2 sm:px-4 border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface)] transition-colors duration-200"
                >
                  {/* 01..06 index */}
                  <span className="tabular-nums font-display text-sm font-semibold text-[var(--ink-muted)]">
                    {indexLabel}
                  </span>

                  {/* Track title & optional featuring */}
                  <div className="min-w-0">
                    <p className="font-display text-lg sm:text-xl font-bold text-[var(--ink-primary)] leading-snug">
                      {track.title}
                    </p>
                    {track.featuring && (
                      <p className="text-xs sm:text-sm text-[var(--accent-amber)] mt-0.5">
                        ft. {track.featuring}
                      </p>
                    )}
                    {/* Compact mobile metadata */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 lg:hidden text-xs text-[var(--ink-muted)]">
                      <span className="tabular-nums">{track.year}</span>
                      <span>{track.project}</span>
                    </div>
                  </div>

                  {/* Year (desktop column) */}
                  <span className="hidden lg:block tabular-nums text-sm text-[var(--ink-secondary)]">
                    {track.year}
                  </span>

                  {/* Project (desktop column) */}
                  <span className="hidden lg:block text-sm text-[var(--ink-secondary)] truncate">
                    {track.project}
                  </span>

                  {/* Editorial note */}
                  <p className="col-start-2 col-end-3 lg:col-auto text-sm text-[var(--ink-muted)] leading-relaxed">
                    {track.note[lang]}
                  </p>

                  {/* Direct Spotify search link */}
                  <a
                    href={spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      lang === 'es'
                        ? `Buscar ${track.title} en Spotify`
                        : `Search ${track.title} on Spotify`
                    }
                    className="row-start-1 col-start-3 lg:row-auto lg:col-auto justify-self-end w-10 h-10 rounded-full border border-[var(--border-subtle)] group-hover:border-[var(--border-warm)] text-[var(--ink-secondary)] hover:text-[var(--accent-amber)] inline-flex items-center justify-center transition-colors duration-200"
                  >
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
