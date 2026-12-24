import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import {
  OFFICIAL_SHOP_ITEMS,
  UI_COPY,
  type Lang,
  type OfficialShopItem,
} from '../data/artistData';
import {
  MaskedKineticHeading,
  ScrollAppearText,
} from './EditorialMotion';

type ShopFilter = 'all' | OfficialShopItem['category'];

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function formatPriceEur(price: number, lang: Lang): string {
  return lang === 'es'
    ? `${price.toFixed(2).replace('.', ',')} €`
    : `€${price.toFixed(2)}`;
}

export function ShopSection({ lang }: { lang: Lang }) {
  const [filter, setFilter] = useState<ShopFilter>('all');

  const tabs: { id: ShopFilter; label: string }[] = useMemo(
    () => [
      { id: 'all', label: lang === 'es' ? 'Todos' : 'All' },
      { id: 'Vinilos', label: lang === 'es' ? 'Vinilos' : 'Vinyl' },
      { id: 'Ropa', label: lang === 'es' ? 'Ropa' : 'Apparel' },
    ],
    [lang]
  );

  const visibleItems = useMemo(() => {
    if (filter === 'all') return OFFICIAL_SHOP_ITEMS;
    return OFFICIAL_SHOP_ITEMS.filter((item) => item.category === filter);
  }, [filter]);

  return (
    <section
      id="tienda"
      data-theme="dark"
      data-nav-theme="dark"
      className="relative bg-[#050505] text-[var(--page-ink)] py-24 lg:py-36"
    >
      <div className="site-container relative z-10">
        {/* Header + Underline Category Filter Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12">
          <div className="max-w-2xl min-w-0 py-1">
            <MaskedKineticHeading
              as="h2"
              text={UI_COPY.shop.heading[lang]}
              className="m-0 font-display font-extrabold tracking-[-0.03em] leading-[1.02] text-[var(--page-ink)] min-w-0 break-words"
              style={{
                fontSize: 'clamp(2.25rem, 4.8vw, 4rem)',
                overflowWrap: 'break-word',
              }}
            />
            <ScrollAppearText shiftY={18}>
              <p className="mt-4 text-base sm:text-lg text-[var(--page-ink-secondary)] leading-relaxed">
                {UI_COPY.shop.intro[lang]}
              </p>
            </ScrollAppearText>
          </div>

          <div
            role="tablist"
            aria-label={
              lang === 'es'
                ? 'Filtrar artículos de la tienda'
                : 'Filter store items'
            }
            className="flex flex-wrap items-center gap-x-7 sm:gap-x-9 gap-y-2 border-b border-white/15 self-start lg:self-auto"
          >
            {tabs.map((tab) => {
              const isActive = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.id)}
                  className={`relative min-h-[44px] py-2.5 text-sm font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--page-ink)] ${
                    isActive
                      ? 'text-[var(--page-ink)]'
                      : 'text-[var(--page-ink-muted)] hover:text-[var(--page-ink)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="shop-category-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-[var(--page-ink)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Open Editorial Lookbook Grid — Transparent Cutouts Floating Over Soft Studio Spotlights */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-10 gap-y-14 lg:gap-y-16">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleItems.map((item, idx) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.48,
                  delay: Math.min(idx * 0.05, 0.25),
                  ease: EASE_EXPO,
                }}
                className="group flex flex-col gap-5 min-w-0"
              >
                {/* Borderless Studio Spotlight Stage */}
                <a
                  href={item.buyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${item.title} — ${lang === 'es' ? 'Comprar en tienda oficial' : 'Buy at official store'}`}
                  className="relative flex items-center justify-center aspect-[5/4] w-full overflow-hidden rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 54%, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.025) 48%, transparent 72%)',
                  }}
                >
                  <img
                    src={item.image}
                    alt={`${item.title} — ${item.subtitle[lang]}`}
                    loading="lazy"
                    decoding="async"
                    className="w-[82%] h-[82%] object-contain transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] group-hover:-translate-y-1.5 drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
                  />

                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3.5 right-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#ffffff] text-[#050505] text-xs font-semibold opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  >
                    <span>{lang === 'es' ? 'Comprar' : 'Shop'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                  </span>
                </a>

                {/* Minimalist Editorial Product Caption & Outbound Store Links */}
                <div className="flex flex-col gap-3 min-w-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3
                      className="m-0 font-display text-xl sm:text-[1.35rem] font-bold tracking-[-0.02em] leading-snug text-[#ffffff] min-w-0 break-words"
                      style={{ overflowWrap: 'break-word' }}
                    >
                      {item.title}
                    </h3>
                    <span className="tabular-nums text-sm sm:text-base font-semibold text-[#ffffff] shrink-0">
                      {formatPriceEur(item.priceEur, lang)}
                    </span>
                  </div>

                  <p className="m-0 font-serif-editorial italic text-lg text-[#b8b8b8] leading-tight">
                    {item.subtitle[lang]}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {item.buyMexicoUrl ? (
                      <>
                        <a
                          href={item.buyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/btn inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-white/25 hover:border-white hover:bg-[#ffffff] hover:text-[#050505] text-xs font-semibold text-[#ffffff] transition-colors duration-200 interactive-lift"
                        >
                          <span>{lang === 'es' ? 'Global / ES' : 'Global / ES'}</span>
                          <span className="arrow-shoot w-3.5 h-3.5">
                            <ArrowUpRight className="arrow-shoot-a w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <ArrowUpRight className="arrow-shoot-b w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </span>
                        </a>
                        <a
                          href={item.buyMexicoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group/btn inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-white/25 hover:border-white hover:bg-[#ffffff] hover:text-[#050505] text-xs font-semibold text-[#ffffff] transition-colors duration-200 interactive-lift"
                        >
                          <span>{lang === 'es' ? 'México' : 'Mexico'}</span>
                          <span className="arrow-shoot w-3.5 h-3.5">
                            <ArrowUpRight className="arrow-shoot-a w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <ArrowUpRight className="arrow-shoot-b w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </span>
                        </a>
                      </>
                    ) : (
                      <a
                        href={item.buyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/btn inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-full border border-white/25 hover:border-white hover:bg-[#ffffff] hover:text-[#050505] text-xs font-semibold text-[#ffffff] transition-colors duration-200 interactive-lift"
                      >
                        <span>{lang === 'es' ? 'Comprar' : 'Shop'}</span>
                        <span className="arrow-shoot w-3.5 h-3.5">
                          <ArrowUpRight className="arrow-shoot-a w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <ArrowUpRight className="arrow-shoot-b w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </span>
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {/* Outbound Official Store Footer Link */}
        <div className="mt-16 flex justify-end">
          <a
            href="https://flakkteam.com/shop/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 text-sm font-semibold text-[#ffffff] hover:opacity-75 transition-opacity duration-200"
          >
            <span>{UI_COPY.shop.officialLink[lang]}</span>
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
