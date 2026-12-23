import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { OFFICIAL_LINKS, UI_COPY, type Lang } from '../data/artistData';
import { RollingText, ScrollAppearText } from './EditorialMotion';

const CHAPTERS = [
  { id: 'biografia', key: 'origins' as const },
  { id: 'discografia', key: 'chronology' as const },
  { id: 'hazanas', key: 'achievements' as const },
  { id: 'colaboraciones', key: 'collaborators' as const },
];

const MASTHEAD_CHARS = ['R', 'E', 'L', 'S', '\u00A0', 'B'];

function formatPalmaTime(): string {
  try {
    return new Intl.DateTimeFormat('es-ES', {
      timeZone: 'Europe/Madrid',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '00:00:00';
  }
}

export function Footer({ lang }: { lang: Lang }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const curtainRef = useRef<HTMLDivElement>(null);
  const mastheadRef = useRef<HTMLDivElement>(null);
  const topBtnRef = useRef<HTMLButtonElement>(null);

  const [palmaTime, setPalmaTime] = useState<string>(() => formatPalmaTime());

  useEffect(() => {
    const id = window.setInterval(() => {
      setPalmaTime(formatPalmaTime());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const { scrollYProgress: curtainProgress } = useScroll({
    target: curtainRef,
    offset: ['start end', 'end end'],
  });

  const { scrollYProgress: mastheadProgress } = useScroll({
    target: mastheadRef,
    offset: ['start end', 'end 92%'],
  });

  const imageScale = useTransform(
    curtainProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1.11, 1]
  );

  const imageOpacity = useTransform(
    curtainProgress,
    [0, 0.72, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.35, 0.94, 1]
  );

  const mastheadY = useTransform(
    mastheadProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['34%', '0%']
  );

  const mastheadOpacity = useTransform(
    mastheadProgress,
    [0, 0.55, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.22, 0.85, 1]
  );

  // Magnetic subtle pull on "Volver arriba" circular control
  const magX = useMotionValue(0);
  const magY = useMotionValue(0);
  const smoothMagX = useSpring(magX, { stiffness: 260, damping: 20 });
  const smoothMagY = useSpring(magY, { stiffness: 260, damping: 20 });

  const handleMagneticMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (prefersReducedMotion || !topBtnRef.current) return;
    const rect = topBtnRef.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    magX.set(dx * 0.24);
    magY.set(dy * 0.24);
  };

  const handleMagneticReset = () => {
    magX.set(0);
    magY.set(0);
  };

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer
      data-theme="dark"
      className="relative z-10 theme-surface-dark overflow-x-clip"
    >
      {/* Emotional Peak-End Closing Curtain — Real Concert Photo ("gracias x venir / os amo <3") */}
      <div
        ref={curtainRef}
        className="relative w-full min-h-[68svh] sm:min-h-[80svh] overflow-hidden bg-transparent"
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
              'linear-gradient(to bottom, var(--page-bg) 0%, color-mix(in srgb, var(--page-bg) 65%, transparent) 45%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-52"
          style={{
            background:
              'linear-gradient(to top, var(--page-bg) 0%, color-mix(in srgb, var(--page-bg) 78%, transparent) 44%, transparent 100%)',
          }}
        />
      </div>

      {/* Parisian Studio-Inspired Monumental Editorial Footer */}
      <div className="site-container pt-14 sm:pt-20 pb-14 sm:pb-20">
        {/* Top Architectural Telemetry Strip (Palma Live Clock + Archive Range) */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-10 border-b border-[var(--border-subtle)] text-xs sm:text-sm text-[var(--ink-secondary)]">
          <div className="inline-flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-[var(--ink-primary)]"
            />
            <span className="font-medium text-[var(--ink-primary)]">
              Palma de Mallorca
            </span>
            <span className="tabular-nums text-[var(--ink-muted)]">
              {palmaTime} CET
            </span>
          </div>

          <span className="font-serif-editorial italic text-base sm:text-lg text-[var(--ink-secondary)]">
            {lang === 'es'
              ? 'Archivo independiente — 2014 a 2026'
              : 'Independent archive — 2014 to 2026'}
          </span>
        </div>

        {/* Asymmetric 3-Column Interactive Studio Index (Zero Cards, Pure Monochrome Inversion) */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,0.68fr)_minmax(0,1.24fr)] gap-12 lg:gap-14 py-14 sm:py-20 border-b border-[var(--border-subtle)]">
          {/* Column 1: Editorial Closing Manifesto */}
          <ScrollAppearText shiftY={22} className="min-w-0 flex flex-col justify-between gap-8">
            <div className="flex flex-col gap-5">
              <p
                className="m-0 font-serif-editorial italic leading-[1.16] tracking-[-0.015em] text-[var(--ink-primary)]"
                style={{ fontSize: 'clamp(1.7rem, 3vw, 2.45rem)' }}
              >
                {lang === 'es'
                  ? '«De un estudio casero en Palma a cantar frente a estadios enteros sin soltar las riendas.»'
                  : '"From a home studio in Palma to entire stadiums, never letting go of creative freedom."'}
              </p>

              <p className="m-0 text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed max-w-md">
                {UI_COPY.footer.closingNote[lang]}
              </p>
            </div>

            <div className="pt-4 border-t border-[var(--border-subtle)] flex items-baseline justify-between gap-4 text-xs text-[var(--ink-muted)] tabular-nums">
              <span>Flakk Team</span>
              <span>39.5696° N, 2.6502° E</span>
            </div>
          </ScrollAppearText>

          {/* Column 2: Chapters with NOTHIN' Rolling Slot + Monochrome Inversion Hover */}
          <nav
            aria-label={UI_COPY.footer.navigate[lang]}
            className="min-w-0"
          >
            <h3 className="m-0 font-display text-sm font-bold text-[var(--ink-muted)] pb-4 border-b border-[var(--border-subtle)]">
              {UI_COPY.footer.navigate[lang]}
            </h3>
            <ul className="list-none p-0 m-0">
              {CHAPTERS.map((chapter, idx) => (
                <li
                  key={chapter.id}
                  className="border-b border-[var(--border-subtle)]"
                >
                  <button
                    type="button"
                    onClick={() => scrollTo(chapter.id)}
                    className="group row-invert-sweep w-full min-h-[54px] py-3.5 px-2.5 -mx-2.5 text-left flex items-center justify-between gap-4 text-[var(--ink-primary)] hover:text-[var(--ink-dark)] transition-colors duration-300 cursor-pointer"
                  >
                    <span className="font-display text-lg sm:text-xl font-bold tracking-[-0.015em]">
                      <RollingText text={UI_COPY.nav[chapter.key][lang]} hoverItalic />
                    </span>
                    <span className="tabular-nums text-xs text-[var(--ink-muted)] group-hover:text-[var(--ink-dark)]/70 transition-colors duration-300">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3: Official Channels with Full-Row Sweep Inversion + Diagonal Shoot-Through Arrow */}
          <div className="min-w-0">
            <h3 className="m-0 font-display text-sm font-bold text-[var(--ink-muted)] pb-4 border-b border-[var(--border-subtle)]">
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
                    className="group row-invert-sweep min-h-[54px] py-3.5 px-2.5 -mx-2.5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-center gap-4 text-[var(--ink-primary)] hover:text-[var(--ink-dark)] transition-colors duration-300"
                  >
                    <span className="font-display text-lg sm:text-xl font-bold tracking-[-0.015em] truncate">
                      <RollingText text={link.label} hoverItalic />
                    </span>
                    <span className="text-sm text-[var(--ink-muted)] group-hover:text-[var(--ink-dark)]/75 transition-colors duration-300 truncate">
                      {link.handle}
                    </span>
                    <span className="arrow-shoot w-4 h-4 shrink-0 text-[var(--ink-secondary)] group-hover:text-[var(--ink-dark)] transition-colors duration-300">
                      <ArrowUpRight className="arrow-shoot-a w-4 h-4" aria-hidden="true" />
                      <ArrowUpRight className="arrow-shoot-b w-4 h-4" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Monumental Edge-to-Edge Interactive Split-Letter Masthead ("RELS B") */}
        <div
          ref={mastheadRef}
          className="pt-12 sm:pt-16 pb-10 sm:pb-12 overflow-hidden"
        >
          <motion.div
            style={{ y: mastheadY, opacity: mastheadOpacity }}
            className="flex items-baseline justify-between select-none will-change-transform"
            aria-label="RELS B"
          >
            {MASTHEAD_CHARS.map((char, idx) =>
              char === '\u00A0' ? (
                <span key={idx} className="w-[4vw]" aria-hidden="true" />
              ) : (
                <motion.span
                  key={`${char}-${idx}`}
                  whileHover={
                    prefersReducedMotion
                      ? undefined
                      : { y: -14, skewX: -6, scale: 1.04 }
                  }
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                  className="font-display font-extrabold leading-[0.82] tracking-[-0.04em] text-[var(--ink-primary)] cursor-default inline-block will-change-transform"
                  style={{ fontSize: 'clamp(4.2rem, 16.5vw, 15rem)' }}
                >
                  {char}
                </motion.span>
              )
            )}
          </motion.div>
        </div>

        {/* Bottom Colophon + Magnetic "Volver arriba" Control */}
        <div className="pt-8 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 text-xs text-[var(--ink-muted)]">
          <p className="m-0">{UI_COPY.footer.credits[lang]}</p>

          <div className="flex items-center justify-between sm:justify-end gap-6">
            <p className="m-0 tabular-nums shrink-0">
              Daniel Heredia Vidal (1993–2026)
            </p>

            <motion.button
              ref={topBtnRef}
              type="button"
              onClick={scrollToTop}
              onMouseMove={handleMagneticMove}
              onMouseLeave={handleMagneticReset}
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: smoothMagX, y: smoothMagY }
              }
              aria-label={lang === 'es' ? 'Volver al inicio' : 'Back to top'}
              className="group inline-flex items-center gap-2.5 min-h-[44px] px-4 rounded-full border border-[var(--border-strong)] text-[var(--ink-primary)] hover:bg-[var(--ink-primary)] hover:text-[var(--ink-dark)] transition-colors duration-300 cursor-pointer shrink-0 will-change-transform"
            >
              <span className="text-xs font-semibold">
                <RollingText
                  text={lang === 'es' ? 'Arriba' : 'Top'}
                  hoverItalic={false}
                />
              </span>
              <ArrowUp
                className="w-3.5 h-3.5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </motion.button>
          </div>
        </div>
      </div>
    </footer>
  );
}
