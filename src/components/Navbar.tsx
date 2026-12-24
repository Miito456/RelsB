import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Volume2, Menu, X } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/artistData';
import { RollingText } from './EditorialMotion';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  isSoundPlaying: boolean;
  onToggleSound: () => void;
  activeSection: string;
  activeAlbumTitle: string;
  isLightSection: boolean;
}

const NAV_ITEMS = [
  { id: 'tour', key: 'tour' as const },
  { id: 'tienda', key: 'shop' as const },
  { id: 'biografia', key: 'origins' as const },
  { id: 'hazanas', key: 'achievements' as const },
  { id: 'discografia', key: 'chronology' as const },
  { id: 'colaboraciones', key: 'collaborators' as const },
];

export function Navbar({
  lang,
  onToggleLang,
  isSoundPlaying,
  onToggleSound,
  activeSection,
  activeAlbumTitle,
  isLightSection,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => {
      const isScrolled = window.scrollY > 80;
      setScrolled(isScrolled);
      if (!isScrolled) setMobileOpen(false);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const fgPrimary = isLightSection ? 'var(--ink-dark)' : 'var(--ink-primary)';
  const fgSecondary = isLightSection ? 'var(--ink-dark-secondary)' : 'var(--ink-secondary)';
  const navBg = isLightSection
    ? 'rgba(255, 255, 255, 0.14)'
    : 'rgba(5, 5, 5, 0.16)';

  return (
    <header
      aria-hidden={!scrolled}
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        backgroundColor: navBg,
        backdropFilter: scrolled ? 'blur(10px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(10px)' : 'none',
        borderBottom: 'none',
        transform: scrolled ? 'translateY(0)' : 'translateY(-100%)',
        opacity: scrolled ? 1 : 0,
        pointerEvents: scrolled ? 'auto' : 'none',
        transitionProperty: 'transform, opacity, background-color, color',
        transitionDuration: '420ms',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <motion.div
        aria-hidden="true"
        className="h-[2px] origin-left era-morph"
        style={{
          scaleX,
          backgroundColor: isLightSection ? 'var(--ink-dark)' : 'var(--era-accent)',
        }}
      />

      <div
        className="site-container flex items-center justify-between py-3.5"
        style={{
          textShadow: isLightSection ? 'none' : '0 1px 12px rgba(5, 5, 5, 0.55)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group font-display text-lg font-extrabold tracking-[-0.03em] shrink-0"
            style={{ color: fgPrimary }}
          >
            <RollingText text="RELS B" hoverItalic={false} />
          </a>

          {activeSection === 'discografia' && (
            <span
              className="hidden md:inline-flex items-center gap-2 text-xs font-medium truncate"
              style={{ color: fgSecondary }}
            >
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--era-accent)' }}
              />
              <span className="truncate">{activeAlbumTitle}</span>
            </span>
          )}
        </div>

        {/* Clean 6-Chapter Desktop Navigation */}
        <nav
          aria-label={lang === 'es' ? 'Navegación principal' : 'Primary navigation'}
          className="hidden lg:flex items-center gap-6 xl:gap-8"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="group relative py-2 text-sm font-medium transition-colors duration-200 cursor-pointer"
                style={{
                  color: isActive
                    ? isLightSection
                      ? 'var(--ink-dark)'
                      : 'var(--era-accent)'
                    : fgSecondary,
                }}
              >
                <RollingText text={UI_COPY.nav[item.key][lang]} hoverItalic />
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute left-0 right-0 bottom-0 h-[1.5px] rounded-full"
                    style={{
                      backgroundColor: isLightSection ? 'var(--ink-dark)' : 'var(--era-accent)',
                    }}
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Minimal Right Controls */}
        <div className="flex items-center gap-2">
          <AnimatePresence>
            {isSoundPlaying && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.2 }}
                onClick={onToggleSound}
                aria-label={lang === 'es' ? 'Detener audio' : 'Stop audio'}
                className="inline-flex items-center gap-2 rounded-full min-h-[44px] px-4 text-xs font-semibold border interactive-lift cursor-pointer"
                style={{
                  backgroundColor: isLightSection ? 'var(--ink-dark)' : 'var(--era-surface)',
                  borderColor: isLightSection ? 'var(--ink-dark)' : 'var(--era-accent)',
                  color: isLightSection ? 'var(--ink-primary)' : 'var(--era-accent)',
                }}
              >
                <Volume2 className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{UI_COPY.nav.soundOn[lang]}</span>
              </motion.button>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'es' ? 'Cambiar idioma a inglés' : 'Switch language to Spanish'}
            className="inline-flex items-center justify-center rounded-full min-h-[44px] px-3.5 text-xs font-semibold border interactive-lift cursor-pointer tabular-nums"
            style={{
              backgroundColor: 'transparent',
              borderColor: isLightSection ? 'var(--border-dark-strong)' : 'var(--border-subtle)',
              color: fgPrimary,
            }}
          >
            {lang === 'es' ? 'ES / EN' : 'EN / ES'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={
              mobileOpen
                ? lang === 'es'
                  ? 'Cerrar menú'
                  : 'Close menu'
                : lang === 'es'
                  ? 'Abrir menú'
                  : 'Open menu'
            }
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border cursor-pointer"
            style={{
              borderColor: isLightSection ? 'var(--border-dark-strong)' : 'var(--border-subtle)',
              color: fgPrimary,
            }}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            aria-label={lang === 'es' ? 'Menú móvil' : 'Mobile menu'}
            className="lg:hidden border-t border-white/10 era-morph max-h-[calc(100svh-64px)] overflow-y-auto"
            style={{
              backgroundColor: 'rgba(5, 5, 5, 0.92)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
            }}
          >
            <div className="site-container py-5 flex flex-col gap-2">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className="text-left min-h-[44px] py-2 font-display text-xl font-bold cursor-pointer"
                  style={{
                    color: activeSection === item.id ? 'var(--era-accent)' : 'var(--ink-primary)',
                  }}
                >
                  {UI_COPY.nav[item.key][lang]}
                </button>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
