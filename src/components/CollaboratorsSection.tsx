import { useMemo, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion';
import { ArrowUpRight, Music2, Pause, Play } from 'lucide-react';
import {
  COLLABORATORS,
  ESSENTIAL_TRACKS,
  UI_COPY,
  type CollaboratorItem,
  type EssentialTrack,
  type Lang,
} from '../data/artistData';
import {
  MaskedKineticHeading,
  ScrollAppearText,
} from './EditorialMotion';

export interface CollaboratorsSectionProps {
  lang: Lang;
  playingTrackId: string | null;
  playProgress: number;
  onPlayTrack: (track: EssentialTrack) => void;
}

type CategoryFilter = 'all' | CollaboratorItem['category'];

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
    [lang]
  );

  const visibleCollaborators = useMemo(() => {
    if (categoryFilter === 'all') return COLLABORATORS;
    return COLLABORATORS.filter((item) => item.category === categoryFilter);
  }, [categoryFilter]);

  const localizeCategory = (category: CollaboratorItem['category']) => {
    if (lang === 'es') return category;
    return category === 'Producción' ? 'Production' : 'Vocals';
  };

  const localizeProject = (project: string) => {
    if (lang === 'en' && project === 'Sencillo') return 'Single';
    return project;
  };

  const localizeFeaturing = (featuring?: string) => {
    if (!featuring || lang === 'es') return featuring;
    return featuring.replace(
      /^Era love love FLAKK \(junto a «EL CIELO» ft\. Kali Uchis\)$/,
      'love love FLAKK era (alongside "EL CIELO" ft. Kali Uchis)'
    );
  };

  const clampedProgress = Math.min(1, Math.max(0, playProgress));

  return (
    <section
      id="colaboraciones"
      data-theme="dark"
      className="relative bg-transparent text-[var(--page-ink)] py-24 lg:py-36"
    >
      <div className="site-container relative z-10">
        {/* Header + Understated Underline Category Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10">
          <div className="max-w-2xl min-w-0 py-1">
            <MaskedKineticHeading
              as="h2"
              text={UI_COPY.collaborators.heading[lang]}
              className="m-0 font-display font-extrabold tracking-[-0.03em] leading-[1.04] text-[var(--page-ink)] min-w-0 break-words"
              style={{
                fontSize: 'clamp(2.1rem, 4.4vw, 3.6rem)',
                overflowWrap: 'break-word',
              }}
            />
            <ScrollAppearText shiftY={18}>
              <p className="mt-4 text-base sm:text-lg text-[var(--page-ink-secondary)] leading-relaxed">
                {UI_COPY.collaborators.intro[lang]}
              </p>
            </ScrollAppearText>
          </div>

          <div
            role="tablist"
            aria-label={
              lang === 'es'
                ? 'Filtrar colaboradores por categoría'
                : 'Filter collaborators by category'
            }
            className="flex flex-wrap items-center gap-x-7 sm:gap-x-9 gap-y-2 border-b border-[var(--page-border)] self-start lg:self-auto"
          >
            {categoryTabs.map((tab) => {
              const isActive = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`relative min-h-[44px] py-2.5 text-sm font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--page-ink)] ${
                    isActive
                      ? 'text-[var(--page-ink)]'
                      : 'text-[var(--page-ink-muted)] hover:text-[var(--page-ink)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="collab-category-underline"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 34 }
                      }
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-[var(--page-ink)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Edge-to-Edge Interactive Hairline Credits Index — ZERO boxed cards */}
        <div className="border-t border-[var(--page-border)]">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleCollaborators.map((collab, idx) => (
              <motion.article
                key={collab.id}
                layout={!prefersReducedMotion}
                initial={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                exit={
                  prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.48,
                  delay: prefersReducedMotion ? 0 : Math.min(idx * 0.045, 0.27),
                  ease: EASE_EXPO,
                }}
                className="group row-invert-sweep grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.82fr)_minmax(0,1.25fr)] gap-y-4 lg:gap-x-10 xl:gap-x-12 items-start py-7 sm:py-9 px-3 sm:px-4 -mx-3 sm:-mx-4 border-b border-[var(--page-border)] transition-colors duration-300"
              >
                {/* Name with NOTHIN' vertical rolling slot hover & full-row inversion */}
                <div className="flex items-center gap-4 min-w-0">
                  <span className="tabular-nums text-xs font-medium text-[var(--page-ink-muted)] group-hover:text-[var(--page-bg)]/65 transition-colors duration-300 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3
                    className={`m-0 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] leading-tight text-[var(--page-ink)] group-hover:text-[var(--page-bg)] transition-[color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] min-w-0 break-words ${
                      prefersReducedMotion ? '' : 'group-hover:translate-x-2'
                    }`}
                    style={{ overflowWrap: 'break-word' }}
                  >
                    {collab.name}
                  </h3>
                </div>

                {/* Role in editorial italic serif + quiet category label */}
                <div className="min-w-0">
                  <p className="m-0 font-serif-editorial italic text-xl sm:text-2xl text-[var(--page-ink-secondary)] group-hover:text-[var(--page-bg)]/85 transition-colors duration-300 leading-snug">
                    {collab.role[lang]}
                  </p>
                  <p className="m-0 mt-1 text-xs text-[var(--page-ink-muted)] group-hover:text-[var(--page-bg)]/65 transition-colors duration-300">
                    {localizeCategory(collab.category)}
                  </p>
                </div>

                {/* Editorial Note + Featured Tracks cleanly aligned on right */}
                <div className="min-w-0 flex flex-col gap-3.5">
                  <p className="m-0 text-sm sm:text-[15px] text-[var(--page-ink-secondary)] group-hover:text-[var(--page-bg)]/85 transition-colors duration-300 leading-relaxed">
                    {collab.note[lang]}
                  </p>

                  <ul className="list-none p-0 m-0 flex flex-wrap items-center gap-x-5 gap-y-1.5">
                    {collab.featuredTracks.map((track) => (
                      <li
                        key={track}
                        className="inline-flex items-center gap-1.5 text-sm text-[var(--page-ink)] group-hover:text-[var(--page-bg)] transition-colors duration-300 leading-snug"
                      >
                        <Music2
                          className="w-3.5 h-3.5 shrink-0 text-[var(--page-ink-muted)] group-hover:text-[var(--page-bg)]/70 transition-colors duration-300"
                          aria-hidden="true"
                        />
                        <span>{track}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {/* Himnos con escucha directa — Playable Hairline Rows with Full-Color Square Art */}
        <div className="mt-20 lg:mt-28 pt-16 border-t border-[var(--page-border)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h3
              className="m-0 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] leading-[1.08] text-[var(--page-ink)] min-w-0 break-words"
              style={{ overflowWrap: 'break-word' }}
            >
              {UI_COPY.collaborators.essentialsHeading[lang]}
            </h3>
            <span className="tabular-nums text-sm text-[var(--page-ink-muted)]">
              {lang === 'es' ? '06 piezas fundamentales' : '06 essential records'}
            </span>
          </div>

          <div className="border-t border-[var(--page-border)]">
            {ESSENTIAL_TRACKS.map((track, idx) => {
              const indexLabel = String(idx + 1).padStart(2, '0');
              const isPlaying = playingTrackId === track.id;
              const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(
                `Rels B ${track.title}`
              )}`;

              return (
                <motion.div
                  key={track.id}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 18 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.5,
                    delay: prefersReducedMotion ? 0 : idx * 0.055,
                    ease: EASE_EXPO,
                  }}
                  className={`relative group grid grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] lg:grid-cols-[2.25rem_3rem_2.75rem_minmax(0,1.25fr)_4.25rem_minmax(0,0.9fr)_minmax(0,1.55fr)_auto] gap-x-4 sm:gap-x-5 gap-y-2.5 items-center py-4 sm:py-5 border-b border-[var(--page-border)] transition-colors duration-200 ${
                    isPlaying
                      ? 'bg-[var(--bg-elevated)]'
                      : 'hover:bg-[var(--page-surface)]'
                  }`}
                >
                  {/* 01..06 index (desktop) */}
                  <span
                    className="hidden lg:block tabular-nums font-display text-sm font-semibold"
                    style={{
                      color: isPlaying
                        ? 'var(--page-ink)'
                        : 'var(--page-ink-muted)',
                    }}
                  >
                    {indexLabel}
                  </span>

                  {/* Official full-color square single cover + 44x44 Play/Pause button */}
                  <div className="flex items-center gap-3 lg:contents">
                    <img
                      src={track.coverImage}
                      alt={`${track.title} — Rels B`}
                      loading="lazy"
                      decoding="async"
                      className={`w-12 h-12 rounded-[4px] object-cover shrink-0 border border-[var(--page-border)] ${
                        prefersReducedMotion
                          ? ''
                          : 'transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-hover:-rotate-2'
                      }`}
                    />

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
                      className={`w-11 h-11 rounded-full border inline-flex items-center justify-center shrink-0 transition-[background-color,border-color,color,transform] duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--page-ink)] ${
                        isPlaying
                          ? 'bg-[var(--page-ink)] border-transparent text-[var(--ink-dark)]'
                          : 'bg-transparent border-[var(--page-border)] text-[var(--page-ink)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-obsidian)]'
                      }`}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <Play
                          className="w-4 h-4 shrink-0 translate-x-[1px]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </div>

                  {/* Track title & optional featuring */}
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="lg:hidden tabular-nums font-display text-xs font-semibold text-[var(--page-ink-muted)] shrink-0">
                        {indexLabel}
                      </span>
                      <p className="m-0 font-display text-lg sm:text-xl font-bold text-[var(--page-ink)] leading-snug truncate">
                        {track.title}
                      </p>
                    </div>
                    {track.featuring && (
                      <p className="m-0 text-xs sm:text-sm mt-0.5 truncate text-[var(--page-ink-secondary)]">
                        {localizeFeaturing(track.featuring)}
                      </p>
                    )}
                    {/* Compact mobile metadata */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 lg:hidden text-xs text-[var(--page-ink-muted)]">
                      <span className="tabular-nums">{track.year}</span>
                      <span>{localizeProject(track.project)}</span>
                    </div>
                  </div>

                  {/* Year (desktop) */}
                  <span className="hidden lg:block tabular-nums text-sm text-[var(--page-ink-secondary)]">
                    {track.year}
                  </span>

                  {/* Project (desktop) */}
                  <span className="hidden lg:block text-sm text-[var(--page-ink-secondary)] truncate">
                    {localizeProject(track.project)}
                  </span>

                  {/* Editorial note */}
                  <p className="m-0 col-span-3 lg:col-span-1 text-sm text-[var(--page-ink-muted)] leading-relaxed">
                    {track.note[lang]}
                  </p>

                  {/* Direct Spotify link */}
                  <a
                    href={spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      lang === 'es'
                        ? `Escuchar ${track.title} en Spotify`
                        : `Listen to ${track.title} on Spotify`
                    }
                    className="row-start-1 col-start-3 lg:row-auto lg:col-auto justify-self-end w-11 h-11 rounded-full border border-[var(--page-border)] group-hover:border-[var(--border-strong)] group-hover:bg-[var(--page-ink)] text-[var(--page-ink-secondary)] group-hover:text-[var(--page-bg)] inline-flex items-center justify-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--page-ink)]"
                  >
                    <span className="arrow-shoot w-4 h-4">
                      <ArrowUpRight className="arrow-shoot-a w-4 h-4 shrink-0" aria-hidden="true" />
                      <ArrowUpRight className="arrow-shoot-b w-4 h-4 shrink-0" aria-hidden="true" />
                    </span>
                  </a>

                  {/* Live scaleX(playProgress) underline bar */}
                  {isPlaying && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[var(--page-border)] overflow-hidden"
                    >
                      <div
                        className="h-full w-full origin-left bg-[var(--page-ink)] transition-transform duration-150 ease-linear"
                        style={{
                          transform: `scaleX(${clampedProgress})`,
                        }}
                      />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
