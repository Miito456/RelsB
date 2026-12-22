import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Volume2, Menu, X } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/artistData';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  isSoundPlaying: boolean;
  onToggleSound: () => void;
  activeSection: string;
  activeAlbumTitle: string;
}

const NAV_ITEMS = [
  { id: 'origenes', key: 'origins' as const },
  { id: 'trayectoria', key: 'timeline' as const },
  { id: 'discografia', key: 'discography' as const },
  { id: 'colaboraciones', key: 'collaborators' as const },
  { id: 'directo', key: 'live' as const },
];

export function Navbar({
  lang,
  onToggleLang,
  isSoundPlaying,
  onToggleSound,
  activeSection,
  activeAlbumTitle,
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
      setScrolled(window.scrollY > 48);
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
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 era-morph"
      style={{
        backgroundColor: scrolled
          ? 'color-mix(in srgb, var(--era-bg) 90%, transparent)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border-subtle)' : '1px solid transparent',
      }}
    >
      {/* Dynamic album-tinted scroll progress hairline */}
      <motion.div
        aria-hidden="true"
        className="h-[2px] origin-left era-morph"
        style={{
          scaleX,
          backgroundColor: 'var(--era-accent)',
        }}
      />

      <div className="site-container flex items-center justify-between py-3.5">
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg font-extrabold tracking-[-0.03em] text-[var(--ink-primary)] interactive-lift shrink-0"
          >
            RELS B
          </a>
          <span
            className="hidden xl:inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs border era-morph truncate"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--era-surface) 82%, transparent)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-secondary)',
            }}
          >
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full shrink-0 era-morph"
              style={{ backgroundColor: 'var(--era-accent)' }}
            />
            <span className="truncate">{activeAlbumTitle}</span>
          </span>
        </div>

        {/* Streamlined 5-item Desktop Navigation */}
        <nav aria-label={lang === 'es' ? 'Navegación principal' : 'Primary navigation'} className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="relative py-2 text-sm font-medium transition-colors duration-200 cursor-pointer"
                style={{
                  color: isActive ? 'var(--era-accent)' : 'var(--ink-secondary)',
                }}
              >
                {UI_COPY.nav[item.key][lang]}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute left-0 right-0 bottom-0 h-[2px] rounded-full era-morph"
                    style={{ backgroundColor: 'var(--era-accent)' }}
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Controls: Active Audio Indicator (only when playing) + ES/EN Toggle + Mobile Drawer */}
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
                aria-label={lang === 'es' ? 'Detener reproducción de audio' : 'Stop audio playback'}
                className="inline-flex items-center gap-2 rounded-full min-h-[44px] px-4 text-xs font-semibold border interactive-lift era-morph cursor-pointer"
                style={{
                  backgroundColor: 'var(--era-surface)',
                  borderColor: 'var(--era-accent)',
                  color: 'var(--era-accent)',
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
            className="inline-flex items-center justify-center rounded-full min-h-[44px] px-4 text-xs font-semibold border interactive-lift era-morph cursor-pointer tabular-nums"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--era-surface) 80%, transparent)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-primary)',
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
              backgroundColor: 'var(--era-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-primary)',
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
            className="lg:hidden border-t era-morph"
            style={{
              backgroundColor: 'var(--era-bg)',
              borderColor: 'var(--border-subtle)',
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
