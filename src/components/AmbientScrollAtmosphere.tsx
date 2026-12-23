import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// Pre-built GSAP monochrome interpolators strictly honoring tokens.css (#050505 <-> #ffffff)
const mixPageBg = gsap.utils.interpolate('#050505', '#ffffff');
const mixPageSurface = gsap.utils.interpolate('#0e0e0e', '#f3f3f3');
const mixInkPrimary = gsap.utils.interpolate('#ffffff', '#050505');
const mixInkSecondary = gsap.utils.interpolate('#b8b8b8', '#3a3a3a');
const mixInkMuted = gsap.utils.interpolate('#8a8a8a', '#595959');
const mixBorderSubtle = gsap.utils.interpolate(
  'rgba(255, 255, 255, 0.16)',
  'rgba(5, 5, 5, 0.14)'
);
const mixBorderStrong = gsap.utils.interpolate(
  'rgba(255, 255, 255, 0.36)',
  'rgba(5, 5, 5, 0.34)'
);

const ROOT_CSS_VARS = [
  '--page-bg',
  '--page-surface',
  '--page-ink',
  '--page-ink-secondary',
  '--page-ink-muted',
  '--page-border',
  '--page-border-strong',
  '--ambient-glow-opacity',
  '--ambient-light-mix',
] as const;

