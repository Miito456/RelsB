import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const SESSION_KEY = 'rels_b_intro_seen';

export function IntroCurtain() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => {
    if (prefersReduced || typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  const dismiss = () => {
    setVisible(false);
    try {
      window.sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
  };

  useEffect(() => {
    if (!visible) return;

    const timer = window.setTimeout(dismiss, 580);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          onClick={dismiss}
          initial={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.62, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center cursor-pointer select-none"
          style={{ backgroundColor: 'var(--era-bg)' }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="text-center px-6"
          >
            <p
              className="font-display font-extrabold leading-none tracking-[-0.04em]"
              style={{
                fontSize: 'clamp(3rem, 9vw, 6rem)',
                color: 'var(--ink-primary)',
              }}
            >
              RELS B
            </p>
            <p
              className="font-serif-editorial text-xl sm:text-2xl mt-2 tabular-nums"
              style={{ color: 'var(--era-accent)' }}
            >
              Daniel Heredia — 1993
            </p>
          </motion.div>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 h-[2px] w-36 origin-left rounded-full"
            style={{ backgroundColor: 'var(--era-accent)' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
