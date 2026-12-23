import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { OFFICIAL_LINKS, type Lang } from '../data/artistData';
import { RollingText } from './EditorialMotion';

const SOCIAL_LINKS = OFFICIAL_LINKS.filter((link) => link.id !== 'official-web');
const MASTHEAD_CHARS = ['R', 'E', 'L', 'S', '\u00A0', 'B'];

export function Footer({ lang }: { lang: Lang }) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const curtainRef = useRef<HTMLDivElement>(null);
  const mastheadRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress: curtainProgress } = useScroll({
    target: curtainRef,
    offset: ['start end', 'end end'],
  });

  const { scrollYProgress: mastheadProgress } = useScroll({
    target: mastheadRef,
    offset: ['start end', 'end 95%'],
  });

  const imageScale = useTransform(
    curtainProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1.1, 1]
  );

  const imageOpacity = useTransform(
    curtainProgress,
    [0, 0.72, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.35, 0.94, 1]
  );

  const mastheadY = useTransform(
    mastheadProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['28%', '0%']
  );

  const mastheadOpacity = useTransform(
    mastheadProgress,
    [0, 0.55, 1],
    prefersReducedMotion ? [1, 1, 1] : [0.2, 0.85, 1]
  );

  return (
    <footer
      data-theme="dark"
      className="relative z-10 bg-[#050505] text-[#ffffff] overflow-x-clip"
    >
      {/* Emotional Peak-End Closing Curtain — Real Concert Photo ("gracias x venir / os amo <3") */}
      <div
        ref={curtainRef}
        className="relative w-full min-h-[64svh] sm:min-h-[76svh] overflow-hidden bg-[#050505]"
      >
        <motion.div
          style={{ scale: imageScale, opacity: imageOpacity }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src="/images/user/rels-gracias-closing.jpg"
            alt={
              lang === 'es'
                ? 'Pantalla de cierre en concierto de Rels B con el mensaje gracias x venir os amo <3'
                : 'Rels B closing concert screen reading gracias x venir os amo <3'
            }
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover object-[48%_56%]"
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28 sm:h-40"
          style={{
            background:
              'linear-gradient(to bottom, #050505 0%, rgba(5, 5, 5, 0.65) 45%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-52"
          style={{
            background:
              'linear-gradient(to top, #050505 0%, rgba(5, 5, 5, 0.8) 44%, transparent 100%)',
          }}
        />
      </div>

      {/* NOTHIN'-Style Ultra-Minimal Monochrome Footer: Social Stack + Colossal Edge-to-Edge RELS B */}
      <div className="w-full px-4 sm:px-7 lg:px-10 pt-16 sm:pt-24 pb-6 sm:pb-10 flex flex-col justify-between min-h-[58svh] sm:min-h-[68svh]">
        {/* Right-Aligned Pure Social Network Names Only */}
        <div className="flex justify-end pr-0 sm:pr-6 lg:pr-20">
          <nav
            aria-label={lang === 'es' ? 'Redes sociales de Rels B' : 'Rels B social links'}
          >
            <ul className="list-none p-0 m-0 flex flex-col items-start gap-1.5 sm:gap-2">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center min-h-[36px] font-grotesk font-semibold text-xl sm:text-2xl tracking-[-0.02em] text-[#ffffff] hover:opacity-80 transition-opacity duration-200"
                  >
                    <RollingText text={link.label} hoverItalic />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Colossal Edge-to-Edge Full-Width Interactive RELS B Wordmark */}
        <div
          ref={mastheadRef}
          className="mt-16 sm:mt-24 overflow-hidden w-full"
        >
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
                  className="font-grotesk font-black leading-[0.78] tracking-[-0.055em] text-[#ffffff] cursor-default inline-block will-change-transform"
                  style={{
                    fontSize: 'clamp(4.6rem, 23.2vw, 24rem)',
                    fontVariationSettings: "'wght' 900",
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