export function AmbientScrollAtmosphere() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const darkLayerRef = useRef<HTMLDivElement | null>(null);
  const lightLayerRef = useRef<HTMLDivElement | null>(null);
  const bridgeHaloRef = useRef<HTMLDivElement | null>(null);
  const driftLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const root = document.documentElement;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const prefersReduced = motionQuery.matches;

    // Unified compositor updater: interpolates background, high-contrast ink & monochrome halos
    const applyAtmosphere = (rawLightMix: number) => {
      const m = clamp01(rawLightMix);

      // Smooth editorial S-curve for background surface melt
      const bgT = smoothstep(0, 1, m);

      // Tighter high-contrast S-curve for ink & borders so text never hits muddy mid-gray
      const inkT = smoothstep(0.36, 0.64, m);

      // Crossing bloom: peaks softly right at dark <-> light boundaries (m = 0.5)
      const bridgePeak = Math.sin(m * Math.PI);
      const glowOpacity = 0.62 + bridgePeak * 0.32;

      root.style.setProperty('--page-bg', mixPageBg(bgT));
      root.style.setProperty('--page-surface', mixPageSurface(bgT));
      root.style.setProperty('--page-ink', mixInkPrimary(inkT));
      root.style.setProperty('--page-ink-secondary', mixInkSecondary(inkT));
      root.style.setProperty('--page-ink-muted', mixInkMuted(inkT));
      root.style.setProperty('--page-border', mixBorderSubtle(inkT));
      root.style.setProperty('--page-border-strong', mixBorderStrong(inkT));
      root.style.setProperty('--ambient-glow-opacity', glowOpacity.toFixed(3));
      root.style.setProperty('--ambient-light-mix', m.toFixed(3));

      if (darkLayerRef.current) {
        darkLayerRef.current.style.opacity = String(clamp01(1 - bgT));
      }
      if (lightLayerRef.current) {
        lightLayerRef.current.style.opacity = String(clamp01(bgT));
      }
      if (bridgeHaloRef.current) {
        bridgeHaloRef.current.style.opacity = String(
          prefersReduced ? 0 : clamp01(bridgePeak * 0.85)
        );
      }
    };

    const ctx = gsap.context(() => {
      const themedNodes = Array.from(
        document.querySelectorAll<HTMLElement>('[data-theme="dark"], [data-theme="light"]')
      );

      if (themedNodes.length === 0) {
        applyAtmosphere(0);
        return;
      }

      // Initialize atmosphere based on the first section's declared theme
      const initialMix = themedNodes[0].dataset.theme === 'light' ? 1 : 0;
      applyAtmosphere(initialMix);

      // Register scrubbed transitions only at boundaries where dark <-> light actually alternates
      for (let i = 1; i < themedNodes.length; i += 1) {
        const prevTheme = themedNodes[i - 1].dataset.theme === 'light' ? 'light' : 'dark';
        const currTheme = themedNodes[i].dataset.theme === 'light' ? 'light' : 'dark';
        if (prevTheme === currTheme) continue;

        const targetEl = themedNodes[i];
        const fromMix = prevTheme === 'light' ? 1 : 0;
        const toMix = currTheme === 'light' ? 1 : 0;

        if (prefersReduced) {
          ScrollTrigger.create({
            trigger: targetEl,
            start: 'top 55%',
            end: 'top 55%',
            onEnter: () => applyAtmosphere(toMix),
            onLeaveBack: () => applyAtmosphere(fromMix),
          });
        } else {
          ScrollTrigger.create({
            trigger: targetEl,
            start: 'top 80%',
            end: 'top 26%',
            scrub: true,
            onUpdate: (self) => {
              applyAtmosphere(fromMix + (toMix - fromMix) * self.progress);
            },
            onLeave: () => applyAtmosphere(toMix),
            onLeaveBack: () => applyAtmosphere(fromMix),
          });
        }
      }

      // Subtle full-page scroll drift on the monochrome aurora halos (GPU translate3d only)
      if (!prefersReduced && driftLayerRef.current) {
        gsap.fromTo(
          driftLayerRef.current,
          { yPercent: -3, xPercent: -1.5 },
          {
            yPercent: 4,
            xPercent: 1.5,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: true,
            },
          }
        );
      }
    }, container);

    // Recalculate trigger offsets after sticky tracks / fonts settle
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
      ROOT_CSS_VARS.forEach((prop) => root.style.removeProperty(prop));
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="ambient-atmosphere"
    >
      {/* Scroll-drifting wrapper for all monochrome mesh/aurora light layers */}
      <div ref={driftLayerRef} className="absolute inset-0 will-change-transform">
        {/* DARK ATMOSPHERE HALOS (#050505 base with #171717 / #2a2a2a / #e5e5e5 light mist) */}
        <div
          ref={darkLayerRef}
          className="absolute inset-0 will-change-[opacity]"
          style={{ opacity: 1 }}
        >
          <div
            className="ambient-halo ambient-halo-primary"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, rgba(255, 255, 255, 0.13) 0%, rgba(42, 42, 42, 0.44) 36%, rgba(23, 23, 23, 0.16) 66%, transparent 100%)',
            }}
          />
          <div
            className="ambient-halo ambient-halo-secondary"
            style={{
              background:
                'radial-gradient(circle at 55% 55%, rgba(229, 229, 229, 0.09) 0%, rgba(42, 42, 42, 0.34) 40%, rgba(5, 5, 5, 0.1) 70%, transparent 100%)',
            }}
          />
        </div>

        {/* LIGHT ATMOSPHERE HALOS (#ffffff base with sculpted #e5e5e5 / #2a2a2a gallery shadows) */}
        <div
          ref={lightLayerRef}
          className="absolute inset-0 will-change-[opacity]"
          style={{ opacity: 0 }}
        >
          <div
            className="ambient-halo ambient-halo-primary"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, rgba(229, 229, 229, 0.92) 0%, rgba(229, 229, 229, 0.42) 44%, transparent 76%)',
            }}
          />
          <div
            className="ambient-halo ambient-halo-secondary"
            style={{
              background:
                'radial-gradient(circle at 55% 55%, rgba(42, 42, 42, 0.09) 0%, rgba(229, 229, 229, 0.52) 42%, transparent 78%)',
            }}
          />
        </div>

        {/* LUMINOUS CROSSING VEIL — blooms softly right at dark <-> light section transitions */}
        <div
          ref={bridgeHaloRef}
          className="ambient-halo ambient-halo-bridge"
          style={{
            opacity: 0,
            background:
              'radial-gradient(circle at 50% 50%, rgba(255, 255, 255, 0.24) 0%, rgba(229, 229, 229, 0.14) 38%, rgba(42, 42, 42, 0.16) 68%, transparent 100%)',
          }}
        />
      </div>

      {/* Anti-banding 35mm SVG fractalNoise grain layer (0.04 opacity) */}
      <div className="ambient-grain" />
    </div>
  );
}
