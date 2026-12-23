import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type MonochromeTheme = 'dark' | 'light';

export interface SectionBubbleRevealProps {
  /** Target theme of the incoming section ('dark' = #050505, 'light' = #ffffff) */
  theme: MonochromeTheme;
  /** Theme of the preceding section painted underneath the cut so reverse scroll never shows gaps */
  fromTheme: MonochromeTheme;
  /** Horizontal center of the expanding bubble/iris (default '50%') */
  originX?: string;
  /** Vertical origin of the expanding bubble/iris (default '2%') */
  originY?: string;
  /** Enable organic SVG gooey satellite droplets along the bubble threshold */
  gooey?: boolean;
  /** Initial inner content scale before settling to 1 (default 0.96) */
  parallaxScale?: number;
  children: ReactNode;
}

interface SatelliteDroplet {
  baseX: number; // % offset from originX
  baseY: number; // px offset from top seam
  dx: number; // horizontal travel in px during expansion
  dy: number; // vertical travel in px during expansion
  radius: number; // px radius
  phase: number; // peak timing 0..1
}

const SATELLITE_DROPLETS: SatelliteDroplet[] = [
  { baseX: -14, baseY: 96, dx: -175, dy: 58, radius: 34, phase: 0.34 },
  { baseX: 12, baseY: 88, dx: 190, dy: 44, radius: 40, phase: 0.42 },
  { baseX: -6, baseY: 112, dx: -95, dy: 126, radius: 26, phase: 0.5 },
  { baseX: 18, baseY: 108, dx: 135, dy: 112, radius: 28, phase: 0.56 },
  { baseX: 2, baseY: 82, dx: 24, dy: 148, radius: 22, phase: 0.46 },
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function SectionBubbleReveal({
  theme,
  fromTheme,
  originX = '50%',
  originY = '2%',
  gooey = true,
  parallaxScale = 0.96,
  children,
}: SectionBubbleRevealProps) {
  const rawId = useId();
  const filterId = `bubble-gooey-${rawId.replace(/:/g, '')}`;

  const shellRef = useRef<HTMLDivElement | null>(null);
  const clipRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const gooeyStageRef = useRef<HTMLDivElement | null>(null);
  const dropletRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const coreBlobRef = useRef<HTMLSpanElement | null>(null);

  const prevBg = fromTheme === 'light' ? 'var(--bg-paper)' : 'var(--bg-obsidian)';
  const dropletFill = theme === 'light' ? '#ffffff' : '#050505';
  const surfaceClass = theme === 'light' ? 'theme-surface-light' : 'theme-surface-dark';

  useEffect(() => {
    const shell = shellRef.current;
    const clipEl = clipRef.current;
    const innerEl = innerRef.current;
    if (!shell || !clipEl || !innerEl) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      clipEl.dataset.open = 'true';
      innerEl.dataset.open = 'true';
      clipEl.style.setProperty('--r', '150%');
      if (gooeyStageRef.current) gooeyStageRef.current.style.opacity = '0';
      return;
    }

    const applyProgress = (rawProgress: number) => {
      const p = clamp01(rawProgress);

      // Smooth organic ease-in-out curve for the circular iris expansion (0% -> 150%)
      const easedR = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      const radiusPct = easedR * 150;

      // Once fully open (p >= 0.995), release clip-path & transform so sticky children inside never lose containing block!
      const isFullyOpen = p >= 0.995;
      clipEl.dataset.open = isFullyOpen ? 'true' : 'false';
      innerEl.dataset.open = isFullyOpen ? 'true' : 'false';

      if (!isFullyOpen) {
        clipEl.style.setProperty('--r', `${radiusPct.toFixed(2)}%`);
        const scaleVal = parallaxScale + (1 - parallaxScale) * easedR;
        const yOffset = (1 - easedR) * 28;
        innerEl.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0) scale(${scaleVal.toFixed(4)})`;
      } else {
        clipEl.style.setProperty('--r', '150%');
        innerEl.style.transform = '';
      }

      // Lightweight SVG gooey satellite droplets: detach, swell & merge along the opening cut, then turn off cleanly
      if (gooey && gooeyStageRef.current) {
        const gooeyOpacity =
          p <= 0.02 || p >= 0.86
            ? 0
            : p < 0.14
              ? (p - 0.02) / 0.12
              : p > 0.68
                ? (0.86 - p) / 0.18
                : 1;

        gooeyStageRef.current.style.opacity = gooeyOpacity.toFixed(3);

        if (coreBlobRef.current) {
          const coreScale = 0.2 + easedR * 2.35;
          coreBlobRef.current.style.transform = `translate3d(-50%, -50%, 0) scale(${coreScale.toFixed(3)})`;
        }

        SATELLITE_DROPLETS.forEach((drop, idx) => {
          const el = dropletRefs.current[idx];
          if (!el) return;
          // Droplets separate outward during early/mid expansion, then merge back as bubble swallows viewport
          const arc = Math.sin(clamp01(p / 0.85) * Math.PI);
          const travel = easedR * 0.85 + arc * 0.35;
          const x = drop.dx * travel;
          const y = drop.dy * travel;
          const s = Math.max(0.15, 0.35 + arc * 0.95);
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
        });
      }
    };

    const ctx = gsap.context(() => {
      // Initialize based on current viewport position so anchor jumps or reloads render cleanly
      ScrollTrigger.create({
        trigger: shell,
        start: 'top 92%',
        end: 'top 14%',
        scrub: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => applyProgress(self.progress),
        onLeave: () => applyProgress(1),
        onLeaveBack: () => applyProgress(0),
        onRefresh: (self) => applyProgress(self.progress),
      });
    }, shell);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
      clipEl.dataset.open = 'true';
      innerEl.dataset.open = 'true';
      innerEl.style.transform = '';
      clipEl.style.removeProperty('--r');
    };
  }, [gooey, parallaxScale, theme, fromTheme]);

  const clipStyle: CSSProperties = {
    '--cx': originX,
    '--cy': originY,
    '--r': '0%',
  } as CSSProperties;

  return (
    <div
      ref={shellRef}
      data-theme={theme}
      className="bubble-reveal-shell"
      style={{ backgroundColor: prevBg }}
    >
      {/* Optional Organic SVG Gooey Rim Droplets (scoped solely to the top threshold, 0ms cost once open) */}
      {gooey && (
        <div
          ref={gooeyStageRef}
          aria-hidden="true"
          className="bubble-gooey-stage"
          style={{ opacity: 0 }}
        >
          <svg width="0" height="0" className="absolute" aria-hidden="true">
            <defs>
              <filter id={filterId}>
                <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="blur" />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
                  result="gooey"
                />
                <feComposite in="SourceGraphic" in2="gooey" operator="atop" />
              </filter>
            </defs>
          </svg>

          <div
            className="relative w-full h-full"
            style={{ filter: `url(#${filterId})` }}
          >
            {/* Central organic core bridging satellite droplets to the expanding clip-path */}
            <span
              ref={coreBlobRef}
              className="absolute rounded-full will-change-transform"
              style={{
                left: originX,
                top: '76px',
                width: '124px',
                height: '124px',
                backgroundColor: dropletFill,
                transform: 'translate3d(-50%, -50%, 0) scale(0.2)',
              }}
            />

            {/* Satellite monochrome droplets separating and fusing at the bubble edge */}
            {SATELLITE_DROPLETS.map((drop, idx) => (
              <span
                key={idx}
                ref={(node) => {
                  dropletRefs.current[idx] = node;
                }}
                className="absolute rounded-full will-change-transform"
                style={{
                  left: `calc(${originX} + ${drop.baseX}%)`,
                  top: `${drop.baseY}px`,
                  width: `${drop.radius * 2}px`,
                  height: `${drop.radius * 2}px`,
                  marginLeft: `${-drop.radius}px`,
                  marginTop: `${-drop.radius}px`,
                  backgroundColor: dropletFill,
                }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Primary Clipped Iris Layer with Scoped Flicker-Free Theme Tokens */}
      <div
        ref={clipRef}
        data-open="false"
        className={`bubble-reveal-clip ${surfaceClass}`}
        style={clipStyle}
      >
        <div ref={innerRef} data-open="false" className="bubble-reveal-inner">
          {children}
        </div>
      </div>
    </div>
  );
}
