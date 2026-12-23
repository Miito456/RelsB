import { useRef, useState, type MouseEvent, type ReactNode } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * NOTHIN'-inspired vertical split-slot rolling hover text.
 * Resting text glides up and out while an italic/accent clone rolls seamlessly from below.
 */
export function RollingText({
  text,
  hoverItalic = true,
  className = '',
}: {
  text: string;
  hoverItalic?: boolean;
  className?: string;
}) {
  return (
    <span className={`roll-slot ${className}`}>
      <span className="roll-slot-primary">{text}</span>
      <span
        aria-hidden="true"
        className={`roll-slot-clone ${hoverItalic ? 'font-serif-editorial italic font-normal' : ''}`}
      >
        {text}
      </span>
    </span>
  );
}

/**
 * Scroll-scrubbed editorial text wrapper that smoothly appears on entrance
 * and gracefully recedes as the user scrolls past the viewport (reversible).
 */
export function ScrollAppearText({
  children,
  className = '',
  shiftY = 26,
}: {
  children: ReactNode;
  className?: string;
  shiftY?: number;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const ref = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 96%', 'end 8%'],
  });

  const opacity = useTransform(
    scrollYProgress,
    [0, 0.22, 0.78, 1],
    prefersReduced ? [1, 1, 1, 1] : [0.08, 1, 1, 0.14]
  );

  const y = useTransform(
    scrollYProgress,
    [0, 0.24, 0.78, 1],
    prefersReduced ? [0, 0, 0, 0] : [shiftY, 0, 0, -shiftY * 0.7]
  );

  return (
    <motion.div
      ref={ref}
      style={{ opacity, y }}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Masked word-by-word kinetic heading that slides out of its baseline mask
 * when entering the viewport and gently fades/drifts when exiting.
 */
export function MaskedKineticHeading({
  text,
  as = 'h2',
  className = '',
  style,
}: {
  text: string;
  as?: 'h2' | 'h3' | 'blockquote';
  className?: string;
  style?: React.CSSProperties;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 96%', 'end 10%'],
  });

  const exitOpacity = useTransform(
    scrollYProgress,
    [0, 0.16, 0.82, 1],
    prefersReduced ? [1, 1, 1, 1] : [0.35, 1, 1, 0.18]
  );

  const driftY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [0, -14]
  );

  const words = text.split(' ');
  const Tag = as;

  return (
    <motion.div
      ref={containerRef}
      style={{ opacity: exitOpacity, y: driftY }}
      className="will-change-transform"
    >
      <Tag className={className} style={style}>
        {words.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom py-[0.06em] -my-[0.06em] mr-[0.26em] last:mr-0"
          >
            <motion.span
              className="inline-block will-change-transform"
              initial={prefersReduced ? false : { y: '108%', opacity: 0 }}
              whileInView={{ y: '0%', opacity: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{
                duration: prefersReduced ? 0 : 0.68,
                delay: prefersReduced ? 0 : Math.min(idx * 0.032, 0.36),
                ease: EASE_EXPO,
              }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </Tag>
    </motion.div>
  );
}

/**
 * NOTHIN'-inspired luxury image frame:
 * - Scrubbed aperture clip-path + vertical parallax + soft enter/exit visibility
 * - Tactile hover zoom + subtle floating cursor-tracking monochrome pill
 */
export function KineticImageFrame({
  src,
  alt,
  aspectClass = 'aspect-[3/4]',
  objectPosition = 'center center',
  hoverLabel,
  className = '',
}: {
  src: string;
  alt: string;
  aspectClass?: string;
  objectPosition?: string;
  hoverLabel?: string;
  className?: string;
}) {
  const prefersReduced = Boolean(useReducedMotion());
  const frameRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'end start'],
  });

  const clipPath = useTransform(
    scrollYProgress,
    [0.03, 0.3],
    prefersReduced
      ? ['inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']
      : ['inset(10% 3% 10% 3%)', 'inset(0% 0% 0% 0%)']
  );

  const imageY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? ['0%', '0%'] : ['-7%', '7%']
  );

  const imageScale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    prefersReduced ? [1, 1, 1] : [1.15, 1.04, 1.08]
  );

  const frameOpacity = useTransform(
    scrollYProgress,
    [0, 0.16, 0.86, 1],
    prefersReduced ? [1, 1, 1, 1] : [0.3, 1, 1, 0.45]
  );

  // Cursor-tracking floating pill inside the frame
  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const smoothX = useSpring(cursorX, { stiffness: 300, damping: 28, mass: 0.35 });
  const smoothY = useSpring(cursorY, { stiffness: 300, damping: 28, mass: 0.35 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !frameRef.current) return;
    const rect = frameRef.current.getBoundingClientRect();
    cursorX.set(e.clientX - rect.left);
    cursorY.set(e.clientY - rect.top);
  };

  return (
    <motion.div
      ref={frameRef}
      style={{ clipPath, opacity: frameOpacity, backgroundColor: 'var(--page-surface)' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      className={`group relative overflow-hidden ${aspectClass} w-full rounded-[4px] will-change-transform ${className}`}
    >
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="w-full h-full will-change-transform"
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          className={`w-full h-full object-cover ${
            prefersReduced
              ? ''
              : 'transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]'
          }`}
          style={{ objectPosition }}
        />
      </motion.div>

      {/* Subtle architectural corner registration marks appearing on hover */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute top-3 left-3 w-3 h-3 border-t border-l border-white/80 transition-opacity duration-300 ${
          hovered ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-3 right-3 w-3 h-3 border-b border-r border-white/80 transition-opacity duration-300 ${
          hovered ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Cursor-following minimalist monochrome label on desktop hover */}
      {hoverLabel && !prefersReduced && (
        <motion.span
          aria-hidden="true"
          style={{
            x: smoothX,
            y: smoothY,
            opacity: hovered ? 1 : 0,
            scale: hovered ? 1 : 0.86,
          }}
          transition={{ opacity: { duration: 0.2 }, scale: { duration: 0.25 } }}
          className="hidden lg:inline-flex pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 z-20 items-center px-3 py-1.5 rounded-full bg-[#050505]/90 text-[#ffffff] border border-white/25 text-xs font-medium whitespace-nowrap backdrop-blur-sm"
        >
          {hoverLabel}
        </motion.span>
      )}
    </motion.div>
  );
}
