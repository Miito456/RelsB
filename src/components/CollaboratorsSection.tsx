import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Mic2, Music2, Pause, Play, Sliders } from 'lucide-react';
import {
  COLLABORATORS,
  ESSENTIAL_TRACKS,
  UI_COPY,
  type CollaboratorItem,
  type EssentialTrack,
  type Lang,
} from '../data/artistData';

export interface CollaboratorsSectionProps {
  lang: Lang;
  playingTrackId: string | null;
  playProgress: number;
  onPlayTrack: (track: EssentialTrack) => void;
}

type CategoryFilter = 'all' | CollaboratorItem['category'];

export function CollaboratorsSection({
  lang,
  playingTrackId,
  playProgress,
  onPlayTrack,
}: CollaboratorsSectionProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const categoryTabs: { id: CategoryFilter; label: string }[] = useMemo(
    () => [
      { id: 'all', label: lang === 'es' ? 'Todos' : 'All' },
      { id: 'Producción', label: lang === 'es' ? 'Producción' : 'Production' },
      { id: 'Voces', label: lang === 'es' ? 'Voces' : 'Vocals' },
    ],
    [lang],
  );

  const productionCollabs = useMemo(
    () => COLLABORATORS.filter((item) => item.category === 'Producción'),
    [],
  );

  const vocalCollabs = useMemo(
    () => COLLABORATORS.filter((item) => item.category === 'Voces'),
    [],
  );

  const showProduction = categoryFilter === 'all' || categoryFilter === 'Producción';
  const showVocals = categoryFilter === 'all' || categoryFilter === 'Voces';

  const localizeProject = (project: string) => {
    if (lang === 'en' && project === 'Sencillo') return 'Single';
    return project;
  };

  const localizeFeaturing = (featuring?: string) => {
    if (!featuring || lang === 'es') return featuring;
    return featuring
      .replace(/^Era love love FLAKK \(junto a «EL CIELO» ft\. Kali Uchis\)$/, 'love love FLAKK era (alongside "EL CIELO" ft. Kali Uchis)');
  };

  const clampedProgress = Math.min(1, Math.max(0, playProgress));

  return (
    <section
      id="colaboraciones"
      className="relative bg-[var(--era-bg)] era-morph py-24 lg:py-32"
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
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-[var(--radius-pill)] bg-[var(--era-surface)] era-morph border border-[var(--border-subtle)] self-start lg:self-auto"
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
                      ? 'text-[var(--era-ink-on-accent)]'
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
                      className="absolute inset-0 rounded-[var(--radius-pill)] bg-[var(--era-accent)] era-morph"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Editorial Vinyl Liner-Notes Layout */}
        <div className="mt-10 space-y-14">
          <AnimatePresence mode="popLayout">
            {showProduction && (
              <motion.div
                key="liner-production"
                layout={!prefersReducedMotion}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.3,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-secondary)]">
                    <Sliders className="w-4 h-4 text-[var(--era-accent)] shrink-0" aria-hidden="true" />
                    <span>
                      {lang === 'es'
                        ? 'Producción y arquitectura sonora'
                        : 'Production and sonic architecture'}
                    </span>
                  </span>
                  <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                    {String(productionCollabs.length).padStart(2, '0')}
                  </span>
                </div>

                {/* 2-Column Featured Horizontal Split with Hairline Rules */}
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
                  {productionCollabs.map((collab, idx) => (
                    <article
                      key={collab.id}
                      className={`py-8 sm:py-10 flex flex-col justify-between gap-7 min-w-0 ${
                        idx === 0 ? 'lg:pr-10 xl:pr-12' : 'lg:pl-10 xl:pl-12'
                      }`}
                    >
                      <div className="min-w-0">
                        <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[var(--ink-primary)] leading-tight">
                          {collab.name}
                        </h3>

                        <p className="mt-2 font-serif-editorial italic text-xl sm:text-2xl text-[var(--era-accent)] leading-snug">
                          {collab.role[lang]}
                        </p>

                        <p className="mt-4 text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed max-w-xl">
                          {collab.note[lang]}
                        </p>
                      </div>

                      <div className="pt-2">
                        <p className="text-xs font-medium text-[var(--ink-muted)] mb-2">
                          {lang === 'es' ? 'Créditos destacados' : 'Selected credits'}
                        </p>
                        <ul className="border-t border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
                          {collab.featuredTracks.map((track, trackIdx) => (
                            <li
                              key={track}
                              className="flex items-center justify-between gap-3 py-2.5 text-sm text-[var(--ink-primary)]"
                            >
                              <span className="inline-flex items-center gap-2.5 min-w-0">
                                <Music2
                                  className="w-3.5 h-3.5 shrink-0 text-[var(--era-accent)]"
                                  aria-hidden="true"
                                />
                                <span className="truncate">{track}</span>
                              </span>
                              <span className="tabular-nums text-xs text-[var(--ink-muted)] shrink-0">
                                {String(trackIdx + 1).padStart(2, '0')}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  ))}
                </div>
              </motion.div>
            )}

            {showVocals && (
              <motion.div
                key="liner-vocals"
                layout={!prefersReducedMotion}
                initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.3,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
                  <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-secondary)]">
                    <Mic2 className="w-4 h-4 text-[var(--era-accent)] shrink-0" aria-hidden="true" />
                    <span>{lang === 'es' ? 'Voces invitadas' : 'Featured voices'}</span>
                  </span>
                  <span className="tabular-nums text-xs text-[var(--ink-muted)]">
                    {String(vocalCollabs.length).padStart(2, '0')}
                  </span>
                </div>

                {/* 2-Column Hairline-Ruled Editorial Liner-Notes Ledger */}
                <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-10 lg:gap-x-14">
                  {vocalCollabs.map((collab, idx) => (
                    <article
                      key={collab.id}
                      className="py-6 sm:py-7 border-b border-[var(--border-subtle)] flex flex-col justify-between gap-4 min-w-0"
                    >
                      <div className="min-w-0">
                        <div className="flex items-baseline justify-between gap-4">
                          <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-primary)] leading-tight min-w-0">
                            {collab.name}
                          </h3>
                          <span className="tabular-nums text-xs text-[var(--ink-muted)] shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        <p className="mt-1.5 font-serif-editorial italic text-lg sm:text-xl text-[var(--era-accent)] leading-snug">
                          {collab.role[lang]}
                        </p>

                        <p className="mt-3 text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                          {collab.note[lang]}
                        </p>
                      </div>

                      <ul className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                        {collab.featuredTracks.map((track) => (
                          <li
                            key={track}
                            className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-primary)] leading-snug"
                          >
                            <Music2
                              className="w-3.5 h-3.5 shrink-0 text-[var(--ink-muted)]"
                              aria-hidden="true"
                            />
                            <span>{track}</span>
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Part B: Himnos esenciales — Interactive Preview Ledger */}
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
              const isPlaying = playingTrackId === track.id;
              const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(
                `Rels B ${track.title}`,
              )}`;

              return (
                <div
                  key={track.id}
                  className={`relative group grid grid-cols-[auto_minmax(0,1fr)_auto] lg:grid-cols-[2.5rem_3rem_2.75rem_minmax(0,1.25fr)_4.25rem_minmax(0,0.9fr)_minmax(0,1.55fr)_auto] gap-x-4 sm:gap-x-5 gap-y-2.5 items-center py-4 sm:py-5 px-2 sm:px-4 border-b border-[var(--border-subtle)] era-morph ${
                    isPlaying
                      ? 'bg-[var(--era-surface)]'
                      : 'hover:bg-[var(--era-surface)]'
                  }`}
                >
                  {/* 01..06 index (desktop) */}
                  <span
                    className="hidden lg:block tabular-nums font-display text-sm font-semibold"
                    style={{ color: isPlaying ? track.accentColor : 'var(--ink-muted)' }}
                  >
                    {indexLabel}
                  </span>

                  {/* Official single cover artwork (mobile groups cover + play cleanly) */}
                  <div className="flex items-center gap-3 lg:contents">
                    <img
                      src={track.coverImage}
                      alt={`${track.title} — Rels B`}
                      loading="lazy"
                      className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[var(--border-subtle)]"
                    />

                    {/* Interactive Play / Pause 30-second official preview button */}
                    <button
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      aria-pressed={isPlaying}
                      aria-label={
                        isPlaying
                          ? lang === 'es'
                            ? `Pausar preview de ${track.title}`
                            : `Pause preview of ${track.title}`
                          : lang === 'es'
                            ? `Reproducir preview oficial de ${track.title}`
                            : `Play official preview of ${track.title}`
                      }
                      className={`w-11 h-11 rounded-full border inline-flex items-center justify-center shrink-0 transition-[background-color,border-color,color,transform] duration-200 cursor-pointer ${
                        isPlaying
                          ? 'border-transparent text-[var(--ink-dark)]'
                          : 'bg-[var(--era-bg)] border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--border-warm)]'
                      }`}
                      style={
                        isPlaying
                          ? { backgroundColor: track.accentColor }
                          : undefined
                      }
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 shrink-0" />
                      ) : (
                        <Play className="w-4 h-4 shrink-0 translate-x-[1px]" />
                      )}
                    </button>
                  </div>

                  {/* Track title & optional featuring */}
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="lg:hidden tabular-nums font-display text-xs font-semibold text-[var(--ink-muted)] shrink-0">
                        {indexLabel}
                      </span>
                      <p className="font-display text-lg sm:text-xl font-bold text-[var(--ink-primary)] leading-snug truncate">
                        {track.title}
                      </p>
                    </div>
                    {track.featuring && (
                      <p
                        className="text-xs sm:text-sm mt-0.5 truncate"
                        style={{ color: isPlaying ? track.accentColor : 'var(--era-accent)' }}
                      >
                        {localizeFeaturing(track.featuring)}
                      </p>
                    )}
                    {/* Compact mobile metadata */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 lg:hidden text-xs text-[var(--ink-muted)]">
                      <span className="tabular-nums">{track.year}</span>
                      <span>{localizeProject(track.project)}</span>
                    </div>
                  </div>

                  {/* Year (desktop column) */}
                  <span className="hidden lg:block tabular-nums text-sm text-[var(--ink-secondary)]">
                    {track.year}
                  </span>

                  {/* Project (desktop column) */}
                  <span className="hidden lg:block text-sm text-[var(--ink-secondary)] truncate">
                    {localizeProject(track.project)}
                  </span>

                  {/* Editorial note */}
                  <p className="col-span-3 lg:col-span-1 text-sm text-[var(--ink-muted)] leading-relaxed">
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
                    className="row-start-1 col-start-3 lg:row-auto lg:col-auto justify-self-end w-11 h-11 rounded-full border border-[var(--border-subtle)] group-hover:border-[var(--border-warm)] text-[var(--ink-secondary)] hover:text-[var(--era-accent)] inline-flex items-center justify-center transition-colors duration-200"
                  >
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </a>

                  {/* Sleek thin bottom progress bar while active track is playing */}
                  {isPlaying && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[var(--border-subtle)] overflow-hidden"
                    >
                      <div
                        className="h-full w-full origin-left transition-transform duration-150 ease-linear"
                        style={{
                          backgroundColor: track.accentColor,
                          transform: `scaleX(${clampedProgress})`,
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
