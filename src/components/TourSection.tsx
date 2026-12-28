import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  OFFICIAL_TOUR_DATES,
  UI_COPY,
  type Lang,
  type OfficialTourDate,
} from '../data/artistData';
import {
  MaskedKineticHeading,
  ScrollAppearText,
} from './EditorialMotion';

type RegionFilter = 'all' | OfficialTourDate['region'];

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const INITIAL_ALL_COUNT = 12;

export function TourSection({ lang }: { lang: Lang }) {
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [showAllDates, setShowAllDates] = useState(false);

  const regionTabs: { id: RegionFilter; label: string }[] = useMemo(
    () => [
      { id: 'all', label: lang === 'es' ? 'Todos' : 'All' },
      { id: 'México', label: lang === 'es' ? 'México' : 'Mexico' },
      { id: 'España', label: lang === 'es' ? 'España' : 'Spain' },
      { id: 'Latinoamérica', label: lang === 'es' ? 'Latinoamérica' : 'Latin America' },
    ],
    [lang]
  );

  const filteredDates = useMemo(() => {
    if (regionFilter === 'all') return OFFICIAL_TOUR_DATES;
    return OFFICIAL_TOUR_DATES.filter((item) => item.region === regionFilter);
  }, [regionFilter]);

  const visibleDates = useMemo(() => {
    if (regionFilter !== 'all' || showAllDates) return filteredDates;
    return filteredDates.slice(0, INITIAL_ALL_COUNT);
  }, [filteredDates, regionFilter, showAllDates]);

  const hasMoreToggle =
    regionFilter === 'all' && OFFICIAL_TOUR_DATES.length > INITIAL_ALL_COUNT;

  return (
    <section
      id="tour"
      data-theme="light"
      data-nav-theme="light"
      className="relative bg-transparent text-[var(--page-ink)] py-24 lg:py-36"
    >
      <div className="site-container relative z-10">
        {/* Header + Underline Region Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10">
          <div className="max-w-2xl min-w-0 py-1">
            <MaskedKineticHeading
              as="h2"
              text={UI_COPY.tour.heading[lang]}
              className="m-0 font-display font-extrabold tracking-[-0.03em] leading-[1.02] text-[var(--page-ink)] min-w-0 break-words"
              style={{
                fontSize: 'clamp(2.25rem, 4.8vw, 4rem)',
                overflowWrap: 'break-word',
              }}
            />
            <ScrollAppearText shiftY={18}>
              <p className="mt-4 text-base sm:text-lg text-[var(--page-ink-secondary)] leading-relaxed">
                {UI_COPY.tour.intro[lang]}
              </p>
            </ScrollAppearText>
          </div>

          <div
            role="tablist"
            aria-label={
              lang === 'es'
                ? 'Filtrar fechas por región'
                : 'Filter tour dates by region'
            }
            className="flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-2 border-b border-black/15 self-start lg:self-auto"
          >
            {regionTabs.map((tab) => {
              const isActive = regionFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setRegionFilter(tab.id)}
                  className={`relative min-h-[44px] py-2.5 text-sm font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--page-ink)] ${
                    isActive
                      ? 'text-[var(--page-ink)]'
                      : 'text-[var(--page-ink-muted)] hover:text-[var(--page-ink)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="tour-region-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-[var(--page-ink)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Edge-to-Edge Architectural Itinerary Rows */}
        <div>
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleDates.map((show, idx) => {
              const isLast = idx === visibleDates.length - 1;
              const isSoldOut = show.status === 'sold_out';
              const isComingSoon = show.status === 'coming_soon';
              const actionLabel =
                show.status === 'festival'
                  ? 'Festival'
                  : 'Tickets';

              return (
                <motion.article
                  key={show.id}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{
                    duration: 0.44,
                    delay: Math.min(idx * 0.03, 0.22),
                    ease: EASE_EXPO,
                  }}
                  className={`group row-invert-sweep grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.25fr)_minmax(0,1.25fr)_auto] gap-x-4 gap-y-1 md:gap-x-8 md:gap-y-0 items-center py-5 sm:py-6 px-3 sm:px-4 -mx-3 sm:-mx-4 ${
                    isLast ? '' : 'border-b border-black/10'
                  } transition-colors duration-300`}
                >
                  {/* Column 1: Date & Year */}
                  <div className="col-start-1 md:col-start-auto min-w-0 flex items-baseline gap-3 md:flex-col md:gap-0.5">
                    <span className="tabular-nums font-display font-bold text-base sm:text-lg text-[#050505] group-hover:text-[#ffffff] transition-colors duration-300">
                      {show.dateLabel[lang]}
                    </span>
                    <span className="tabular-nums text-xs text-[#595959] group-hover:text-[#b8b8b8] transition-colors duration-300">
                      {show.year}
                    </span>
                  </div>

                  {/* Column 2: City & Country */}
                  <div className="col-start-1 md:col-start-auto min-w-0">
                    <h3
                      className="m-0 font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] leading-tight text-[#050505] group-hover:text-[#ffffff] group-hover:translate-x-1.5 transition-[color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] break-words"
                      style={{ overflowWrap: 'break-word' }}
                    >
                      {show.city}
                    </h3>
                    <p className="m-0 mt-0.5 text-xs sm:text-sm text-[#595959] group-hover:text-[#c8c8c8] transition-colors duration-300">
                      {show.country}
                    </p>
                  </div>

                  {/* Column 3: Venue */}
                  <p className="col-start-1 md:col-start-auto m-0 font-serif-editorial italic text-lg sm:text-2xl text-[#3a3a3a] group-hover:text-[#e5e5e5] transition-colors duration-300 leading-snug min-w-0">
                    {show.venue}
                  </p>

                  {/* Column 4: Outbound Ticket Button or Status */}
                  <div className="col-start-2 row-start-1 row-span-3 self-center justify-self-end md:col-start-auto md:row-start-auto md:row-span-1 shrink-0">
                    {isSoldOut ? (
                      <span className="inline-flex items-center min-h-[40px] px-2 sm:px-4 whitespace-nowrap text-xs font-semibold uppercase tracking-[0.12em] line-through text-[#595959] group-hover:text-[#b8b8b8] transition-colors duration-300">
                        Sold Out
                      </span>
                    ) : isComingSoon || !show.ticketUrl ? (
                      <span className="inline-flex items-center min-h-[40px] px-1 sm:px-2 whitespace-nowrap font-serif-editorial italic text-sm sm:text-base text-[#3a3a3a] group-hover:text-[#d4d4d4] transition-colors duration-300">
                        {lang === 'es' ? 'Próximamente' : 'Coming soon'}
                      </span>
                    ) : (
                      <a
                        href={show.ticketUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${actionLabel} — ${show.city}, ${show.venue}`}
                        className="inline-flex items-center gap-1.5 sm:gap-2 min-h-[42px] px-4 sm:px-5 whitespace-nowrap rounded-full border border-black/25 bg-transparent text-sm font-semibold text-[#050505] group-hover:border-white group-hover:bg-[#ffffff] group-hover:text-[#050505] transition-colors duration-300 interactive-lift"
                      >
                        <span>{actionLabel}</span>
                        <span className="arrow-shoot w-4 h-4">
                          <ArrowUpRight className="arrow-shoot-a w-4 h-4 shrink-0" aria-hidden="true" />
                          <ArrowUpRight className="arrow-shoot-b w-4 h-4 shrink-0" aria-hidden="true" />
                        </span>
                      </a>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Footer Controls: Expand All 30 Dates + Official flakkteam.com Link */}
        <div className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          {hasMoreToggle ? (
            <button
              type="button"
              onClick={() => setShowAllDates((prev) => !prev)}
              className="inline-flex items-center justify-center self-start min-h-[44px] px-6 rounded-full border border-black/25 hover:border-[#050505] hover:bg-[#050505] hover:text-[#ffffff] text-sm font-semibold text-[var(--page-ink)] transition-colors duration-200 cursor-pointer interactive-lift"
            >
              {showAllDates
                ? lang === 'es'
                  ? 'Mostrar menos'
                  : 'Show fewer'
                : lang === 'es'
                  ? `Ver las ${OFFICIAL_TOUR_DATES.length} fechas`
                  : `View all ${OFFICIAL_TOUR_DATES.length} dates`}
            </button>
          ) : (
            <span className="tabular-nums text-sm text-[var(--page-ink-muted)]">
              {filteredDates.length}{' '}
              {filteredDates.length === 1
                ? lang === 'es'
                  ? 'fecha confirmada'
                  : 'confirmed date'
                : lang === 'es'
                  ? 'fechas confirmadas'
                  : 'confirmed dates'}
            </span>
          )}

          <a
            href="https://flakkteam.com/tour/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[var(--page-ink)] hover:opacity-70 transition-opacity duration-200"
          >
            <span>{UI_COPY.tour.officialLink[lang]}</span>
            <span className="arrow-shoot w-4 h-4">
              <ArrowUpRight className="arrow-shoot-a w-4 h-4 shrink-0" aria-hidden="true" />
              <ArrowUpRight className="arrow-shoot-b w-4 h-4 shrink-0" aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
