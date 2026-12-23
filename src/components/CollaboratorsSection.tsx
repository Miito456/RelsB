import { useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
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
  const headerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: headerProgress } = useScroll({
    target: headerRef,
    offset: ['start end', 'end start'],
  });

  // Subtle scroll-linked kinetic header slide
  const headingX = useTransform(
    headerProgress,
    [0.05, 0.85],
    prefersReducedMotion ? [0, 0] : [-24, 20]
  );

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
      className="relative bg-[var(--bg-collabs)] text-[var(--ink-primary)] py-24 lg:py-36 border-t border-[rgba(134,205,224,0.16)]"
    >
      <div className="site-container relative z-10">
        {/* Header + Understated Underline Category Tabs */}
        <div
          ref={headerRef}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10"
        >
          <div className="max-w-2xl min-w-0 overflow-hidden py-1">
            <motion.h2
              style={{
                x: headingX,
                fontSize: 'clamp(2.1rem, 4.4vw, 3.6rem)',
                overflowWrap: 'break-word',
              }}
              className="m-0 font-display font-extrabold tracking-[-0.03em] leading-[1.04] text-[var(--ink-primary)] min-w-0 break-words will-change-transform"
            >
              {UI_COPY.collaborators.heading[lang]}
            </motion.h2>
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
            className="flex flex-wrap items-center gap-x-7 sm:gap-x-9 gap-y-2 border-b border-[var(--border-subtle)] self-start lg:self-auto"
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
                  className={`relative min-h-[44px] py-2.5 text-sm font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ink-primary)] ${
                    isActive
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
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
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-[var(--accent-sea)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Edge-to-Edge Interactive Hairline Credits Index — ZERO boxed cards */}
        <div className="border-t border-[var(--border-subtle)]">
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
                className="group grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.82fr)_minmax(0,1.25fr)] gap-y-4 lg:gap-x-10 xl:gap-x-12 items-baseline py-7 sm:py-9 border-b border-[var(--border-subtle)]"
              >
                {/* Name with subtle rightward hover glide */}
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="tabular-nums text-xs font-medium text-[var(--accent-sea)] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3
                    className={`m-0 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] leading-tight text-[var(--ink-primary)] min-w-0 break-words ${
                      prefersReducedMotion
                        ? ''
                        : 'transition-transform duration-300 ease-out group-hover:translate-x-2'
                    }`}
                    style={{ overflowWrap: 'break-word' }}
                  >
                    {collab.name}
                  </h3>
                </div>

                {/* Role in editorial italic serif + quiet category label */}
                <div className="min-w-0">
                  <p className="m-0 font-serif-editorial italic text-xl sm:text-2xl text-[var(--ink-secondary)] leading-snug">
                    {collab.role[lang]}
                  </p>
                  <p className="m-0 mt-1 text-xs text-[var(--ink-muted)]">
                    {localizeCategory(collab.category)}
                  </p>
                </div>

                {/* Editorial Note + Featured Tracks cleanly aligned on right */}
                <div className="min-w-0 flex flex-col gap-3.5">
                  <p className="m-0 text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                    {collab.note[lang]}
                  </p>

                  <ul className="list-none p-0 m-0 flex flex-wrap items-center gap-x-5 gap-y-1.5">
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
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {/* Himnos con escucha directa — Playable Hairline Rows with Full-Color Square Art */}
        <div className="mt-20 lg:mt-28 pt-16 border-t border-[var(--border-subtle)]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h3
              className="m-0 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] leading-[1.08] text-[var(--ink-primary)] min-w-0 break-words"
              style={{ overflowWrap: 'break-word' }}
            >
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
                  className={`relative group grid grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] lg:grid-cols-[2.25rem_3rem_2.75rem_minmax(0,1.25fr)_4.25rem_minmax(0,0.9fr)_minmax(0,1.55fr)_auto] gap-x-4 sm:gap-x-5 gap-y-2.5 items-center py-4 sm:py-5 border-b border-[var(--border-subtle)] transition-colors duration-200 ${
                    isPlaying
                      ? 'bg-[var(--bg-collabs-surface)]'
                      : 'hover:bg-[var(--bg-collabs-surface)]/70'
                  }`}
                >
                  {/* 01..06 index (desktop) */}
                  <span
                    className="hidden lg:block tabular-nums font-display text-sm font-semibold"
                    style={{
                      color: isPlaying
                        ? 'var(--ink-primary)'
                        : 'var(--ink-muted)',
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
                      className="w-12 h-12 rounded-[4px] object-cover shrink-0 border border-[var(--border-subtle)]"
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
                      className={`w-11 h-11 rounded-full border inline-flex items-center justify-center shrink-0 transition-[background-color,border-color,color,transform] duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)] ${
                        isPlaying
                          ? 'bg-[var(--ink-primary)] border-transparent text-[var(--ink-dark)]'
                          : 'bg-transparent border-[var(--border-subtle)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-obsidian)]'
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
                      <span className="lg:hidden tabular-nums font-display text-xs font-semibold text-[var(--ink-muted)] shrink-0">
                        {indexLabel}
                      </span>
                      <p className="m-0 font-display text-lg sm:text-xl font-bold text-[var(--ink-primary)] leading-snug truncate">
                        {track.title}
                      </p>
                    </div>
                    {track.featuring && (
                      <p className="m-0 text-xs sm:text-sm mt-0.5 truncate text-[var(--ink-secondary)]">
                        {localizeFeaturing(track.featuring)}
                      </p>
                    )}
                    {/* Compact mobile metadata */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 lg:hidden text-xs text-[var(--ink-muted)]">
                      <span className="tabular-nums">{track.year}</span>
                      <span>{localizeProject(track.project)}</span>
                    </div>
                  </div>

                  {/* Year (desktop) */}
                  <span className="hidden lg:block tabular-nums text-sm text-[var(--ink-secondary)]">
                    {track.year}
                  </span>

                  {/* Project (desktop) */}
                  <span className="hidden lg:block text-sm text-[var(--ink-secondary)] truncate">
                    {localizeProject(track.project)}
                  </span>

                  {/* Editorial note */}
                  <p className="m-0 col-span-3 lg:col-span-1 text-sm text-[var(--ink-muted)] leading-relaxed">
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
                    className="row-start-1 col-start-3 lg:row-auto lg:col-auto justify-self-end w-11 h-11 rounded-full border border-[var(--border-subtle)] group-hover:border-[var(--border-strong)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] inline-flex items-center justify-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink-primary)]"
                  >
                    <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>

                  {/* Live scaleX(playProgress) underline bar */}
                  {isPlaying && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-[var(--border-subtle)] overflow-hidden"
                    >
                      <div
                        className="h-full w-full origin-left bg-[var(--accent-sea)] transition-transform duration-150 ease-linear"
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
