import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export function IntroCurtain() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(() => !prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setVisible(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, 1050);
    return () => window.clearTimeout(timer);
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ y: '0%' }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.72, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center pointer-events-none select-none"
          style={{ backgroundColor: 'var(--era-bg)' }}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="text-center px-6"
          >
            <p
              className="font-display font-extrabold leading-none tracking-[-0.04em]"
              style={{
                fontSize: 'clamp(3rem, 11vw, 7.5rem)',
                color: 'var(--ink-primary)',
              }}
            >
              RELS B
            </p>
            <p
              className="font-serif-editorial text-xl sm:text-2xl mt-2 tabular-nums"
              style={{ color: 'var(--era-accent)' }}
            >
              Daniel Heredia — 1993 · 2026
            </p>
          </motion.div>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 h-[2px] w-44 origin-left rounded-full"
            style={{ backgroundColor: 'var(--era-accent)' }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
