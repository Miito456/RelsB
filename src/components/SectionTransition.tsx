import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

interface SectionTransitionProps {
  leftWord: string;
  rightWord: string;
  caption: string;
}

export function SectionTransition({ leftWord, rightWord, caption }: SectionTransitionProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const bandRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: bandRef,
    offset: ['start end', 'end start'],
  });

  // Counter-drifting kinetic typography + scrubbed hairline rule between sections
  const leftX = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['-5%', '4%']);
  const rightX = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['5%', '-4%']);
  const lineScale = useTransform(scrollYProgress, [0.1, 0.65], prefersReduced ? [1, 1] : [0.08, 1]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.35, 0.78, 1], [0.25, 1, 1, 0.35]);

  return (
    <div
      ref={bandRef}
      aria-hidden="true"
      className="relative py-14 sm:py-20 lg:py-24 overflow-hidden select-none border-y"
      style={{
        backgroundColor: 'transparent',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="site-container relative z-10 flex flex-col gap-4">
        <motion.div
          style={{ opacity: textOpacity }}
          className="flex items-baseline justify-between gap-6"
        >
          <motion.span
            style={{ x: leftX, fontSize: 'clamp(1.75rem, 5.2vw, 4.5rem)' }}
            className="font-display font-extrabold tracking-[-0.04em] leading-none text-[var(--ink-primary)]/90 will-change-transform"
          >
            {leftWord}
          </motion.span>

          <motion.span
            style={{ x: rightX, fontSize: 'clamp(1.75rem, 5.2vw, 4.5rem)' }}
            className="font-serif-editorial italic leading-none text-[var(--ink-secondary)] will-change-transform text-right"
          >
            {rightWord}
          </motion.span>
        </motion.div>

        <motion.div
          style={{ scaleX: lineScale }}
          className="h-[1px] w-full origin-left bg-white/30 will-change-transform"
        />

        <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
          <span>{caption}</span>
          <span className="tabular-nums">Palma de Mallorca — 1993 / 2026</span>
        </div>
      </div>
    </div>
  );
}
