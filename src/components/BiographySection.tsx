import { useRef, useState, type MouseEvent } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { UI_COPY, type Lang } from '../data/artistData';
import { KineticImageFrame, MaskedKineticHeading, ScrollAppearText } from './EditorialMotion';

export function BiographySection({ lang }: { lang: Lang }) {
  const shouldReduceMotion = false;
  const desktopTrackRef = useRef<HTMLDivElement>(null);
  const portraitFrameRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: desktopTrackRef,
    offset: ['start start', 'end end'],
  });

  // -------------------------------------------------------------------------
  // NOTHIN'-INSPIRED SCROLL CHOREOGRAPHY (Desktop >= 1024px)
  // Phase 1 (0.00 -> 0.42): Giant pure monochrome portrait shrinks & docks right
  // Phase 2 (0.24 -> 0.56): Biography heading, hairline & text reveal cleanly left
  // Phase 3 (0.56 -> 1.00): Generous calm reading hold (~145svh) before Discografía
  // -------------------------------------------------------------------------

  const portraitScale = useTransform(
    scrollYProgress,
    [0.05, 0.42],
    shouldReduceMotion ? [1, 1] : [1.55, 1]
  );

  const portraitX = useTransform(
    scrollYProgress,
    [0.05, 0.42],
    shouldReduceMotion ? ['0%', '0%'] : ['-69%', '0%']
  );

  const portraitRadius = useTransform(
    scrollYProgress,
    [0.1, 0.4],
    shouldReduceMotion ? ['4px', '4px'] : ['0px', '4px']
  );

  const innerImgScale = useTransform(
    scrollYProgress,
    [0.05, 0.42],
    shouldReduceMotion ? [1, 1] : [1.06, 1]
  );

  const bioHeadingOpacity = useTransform(
    scrollYProgress,
    [0.24, 0.42],
    shouldReduceMotion ? [1, 1] : [0, 1]
  );
  const bioHeadingY = useTransform(
    scrollYProgress,
    [0.24, 0.42],
    shouldReduceMotion ? ['0px', '0px'] : ['38px', '0px']
  );

  const bioRuleScaleX = useTransform(
    scrollYProgress,
    [0.3, 0.48],
    shouldReduceMotion ? [1, 1] : [0, 1]
  );

  const bioLeadOpacity = useTransform(
    scrollYProgress,
    [0.34, 0.5],
    shouldReduceMotion ? [1, 1] : [0, 1]
  );
  const bioLeadY = useTransform(
    scrollYProgress,
    [0.34, 0.5],
    shouldReduceMotion ? ['0px', '0px'] : ['32px', '0px']
  );

  const bioBodyOpacity = useTransform(
    scrollYProgress,
    [0.4, 0.56],
    shouldReduceMotion ? [1, 1] : [0, 1]
  );
  const bioBodyY = useTransform(
    scrollYProgress,
    [0.4, 0.56],
    shouldReduceMotion ? ['0px', '0px'] : ['28px', '0px']
  );

  const captionOpacity = useTransform(
    scrollYProgress,
    [0.4, 0.56],
    shouldReduceMotion ? [1, 1] : [0, 1]
  );

  // Subtle cursor-following monochrome label when hovering the docked portrait
  const cursorX = useMotionValue(0);
  const cursorY = useMotionValue(0);
  const smoothX = useSpring(cursorX, { stiffness: 300, damping: 28, mass: 0.35 });
  const smoothY = useSpring(cursorY, { stiffness: 300, damping: 28, mass: 0.35 });

  const handlePortraitMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !portraitFrameRef.current) return;
    const rect = portraitFrameRef.current.getBoundingClientRect();
    cursorX.set(e.clientX - rect.left);
    cursorY.set(e.clientY - rect.top);
  };

  return (
    <section
      id="biografia"
      data-theme="light"
      data-nav-theme="light"
      className="relative bg-transparent"
      style={{ color: 'var(--page-ink)' }}
    >
      {/* DESKTOP (>= lg): Sticky Giant Portrait -> Shrink & Dock -> Generous Biography Reading Hold */}
      <div
        ref={desktopTrackRef}
        className="hidden lg:block relative"
        style={{ height: shouldReduceMotion ? 'auto' : '330svh' }}
      >
        <div
          className={
            shouldReduceMotion
              ? 'site-container py-32'
              : 'sticky top-0 h-[100svh] w-full overflow-hidden flex items-center'
          }
        >
          <div className="site-container relative flex items-center justify-between gap-14 xl:gap-20 min-h-[72svh]">
            {/* LEFT COLUMN: Biography Copy Emerging Once Giant Portrait Shrinks & Docks Right */}
            <div className="w-[52%] min-w-0 flex flex-col justify-center pr-4">
              <motion.h2
                style={{
                  opacity: bioHeadingOpacity,
                  y: bioHeadingY,
                  fontSize: 'clamp(2.45rem, 4.2vw, 3.95rem)',
                  color: 'var(--page-ink)',
                  overflowWrap: 'break-word',
                }}
                className="font-display font-extrabold tracking-[-0.032em] leading-[1.01] m-0 min-w-0 break-words will-change-transform"
              >
                {UI_COPY.biography.heading[lang]}
              </motion.h2>

              {/* Architectural hairline expanding left-to-right */}
              <motion.div
                aria-hidden="true"
                style={{
                  scaleX: bioRuleScaleX,
                  backgroundColor: 'var(--page-border)',
                }}
                className="mt-9 mb-8 h-px w-full max-w-[39rem] origin-left will-change-transform"
              />

              <motion.p
                style={{
                  opacity: bioLeadOpacity,
                  y: bioLeadY,
                  color: 'var(--page-ink)',
                }}
                className="m-0 max-w-[39rem] text-[1.32rem] xl:text-[1.42rem] leading-[1.46] font-medium will-change-transform"
              >
                {UI_COPY.biography.lead[lang]}
              </motion.p>

              <motion.p
                style={{
                  opacity: bioBodyOpacity,
                  y: bioBodyY,
                  color: 'var(--page-ink-secondary)',
                }}
                className="m-0 mt-6 max-w-[39rem] text-[1.0625rem] leading-[1.72] will-change-transform"
              >
                {UI_COPY.biography.body[lang]}
              </motion.p>
            </div>

            {/* RIGHT COLUMN: Pure Giant Full-Screen Centered Portrait Shrinking & Docking Smoothly */}
            <figure className="m-0 w-[42%] max-w-[520px] shrink-0 flex flex-col">
              <motion.div
                ref={portraitFrameRef}
                style={{
                  x: portraitX,
                  scale: portraitScale,
                  borderRadius: portraitRadius,
                  backgroundColor: 'var(--page-surface)',
                }}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                onMouseMove={handlePortraitMouseMove}
                className="group relative z-20 overflow-hidden aspect-[3/4] max-h-[70svh] w-full origin-center will-change-transform shadow-[var(--shadow-paper)]"
              >
                <motion.div
                  style={{ scale: innerImgScale }}
                  className="w-full h-full will-change-transform"
                >
                  <img
                    src="/images/user/rels-editorial-bw.jpg"
                    alt={
                      lang === 'es'
                        ? 'Retrato editorial en blanco y negro de Daniel Heredia Vidal (Rels B)'
                        : 'Monochrome editorial portrait of Daniel Heredia Vidal (Rels B)'
                    }
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover object-[50%_18%] ${
                      shouldReduceMotion
                        ? ''
                        : 'transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]'
                    }`}
                  />
                </motion.div>

                {/* Subtle architectural corner marks appearing on hover */}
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

                {/* Cursor-following monochrome pill on hover */}
                {!shouldReduceMotion && (
                  <motion.span
                    aria-hidden="true"
                    style={{
                      x: smoothX,
                      y: smoothY,
                      opacity: hovered ? 1 : 0,
                      scale: hovered ? 1 : 0.86,
                    }}
                    transition={{ opacity: { duration: 0.2 }, scale: { duration: 0.25 } }}
                    className="pointer-events-none absolute top-0 left-0 -translate-x-1/2 -translate-y-1/2 z-30 inline-flex items-center px-3 py-1.5 rounded-full bg-[#050505]/90 text-[#ffffff] border border-white/25 text-xs font-medium whitespace-nowrap backdrop-blur-sm"
                  >
                    Daniel Heredia — Palma
                  </motion.span>
                )}
              </motion.div>

              {/* Quiet Editorial Caption Appearing Once Portrait Docks */}
              <motion.figcaption
                style={{
                  opacity: captionOpacity,
                  borderColor: 'var(--page-border)',
                  color: 'var(--page-ink-muted)',
                }}
                className="mt-4 pt-3 border-t flex items-baseline justify-between gap-4 text-sm will-change-[opacity]"
              >
                <span>Daniel Heredia Vidal</span>
                <span className="tabular-nums">Palma de Mallorca</span>
              </motion.figcaption>
            </figure>
          </div>
        </div>
      </div>

      {/* MOBILE & TABLET (< lg): Clean Responsive Portrait Reveal + Biography */}
      <div className="lg:hidden site-container relative z-10 py-20 sm:py-28 flex flex-col gap-10">
        <figure className="m-0 min-w-0 w-full">
          <KineticImageFrame
            src="/images/user/rels-editorial-bw.jpg"
            alt={
              lang === 'es'
                ? 'Retrato editorial en blanco y negro de Daniel Heredia Vidal (Rels B)'
                : 'Monochrome editorial portrait of Daniel Heredia Vidal (Rels B)'
            }
            aspectClass="aspect-[3/4]"
            objectPosition="50% 18%"
          />

          <figcaption
            className="mt-3.5 pt-3 border-t flex items-baseline justify-between gap-4 text-sm"
            style={{
              borderColor: 'var(--page-border)',
              color: 'var(--page-ink-muted)',
            }}
          >
            <span>Daniel Heredia Vidal</span>
            <span className="tabular-nums">Palma de Mallorca</span>
          </figcaption>
        </figure>

        <div className="min-w-0 flex flex-col">
          <MaskedKineticHeading
            as="h2"
            text={UI_COPY.biography.heading[lang]}
            className="font-display font-extrabold tracking-[-0.032em] leading-[1.02] m-0 min-w-0 break-words"
            style={{
              fontSize: 'clamp(2.15rem, 7vw, 3.2rem)',
              color: 'var(--page-ink)',
              overflowWrap: 'break-word',
            }}
          />

          <ScrollAppearText
            shiftY={24}
            className="mt-8 pt-7 border-t border-[var(--page-border)] flex flex-col gap-5"
          >
            <p
              className="m-0 text-lg sm:text-xl leading-[1.48] font-medium"
              style={{ color: 'var(--page-ink)' }}
            >
              {UI_COPY.biography.lead[lang]}
            </p>

            <p
              className="m-0 text-base leading-[1.72]"
              style={{ color: 'var(--page-ink-secondary)' }}
            >
              {UI_COPY.biography.body[lang]}
            </p>
          </ScrollAppearText>
        </div>
      </div>
    </section>
  );
}
