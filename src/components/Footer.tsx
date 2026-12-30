import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { OFFICIAL_LINKS, type Lang } from '../data/artistData';
import { RollingText } from './EditorialMotion';

const SOCIAL_LINKS = OFFICIAL_LINKS.filter((link) => link.id !== 'official-web');
const MASTHEAD_CHARS = ['R', 'E', 'L', 'S', '\u00A0', 'B'];

export function Footer({ lang }: { lang: Lang }) {
  const prefersReducedMotion = false;
  const footerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: footerRef,
    offset: ['start end', 'end end'],
  });

  const imageScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1.1, 1]
  );

  const imageOpacity = useTransform(
    scrollYProgress,
    [0, 0.55, 1],
    prefersReducedMotion ? [0.85, 0.85, 0.85] : [0.35, 0.82, 0.9]
  );

  const mastheadY = useTransform(
    scrollYProgress,
    [0.2, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['24%', '0%']
  );

  const mastheadOpacity = useTransform(
    scrollYProgress,
    [0.2, 0.7, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.25, 0.9, 1]
  );

  return (
    <footer
      id="cierre"
      ref={footerRef}
      data-theme="dark"
      data-nav-theme="dark"
      className="relative z-10 bg-[#050505] text-[#ffffff] overflow-hidden min-h-[100svh] flex flex-col justify-between"
    >
      {/* Full-Bleed Emotional Concert Photograph ("gracias x venir / os amo <3") Framed Above RELS B */}
      <motion.div
        aria-hidden="true"
        style={{ scale: imageScale, opacity: imageOpacity }}
        className="pointer-events-none absolute inset-x-0 top-[14%] h-[58%] lg:top-0 lg:h-[74%] will-change-transform"
      >
        <img
          src="/images/user/rels-gracias-closing.jpg"
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-full object-contain object-center lg:object-cover lg:object-[40%_72%]"
        />
      </motion.div>

      {/* Atmospheric Monochrome Vignettes keeping both "gracias x venir" and "os amo <3" completely clear above RELS B */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #050505 0%, rgba(5, 5, 5, 0.14) 18%, rgba(5, 5, 5, 0.18) 54%, #050505 74%, #050505 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(5, 5, 5, 0.16) 0%, transparent 48%, rgba(5, 5, 5, 0.74) 100%)',
        }}
      />

      {/* Foreground NOTHIN'-Style Footer Composition: Social Stack Top-Right + Colossal Edge-to-Edge RELS B Bottom */}
      <div className="relative z-10 w-full flex-1 px-4 sm:px-7 lg:px-10 pt-20 pb-6 sm:pt-28 sm:pb-10 flex flex-col justify-between">
        {/* Social Network Names: horizontal wrap on narrow phones so text never touches "venir", vertical right stack on sm+ */}
        <div className="flex justify-start sm:justify-end pr-0 sm:pr-6 lg:pr-20">
          <nav
            aria-label={lang === 'es' ? 'Redes sociales de Rels B' : 'Rels B social links'}
          >
            <ul className="list-none p-0 m-0 flex flex-row flex-wrap gap-x-5 gap-y-2 sm:flex-col sm:items-start sm:gap-2">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center min-h-[38px] font-display font-semibold text-lg sm:text-xl tracking-[-0.015em] text-[#ffffff] hover:opacity-80 transition-opacity duration-200"
                  >
                    <RollingText text={link.label} />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Colossal Edge-to-Edge Full-Width Interactive RELS B Wordmark (Syne) */}
        <div className="mt-28 sm:mt-40 overflow-hidden w-full">
          <motion.div
            style={{ y: mastheadY, opacity: mastheadOpacity }}
            className="w-full flex items-end justify-between select-none will-change-transform"
            aria-label="RELS B"
          >
            {MASTHEAD_CHARS.map((char, idx) =>
              char === '\u00A0' ? (
                <span key={idx} className="w-[4.5vw] shrink-0" aria-hidden="true" />
              ) : (
                <motion.span
                  key={`${char}-${idx}`}
                  whileHover={
                    prefersReducedMotion
                      ? undefined
                      : { y: -12, scale: 1.03 }
                  }
                  transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                  className="font-display font-extrabold leading-[0.84] tracking-[-0.04em] text-[#ffffff] cursor-default inline-block will-change-transform"
                  style={{
                    fontSize: 'clamp(3.6rem, 16.2vw, 15.5rem)',
                  }}
                >
                  {char}
                </motion.span>
              )
            )}
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
