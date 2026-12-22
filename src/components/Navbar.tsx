import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import { Volume2, VolumeX, Menu, X } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/artistData';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  isSoundPlaying: boolean;
  onToggleSound: () => void;
  activeSection: string;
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

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-colors duration-300"
      style={{
        backgroundColor: scrolled ? 'rgba(11, 10, 9, 0.86)' : 'transparent',
        backdropFilter: scrolled ? 'blur(14px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--border-subtle)' : '1px solid transparent',
      }}
    >
      {/* Scroll progress indicator */}
      <motion.div
        aria-hidden="true"
        className="h-[2px] origin-left"
        style={{
          scaleX,
          backgroundColor: 'var(--accent-amber)',
        }}
      />

      <div className="site-container flex items-center justify-between py-4">
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg font-extrabold tracking-[-0.03em] text-[var(--ink-primary)] interactive-lift"
        >
          RELS B
        </a>

        {/* Desktop navigation */}
        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="relative py-1 text-sm font-medium transition-colors duration-200 cursor-pointer"
                style={{
                  color: isActive ? 'var(--accent-amber)' : 'var(--ink-secondary)',
                }}
              >
                {UI_COPY.nav[item.key][lang]}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full"
                    style={{ backgroundColor: 'var(--accent-amber)' }}
                    transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Controls: Sound & Dual Language (ES / EN) */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={isSoundPlaying}
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium border interactive-lift cursor-pointer"
            style={{
              backgroundColor: isSoundPlaying ? 'var(--accent-amber-soft)' : 'rgba(20, 18, 16, 0.72)',
              borderColor: isSoundPlaying ? 'var(--border-warm)' : 'var(--border-subtle)',
              color: isSoundPlaying ? 'var(--accent-amber)' : 'var(--ink-primary)',
            }}
          >
            {isSoundPlaying ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">
              {isSoundPlaying ? UI_COPY.nav.soundOn[lang] : UI_COPY.nav.soundOff[lang]}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            aria-label={lang === 'es' ? 'Cambiar idioma a inglés' : 'Switch language to Spanish'}
            className="inline-flex items-center justify-center rounded-full px-3 py-2 text-xs font-semibold border interactive-lift cursor-pointer tabular-nums"
            style={{
              backgroundColor: 'rgba(20, 18, 16, 0.72)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-primary)',
            }}
          >
            {lang === 'es' ? 'ES / EN' : 'EN / ES'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border cursor-pointer"
            style={{
              backgroundColor: 'rgba(20, 18, 16, 0.78)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--ink-primary)',
            }}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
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
            aria-label="Menú móvil"
            className="lg:hidden border-t"
            style={{
              backgroundColor: 'var(--bg-obsidian)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="site-container py-5 flex flex-col gap-3">
              {NAV_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className="text-left py-2 font-display text-xl font-bold cursor-pointer"
                  style={{
                    color: activeSection === item.id ? 'var(--accent-amber)' : 'var(--ink-primary)',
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
