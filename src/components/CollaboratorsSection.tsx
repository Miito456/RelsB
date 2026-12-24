import { useMemo, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowUpRight, Music2, Pause, Play } from 'lucide-react';
import {
  COLLABORATORS,
  ESSENTIAL_TRACKS,
  UI_COPY,
  type CollaboratorItem,
  type EssentialTrack,
  type Lang,
} from '../data/artistData';
import {
  MaskedKineticHeading,
  ScrollAppearText,
} from './EditorialMotion';
import { ScrollAwareLoopVideo } from './ScrollAwareLoopVideo';

export interface CollaboratorsSectionProps {
  lang: Lang;
  playingTrackId: string | null;
  playProgress: number;
  onPlayTrack: (track: EssentialTrack) => void;
}

type CategoryFilter = 'all' | CollaboratorItem['category'];

interface TrackDossier {
  streams: { es: string; en: string };
  credits: { es: string; en: string };
  sound: { es: string; en: string };
  extendedStory: { es: string; en: string };
}

// Verified metadata sourced exclusively from src/data/artistData.ts
const ESSENTIAL_TRACK_DOSSIER: Record<string, TrackDossier> = {
  'a-mi': {
    streams: { es: '+1.100M en Spotify', en: '1.1B+ on Spotify' },
    credits: {
      es: 'Itchy & Buco Sounds, Lex Luthorz',
      en: 'Itchy & Buco Sounds, Lex Luthorz',
    },
    sound: { es: 'R&B melódico y clásico', en: 'Classic melodic R&B' },
    extendedStory: {
      es: 'Estrenada en febrero de 2019, se convirtió en su himno universal definitivo y consolidó su proyección internacional en España y Latinoamérica, donde hoy concentra más del 80% de sus oyentes globales.',
      en: 'Released in February 2019, it became his defining universal anthem and cemented his international reach across Spain and Latin America, where over 80% of his global listeners reside.',
    },
  },
  'como-dormiste': {
    streams: { es: '~766M en Spotify', en: '~766M on Spotify' },
    credits: {
      es: 'Flakk Team — Videoclip con Lali Espósito',
      en: 'Flakk Team — Video starring Lali Espósito',
    },
    sound: { es: 'R&B íntimo y urbano', en: 'Intimate urban R&B' },
    extendedStory: {
      es: 'Fenómeno hispanoamericano lanzado en plena etapa independiente bajo Flakk Team. Su videoclip contó con Lali Espósito como protagonista y reforzó la conexión artística entre España y Argentina.',
      en: 'A transatlantic phenomenon released during his independent Flakk Team run. Its music video starred Lali Espósito and strengthened the artistic bridge between Spain and Argentina.',
    },
  },
  'lo-que-hay-x-aqui': {
    streams: { es: '~495M en Spotify', en: '~495M on Spotify' },
    credits: { es: 'Itchy & Buco Sounds', en: 'Itchy & Buco Sounds' },
    sound: {
      es: 'R&B confesional y pulso afrobeat',
      en: 'Confessional R&B & afrobeat pulse',
    },
    extendedStory: {
      es: 'Publicada en 2023 junto a sus inseparables productores mallorquines Itchy & Buco Sounds, tendió el puente exacto entre su escritura confesional y la ola afrobeat que definió la saga AfroLOVA.',
      en: 'Released in 2023 with longtime Mallorcan producers Itchy & Buco Sounds, it built the exact bridge between his confessional songwriting and the afrobeat wave that defined the AfroLOVA saga.',
    },
  },
  'pa-quererte': {
    streams: { es: '~282M en Spotify', en: '~282M on Spotify' },
    credits: {
      es: 'Edgar Barrera y Harto Rodríguez',
      en: 'Edgar Barrera & Harto Rodríguez',
    },
    sound: { es: 'Romanticismo urbano', en: 'Urban romance' },
    extendedStory: {
      es: 'Pieza luminosa de 2022 coproducida junto a Edgar Barrera y Harto Rodríguez. Su sencillez melódica la transformó en uno de los momentos más coreados de sus giras por arenas y estadios.',
      en: 'A radiant 2022 cut co-produced with Edgar Barrera and Harto Rodríguez. Its melodic warmth turned it into one of the loudest sing-alongs across his arena and stadium tours.',
    },
  },
  'tu-vas-sin': {
    streams: { es: "Pilar de afroLOVA 25'", en: "afroLOVA 25' standout" },
    credits: {
      es: 'Flakk Team / Dale Play Records',
      en: 'Flakk Team / Dale Play Records',
    },
    sound: { es: 'Afrobeat y cadencia balear', en: 'Afrobeat & Balearic groove' },
    extendedStory: {
      es: "Incluida en «afroLOVA 25'» (2025), encarna la cara más bailable del repertorio de Rels B y destacó como uno de los puntos más altos de su gira mundial A New Star World Tour.",
      en: "Featured on \"afroLOVA 25'\" (2025), it embodies the most danceable side of Rels B's catalog and stood out as a peak moment of the A New Star World Tour.",
    },
  },
  'el-cielo': {
    streams: { es: 'Era love love FLAKK (2026)', en: 'love love FLAKK era (2026)' },
    credits: {
      es: 'love love FLAKK — era con Kali Uchis y DJ Swet',
      en: 'love love FLAKK — era with Kali Uchis & DJ Swet',
    },
    sound: { es: 'R&B sedoso y atmosférico', en: 'Silky atmospheric R&B' },
    extendedStory: {
      es: 'Parte de «love love FLAKK» (mayo de 2026), álbum que también reunió «EL CIELO» junto a Kali Uchis y la producción de DJ Swet, llevando la propuesta de Daniel Heredia a una nueva órbita global.',
      en: 'Taken from "love love FLAKK" (May 2026), the album that also paired "EL CIELO" with Kali Uchis and production from DJ Swet, lifting Daniel Heredia\'s sound to a new global orbit.',
    },
  },
};

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface FloatingClipSpec {
  id: string;
  src: string;
  poster: string;
  posClass: string;
  widthClass: string;
  aspectClass: string;
  yRange: [number, number];
  rotateRange: [number, number];
}

// 21-clip dense ambient collage spanning 1% -> 89% across left, center-offset & right lanes
const COLLAB_FLOATING_VIDEOS: FloatingClipSpec[] = [
  { id: 'tt-01', src: '/videos/collab-tt-01.mp4', poster: '/videos/collab-tt-01-poster.jpg', posClass: 'top-[1%] left-[1%] lg:left-[2%]', widthClass: 'w-[125px] sm:w-[150px] lg:w-[175px]', aspectClass: 'aspect-[9/16]', yRange: [-55, 70], rotateRange: [-2.2, 1.4] },
  { id: 'studio', src: '/videos/collab-studio-loop.mp4', poster: '/videos/collab-studio-poster.jpg', posClass: 'top-[2%] right-[2%] lg:right-[3%]', widthClass: 'w-[180px] sm:w-[235px] lg:w-[285px]', aspectClass: 'aspect-[4/3]', yRange: [-70, 85], rotateRange: [-1.4, 1.6] },
  { id: 'tt-02', src: '/videos/collab-tt-02.mp4', poster: '/videos/collab-tt-02-poster.jpg', posClass: 'top-[6%] left-[30%] lg:left-[34%]', widthClass: 'w-[115px] sm:w-[140px] lg:w-[165px]', aspectClass: 'aspect-[9/16]', yRange: [60, -80], rotateRange: [1.6, -1.8] },
  { id: 'tt-03', src: '/videos/collab-tt-03.mp4', poster: '/videos/collab-tt-03-poster.jpg', posClass: 'top-[11%] right-[18%] lg:right-[22%]', widthClass: 'w-[120px] sm:w-[148px] lg:w-[175px]', aspectClass: 'aspect-[9/16]', yRange: [-45, 75], rotateRange: [2.0, -1.2] },
  { id: 'tt-04', src: '/videos/collab-tt-04.mp4', poster: '/videos/collab-tt-04-poster.jpg', posClass: 'top-[16%] left-[6%] lg:left-[10%]', widthClass: 'w-[130px] sm:w-[160px] lg:w-[190px]', aspectClass: 'aspect-[9/16]', yRange: [70, -60], rotateRange: [-1.8, 1.8] },
  { id: 'tt-05', src: '/videos/collab-tt-05.mp4', poster: '/videos/collab-tt-05-poster.jpg', posClass: 'top-[21%] right-[1%] lg:right-[2%]', widthClass: 'w-[135px] sm:w-[165px] lg:w-[195px]', aspectClass: 'aspect-[9/16]', yRange: [-65, 80], rotateRange: [1.5, -2.0] },
  { id: 'tt-06', src: '/videos/collab-tt-06.mp4', poster: '/videos/collab-tt-06-poster.jpg', posClass: 'top-[25%] left-[44%] lg:left-[47%]', widthClass: 'w-[115px] sm:w-[145px] lg:w-[170px]', aspectClass: 'aspect-[9/16]', yRange: [55, -75], rotateRange: [-2.0, 1.2] },
  { id: 'tt-07', src: '/videos/collab-tt-07.mp4', poster: '/videos/collab-tt-07-poster.jpg', posClass: 'top-[30%] left-[1%] lg:left-[3%]', widthClass: 'w-[145px] sm:w-[180px] lg:w-[215px]', aspectClass: 'aspect-square', yRange: [-60, 65], rotateRange: [1.2, -1.6] },
  { id: 'tt-08', src: '/videos/collab-tt-08.mp4', poster: '/videos/collab-tt-08-poster.jpg', posClass: 'top-[34%] right-[15%] lg:right-[20%]', widthClass: 'w-[125px] sm:w-[155px] lg:w-[182px]', aspectClass: 'aspect-[9/16]', yRange: [80, -70], rotateRange: [-1.5, 2.0] },
  { id: 'live', src: '/videos/collab-live-loop.mp4', poster: '/videos/collab-live-poster.jpg', posClass: 'top-[40%] left-[12%] lg:left-[18%]', widthClass: 'w-[185px] sm:w-[240px] lg:w-[290px]', aspectClass: 'aspect-video', yRange: [75, -90], rotateRange: [1.6, -1.3] },
  { id: 'tt-09', src: '/videos/collab-tt-09.mp4', poster: '/videos/collab-tt-09-poster.jpg', posClass: 'top-[44%] right-[2%] lg:right-[4%]', widthClass: 'w-[130px] sm:w-[160px] lg:w-[190px]', aspectClass: 'aspect-[9/16]', yRange: [-75, 65], rotateRange: [-2.1, 1.4] },
  { id: 'tt-10', src: '/videos/collab-tt-10.mp4', poster: '/videos/collab-tt-10-poster.jpg', posClass: 'top-[49%] left-[2%] lg:left-[4%]', widthClass: 'w-[122px] sm:w-[150px] lg:w-[178px]', aspectClass: 'aspect-[9/16]', yRange: [65, -80], rotateRange: [1.9, -1.5] },
  { id: 'tt-11', src: '/videos/collab-tt-11.mp4', poster: '/videos/collab-tt-11-poster.jpg', posClass: 'top-[53%] left-[38%] lg:left-[42%]', widthClass: 'w-[120px] sm:w-[148px] lg:w-[172px]', aspectClass: 'aspect-[9/16]', yRange: [-60, 85], rotateRange: [-1.4, 2.0] },
  { id: 'tt-12', src: '/videos/collab-tt-12.mp4', poster: '/videos/collab-tt-12-poster.jpg', posClass: 'top-[58%] right-[12%] lg:right-[16%]', widthClass: 'w-[135px] sm:w-[170px] lg:w-[205px]', aspectClass: 'aspect-[4/5]', yRange: [70, -65], rotateRange: [1.5, -1.8] },
  { id: 'tt-13', src: '/videos/collab-tt-13.mp4', poster: '/videos/collab-tt-13-poster.jpg', posClass: 'top-[62%] left-[8%] lg:left-[12%]', widthClass: 'w-[138px] sm:w-[172px] lg:w-[205px]', aspectClass: 'aspect-[3/4]', yRange: [-70, 60], rotateRange: [-1.9, 1.3] },
  { id: 'tt-14', src: '/videos/collab-tt-14.mp4', poster: '/videos/collab-tt-14-poster.jpg', posClass: 'top-[67%] right-[1%] lg:right-[3%]', widthClass: 'w-[128px] sm:w-[158px] lg:w-[186px]', aspectClass: 'aspect-[9/16]', yRange: [60, -75], rotateRange: [1.4, -2.0] },
  { id: 'tt-15', src: '/videos/collab-tt-15.mp4', poster: '/videos/collab-tt-15-poster.jpg', posClass: 'top-[71%] left-[32%] lg:left-[38%]', widthClass: 'w-[118px] sm:w-[145px] lg:w-[170px]', aspectClass: 'aspect-[9/16]', yRange: [-55, 80], rotateRange: [-1.6, 1.6] },
  { id: 'tt-16', src: '/videos/collab-tt-16.mp4', poster: '/videos/collab-tt-16-poster.jpg', posClass: 'top-[76%] left-[2%] lg:left-[4%]', widthClass: 'w-[126px] sm:w-[155px] lg:w-[184px]', aspectClass: 'aspect-[9/16]', yRange: [75, -60], rotateRange: [2.0, -1.2] },
  { id: 'tt-17', src: '/videos/collab-tt-17.mp4', poster: '/videos/collab-tt-17-poster.jpg', posClass: 'top-[80%] right-[18%] lg:right-[24%]', widthClass: 'w-[124px] sm:w-[152px] lg:w-[180px]', aspectClass: 'aspect-[9/16]', yRange: [-65, 70], rotateRange: [-1.5, 1.9] },
  { id: 'crowd', src: '/videos/achievements-crowd-loop.mp4', poster: '/videos/achievements-crowd-poster.jpg', posClass: 'top-[85%] left-[12%] lg:left-[20%]', widthClass: 'w-[180px] sm:w-[235px] lg:w-[285px]', aspectClass: 'aspect-video', yRange: [-55, 70], rotateRange: [-1.2, 1.5] },
  { id: 'tt-18', src: '/videos/collab-tt-18.mp4', poster: '/videos/collab-tt-18-poster.jpg', posClass: 'top-[87%] right-[2%] lg:right-[4%]', widthClass: 'w-[130px] sm:w-[162px] lg:w-[192px]', aspectClass: 'aspect-[9/16]', yRange: [55, -75], rotateRange: [1.6, -1.7] },
];

function FloatingCollabClip({
  clip,
  scrollYProgress,
  hideOnMobile = false,
}: {
  clip: FloatingClipSpec;
  scrollYProgress: MotionValue<number>;
  hideOnMobile?: boolean;
}) {
  const y = useTransform(scrollYProgress, [0, 1], clip.yRange);
  const rotate = useTransform(scrollYProgress, [0, 1], clip.rotateRange);

  return (
    <motion.div
      style={{ y, rotate }}
      className={`${hideOnMobile ? 'hidden md:block ' : ''}absolute ${clip.posClass} ${clip.widthClass} ${clip.aspectClass} rounded-[8px] overflow-hidden opacity-[0.4] lg:opacity-[0.5] will-change-transform`}
    >
      <ScrollAwareLoopVideo
        src={clip.src}
        poster={clip.poster}
        className="w-full h-full object-cover object-center"
      />
      <div
        className="absolute inset-0"
        style={{ boxShadow: 'inset 0 0 32px rgba(5, 5, 5, 0.7)' }}
      />
    </motion.div>
  );
}

export function CollaboratorsSection({
  lang,
  playingTrackId,
  playProgress,
  onPlayTrack,
}: CollaboratorsSectionProps) {
  const prefersReducedMotion = false;
  const sectionRef = useRef<HTMLElement>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const categoryTabs: { id: CategoryFilter; label: string }[] = useMemo(
    () => [
      { id: 'all', label: lang === 'es' ? 'Todos' : 'All' },
      { id: 'Producción', label: lang === 'es' ? 'Producción' : 'Production' },
      { id: 'Voces', label: lang === 'es' ? 'Voces' : 'Vocals' },
    ],
    [lang]
  );

  const visibleCollaborators = useMemo(() => {
    if (categoryFilter === 'all') return COLLABORATORS;
    return COLLABORATORS.filter((item) => item.category === categoryFilter);
  }, [categoryFilter]);

  const activeTrack = useMemo(
    () => ESSENTIAL_TRACKS.find((track) => track.id === playingTrackId) ?? null,
    [playingTrackId]
  );

  const activeDossier = activeTrack
    ? ESSENTIAL_TRACK_DOSSIER[activeTrack.id] ?? null
    : null;

  const localizeCategory = (category: CollaboratorItem['category']) => {
    if (lang === 'es') return category;
    return category === 'Producción' ? 'Production' : 'Vocals';
  };

  const localizeProject = (project: string) => {
    if (lang === 'en' && project === 'Sencillo') return 'Single';
    return project;
  };

  const localizeFeaturing = (featuring?: string) => {
    if (!featuring || lang === 'es') return featuring;
    return featuring.replace(
      /^Era love love FLAKK \(junto a «EL CIELO» ft\. Kali Uchis\)$/,
      'love love FLAKK era (alongside "EL CIELO" ft. Kali Uchis)'
    );
  };

  const clampedProgress = Math.min(1, Math.max(0, playProgress));

  return (
    <section
      id="colaboraciones"
      ref={sectionRef}
      data-theme="dark"
      data-nav-theme="dark"
      className="relative bg-[#050505] text-[var(--page-ink)] py-24 lg:py-36 overflow-x-clip"
    >
      {/* Dense Floating Ambient Parallax Video Collage (21 live collaboration loops behind z-10 content) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {COLLAB_FLOATING_VIDEOS.map((clip, idx) => (
          <FloatingCollabClip
            key={clip.id}
            clip={clip}
            scrollYProgress={scrollYProgress}
            hideOnMobile={idx % 2 === 1}
          />
        ))}

        {/* Smooth dark readability wash guaranteeing crisp WCAG AA/AAA foreground legibility across the collage */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,5,5,0.74) 0%, rgba(5,5,5,0.58) 14%, rgba(5,5,5,0.58) 86%, rgba(5,5,5,0.78) 100%)',
          }}
        />
      </div>

      <div
        className="site-container relative z-10"
        style={{ textShadow: '0 2px 16px rgba(5, 5, 5, 0.85)' }}
      >
        {/* Header + Understated Underline Category Tabs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10">
          <div className="max-w-2xl min-w-0 py-1">
            <MaskedKineticHeading
              as="h2"
              text={UI_COPY.collaborators.heading[lang]}
              className="m-0 font-display font-extrabold tracking-[-0.03em] leading-[1.04] text-[var(--page-ink)] min-w-0 break-words"
              style={{
                fontSize: 'clamp(2.1rem, 4.4vw, 3.6rem)',
                overflowWrap: 'break-word',
              }}
            />
            <ScrollAppearText shiftY={18}>
              <p className="mt-4 text-base sm:text-lg text-[var(--page-ink-secondary)] leading-relaxed">
                {UI_COPY.collaborators.intro[lang]}
              </p>
            </ScrollAppearText>
          </div>

          <div
            role="tablist"
            aria-label={
              lang === 'es'
                ? 'Filtrar colaboradores por categoría'
                : 'Filter collaborators by category'
            }
            className="flex flex-wrap items-center gap-x-7 sm:gap-x-9 gap-y-2 border-b border-white/10 self-start lg:self-auto"
          >
            {categoryTabs.map((tab) => {
              const isActive = categoryFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`relative min-h-[44px] py-2.5 text-sm font-medium transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--page-ink)] ${
                    isActive
                      ? 'text-[var(--page-ink)]'
                      : 'text-[var(--page-ink-muted)] hover:text-[var(--page-ink)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="collab-category-underline"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 420, damping: 34 }
                      }
                      className="absolute left-0 right-0 -bottom-px h-[2px] bg-[var(--page-ink)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Edge-to-Edge Interactive Hairline Credits Index — ZERO boxed cards */}
        <div>
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleCollaborators.map((collab, idx) => {
              const isLast = idx === visibleCollaborators.length - 1;
              return (
                <motion.article
                  key={collab.id}
                  layout={!prefersReducedMotion}
                  initial={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  exit={
                    prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.48,
                    delay: prefersReducedMotion ? 0 : Math.min(idx * 0.045, 0.27),
                    ease: EASE_EXPO,
                  }}
                  className={`group row-invert-sweep grid grid-cols-1 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.82fr)_minmax(0,1.25fr)] gap-y-4 lg:gap-x-10 xl:gap-x-12 items-start py-7 sm:py-9 px-3 sm:px-4 -mx-3 sm:-mx-4 ${
                    isLast ? '' : 'border-b border-white/10'
                  } transition-colors duration-300`}
                >
                  {/* Name with full-row inversion */}
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="tabular-nums text-xs font-medium text-[#d4d4d4] group-hover:text-[var(--page-bg)]/75 transition-colors duration-300 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3
                      className={`m-0 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] leading-tight text-[var(--page-ink)] group-hover:text-[var(--page-bg)] transition-[color,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] min-w-0 break-words ${
                        prefersReducedMotion ? '' : 'group-hover:translate-x-2'
                      }`}
                      style={{ overflowWrap: 'break-word' }}
                    >
                      {collab.name}
                    </h3>
                  </div>

                  {/* Role in editorial italic serif + quiet category label */}
                  <div className="min-w-0">
                    <p className="m-0 font-serif-editorial italic text-xl sm:text-2xl text-[var(--page-ink-secondary)] group-hover:text-[var(--page-bg)]/85 transition-colors duration-300 leading-snug">
                      {collab.role[lang]}
                    </p>
                    <p className="m-0 mt-1 text-xs text-[#cfcfcf] group-hover:text-[var(--page-bg)]/70 transition-colors duration-300">
                      {localizeCategory(collab.category)}
                    </p>
                  </div>

                  {/* Editorial Note + Featured Tracks cleanly aligned on right */}
                  <div className="min-w-0 flex flex-col gap-3.5">
                    <p className="m-0 text-sm sm:text-[15px] text-[var(--page-ink-secondary)] group-hover:text-[var(--page-bg)]/85 transition-colors duration-300 leading-relaxed">
                      {collab.note[lang]}
                    </p>

                    <ul className="list-none p-0 m-0 flex flex-wrap items-center gap-x-5 gap-y-1.5">
                      {collab.featuredTracks.map((track) => (
                        <li
                          key={track}
                          className="inline-flex items-center gap-1.5 text-sm text-[var(--page-ink)] group-hover:text-[var(--page-bg)] transition-colors duration-300 leading-snug"
                        >
                          <Music2
                            className="w-3.5 h-3.5 shrink-0 text-[var(--page-ink-muted)] group-hover:text-[var(--page-bg)]/70 transition-colors duration-300"
                            aria-hidden="true"
                          />
                          <span>{track}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Himnos con escucha directa — Expandable Large-Cover Spotlight + Playable Rows */}
        <div className="mt-20 lg:mt-28 pt-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <h3
              className="m-0 font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-[-0.02em] leading-[1.08] text-[var(--page-ink)] min-w-0 break-words"
              style={{ overflowWrap: 'break-word' }}
            >
              {UI_COPY.collaborators.essentialsHeading[lang]}
            </h3>
            <span className="tabular-nums text-sm text-[var(--page-ink-muted)]">
              {lang === 'es' ? '06 piezas fundamentales' : '06 essential records'}
            </span>
          </div>

          {/* Expandable Now-Playing Large-Cover Spotlight */}
          <AnimatePresence mode="wait">
            {activeTrack && activeDossier && (
              <motion.div
                key={activeTrack.id}
                initial={{ opacity: 0, y: 20, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -14, scale: 0.985 }}
                transition={{ duration: 0.42, ease: EASE_EXPO }}
                className="relative mb-10 rounded-[10px] border border-white/15 bg-[#0c0c0c]/92 backdrop-blur-md p-6 sm:p-8 lg:p-10 overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-[auto_minmax(0,1fr)] gap-8 lg:gap-12 items-center">
                  {/* Large Full-Color Square Cover + Peeking Spinning Monochrome Vinyl */}
                  <div className="relative flex justify-center md:justify-start pr-8 sm:pr-12">
                    {/* Peeking vinyl disc */}
                    <div
                      aria-hidden="true"
                      className="vinyl-spinning absolute right-0 sm:right-2 top-1/2 -translate-y-1/2 w-44 h-44 sm:w-56 sm:h-56 lg:w-64 lg:h-64 rounded-full border border-white/15"
                      style={{
                        background:
                          'radial-gradient(circle at center, #050505 0%, #050505 16%, #2a2a2a 17%, #111111 24%, #1d1d1d 35%, #0d0d0d 46%, #1c1c1c 58%, #0a0a0a 72%, #181818 85%, #050505 100%)',
                      }}
                    >
                      <div className="absolute inset-[42%] rounded-full border border-white/25 bg-[#050505]" />
                    </div>

                    <button
                      type="button"
                      onClick={() => onPlayTrack(activeTrack)}
                      aria-label={
                        lang === 'es'
                          ? `Pausar preview de ${activeTrack.title}`
                          : `Pause preview of ${activeTrack.title}`
                      }
                      className="group/cover relative z-10 block w-52 h-52 sm:w-64 sm:h-64 lg:w-72 lg:h-72 rounded-[8px] overflow-hidden border border-white/20 shadow-[0_24px_60px_rgba(0,0,0,0.72)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                    >
                      <img
                        src={activeTrack.coverImage}
                        alt={`${activeTrack.title} — Rels B`}
                        className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cover:scale-[1.04]"
                      />
                      <span className="absolute inset-0 bg-[#050505]/0 group-hover/cover:bg-[#050505]/38 transition-colors duration-200 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-[#050505]/85 border border-white/30 text-white opacity-0 group-hover/cover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                          <Pause className="w-5 h-5" aria-hidden="true" />
                        </span>
                      </span>
                    </button>
                  </div>

                  {/* Rich Track Dossier */}
                  <div className="min-w-0 flex flex-col gap-5">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[#b8b8b8]">
                      <span className="inline-flex items-center gap-2 text-[#ffffff]">
                        <span className="w-2 h-2 rounded-full bg-[#ffffff] animate-pulse" aria-hidden="true" />
                        <span>{lang === 'es' ? 'Reproduciendo ahora' : 'Now playing'}</span>
                      </span>
                      <span className="tabular-nums">{activeTrack.year}</span>
                      <span>{localizeProject(activeTrack.project)}</span>
                    </div>

                    <div className="min-w-0">
                      <h4
                        className="m-0 font-display font-extrabold tracking-[-0.03em] leading-[1.02] text-[#ffffff] break-words"
                        style={{
                          fontSize: 'clamp(1.85rem, 3.6vw, 3rem)',
                          overflowWrap: 'break-word',
                        }}
                      >
                        {activeTrack.title}
                      </h4>
                      {activeTrack.featuring && (
                        <p className="m-0 mt-2 text-sm text-[#d4d4d4]">
                          {localizeFeaturing(activeTrack.featuring)}
                        </p>
                      )}
                    </div>

                    {/* 3-Column Architectural Metadata Grid */}
                    <dl className="m-0 grid grid-cols-1 sm:grid-cols-3 gap-x-6 gap-y-4 py-4 border-y border-white/10">
                      <div className="min-w-0">
                        <dt className="text-[11px] uppercase tracking-[0.12em] text-[#a3a3a3]">
                          {lang === 'es' ? 'Alcance' : 'Reach'}
                        </dt>
                        <dd className="m-0 mt-1 text-sm font-semibold text-[#ffffff] tabular-nums">
                          {activeDossier.streams[lang]}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[11px] uppercase tracking-[0.12em] text-[#a3a3a3]">
                          {lang === 'es' ? 'Créditos' : 'Credits'}
                        </dt>
                        <dd className="m-0 mt-1 text-sm font-medium text-[#e5e5e5] leading-snug">
                          {activeDossier.credits[lang]}
                        </dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="text-[11px] uppercase tracking-[0.12em] text-[#a3a3a3]">
                          {lang === 'es' ? 'Sonido' : 'Sound'}
                        </dt>
                        <dd className="m-0 mt-1 text-sm font-medium text-[#e5e5e5] leading-snug">
                          {activeDossier.sound[lang]}
                        </dd>
                      </div>
                    </dl>

                    <p className="m-0 text-sm sm:text-[15px] text-[#d4d4d4] leading-relaxed max-w-2xl">
                      {activeDossier.extendedStory[lang]}
                    </p>

                    {/* Live Progress Bar */}
                    <div
                      aria-hidden="true"
                      className="w-full h-[2px] bg-white/15 overflow-hidden rounded-full"
                    >
                      <div
                        className="h-full w-full origin-left bg-[#ffffff] transition-transform duration-150 ease-linear"
                        style={{ transform: `scaleX(${clampedProgress})` }}
                      />
                    </div>

                    {/* Minimalist Pause + Spotify Controls */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => onPlayTrack(activeTrack)}
                        className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full bg-[#ffffff] text-[#050505] text-sm font-semibold interactive-lift cursor-pointer"
                      >
                        <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{lang === 'es' ? 'Pausar' : 'Pause'}</span>
                      </button>

                      <a
                        href={`https://open.spotify.com/search/${encodeURIComponent(
                          `Rels B ${activeTrack.title}`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full border border-white/25 hover:border-white text-[#ffffff] text-sm font-medium transition-colors duration-200 interactive-lift"
                      >
                        <span>
                          {lang === 'es'
                            ? 'Escuchar en Spotify'
                            : 'Listen on Spotify'}
                        </span>
                        <span className="arrow-shoot w-4 h-4">
                          <ArrowUpRight
                            className="arrow-shoot-a w-4 h-4 shrink-0"
                            aria-hidden="true"
                          />
                          <ArrowUpRight
                            className="arrow-shoot-b w-4 h-4 shrink-0"
                            aria-hidden="true"
                          />
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div>
            {ESSENTIAL_TRACKS.map((track, idx) => {
              const indexLabel = String(idx + 1).padStart(2, '0');
              const isPlaying = playingTrackId === track.id;
              const isLast = idx === ESSENTIAL_TRACKS.length - 1;
              const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(
                `Rels B ${track.title}`
              )}`;

              return (
                <motion.div
                  key={track.id}
                  initial={
                    prefersReducedMotion ? false : { opacity: 0, y: 18 }
                  }
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.5,
                    delay: prefersReducedMotion ? 0 : idx * 0.055,
                    ease: EASE_EXPO,
                  }}
                  className={`relative group grid grid-cols-[minmax(0,auto)_minmax(0,1fr)_minmax(0,auto)] lg:grid-cols-[2.25rem_3rem_2.75rem_minmax(0,1.25fr)_4.25rem_minmax(0,0.9fr)_minmax(0,1.55fr)_auto] gap-x-4 sm:gap-x-5 gap-y-2.5 items-center py-4 sm:py-5 ${
                    isLast ? '' : 'border-b border-white/10'
                  } transition-colors duration-200 ${
                    isPlaying
                      ? 'bg-[var(--bg-elevated)]'
                      : 'hover:bg-[var(--page-surface)]'
                  }`}
                >
                  {/* 01..06 index (desktop) */}
                  <span
                    className="hidden lg:block tabular-nums font-display text-sm font-semibold"
                    style={{
                      color: isPlaying ? '#ffffff' : '#d4d4d4',
                    }}
                  >
                    {indexLabel}
                  </span>

                  {/* Official full-color square single cover + 44x44 Play/Pause button */}
                  <div className="flex items-center gap-3 lg:contents">
                    <img
                      src={track.coverImage}
                      alt={`${track.title} — Rels B`}
                      loading="lazy"
                      decoding="async"
                      className={`w-12 h-12 rounded-[4px] object-cover shrink-0 border border-white/15 ${
                        prefersReducedMotion
                          ? ''
                          : 'transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110 group-hover:-rotate-2'
                      }`}
                    />

                    <button
                      type="button"
                      onClick={() => onPlayTrack(track)}
                      aria-pressed={isPlaying}
                      aria-label={
                        isPlaying
                          ? lang === 'es'
                            ? `Pausar preview de ${track.title}`
                            : `Pause preview of ${track.title}`
                          : lang === 'es'
                            ? `Reproducir preview oficial de ${track.title}`
                            : `Play official preview of ${track.title}`
                      }
                      className={`w-11 h-11 rounded-full border inline-flex items-center justify-center shrink-0 transition-[background-color,border-color,color,transform] duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--page-ink)] ${
                        isPlaying
                          ? 'bg-[var(--page-ink)] border-transparent text-[var(--ink-dark)]'
                          : 'bg-transparent border-white/20 text-[var(--page-ink)] hover:border-white hover:bg-[var(--bg-obsidian)]'
                      }`}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <Play
                          className="w-4 h-4 shrink-0 translate-x-[1px]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </div>

                  {/* Track title & optional featuring */}
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="lg:hidden tabular-nums font-display text-xs font-semibold text-[#d4d4d4] shrink-0">
                        {indexLabel}
                      </span>
                      <p className="m-0 font-display text-lg sm:text-xl font-bold text-[var(--page-ink)] leading-snug truncate">
                        {track.title}
                      </p>
                    </div>
                    {track.featuring && (
                      <p className="m-0 text-xs sm:text-sm mt-0.5 truncate text-[var(--page-ink-secondary)]">
                        {localizeFeaturing(track.featuring)}
                      </p>
                    )}
                    {/* Compact mobile metadata */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 lg:hidden text-xs text-[var(--page-ink-muted)]">
                      <span className="tabular-nums">{track.year}</span>
                      <span>{localizeProject(track.project)}</span>
                    </div>
                  </div>

                  {/* Year (desktop) */}
                  <span className="hidden lg:block tabular-nums text-sm text-[var(--page-ink-secondary)]">
                    {track.year}
                  </span>

                  {/* Project (desktop) */}
                  <span className="hidden lg:block text-sm text-[var(--page-ink-secondary)] truncate">
                    {localizeProject(track.project)}
                  </span>

                  {/* Editorial note */}
                  <p className="m-0 col-span-3 lg:col-span-1 text-sm text-[var(--page-ink-muted)] leading-relaxed">
                    {track.note[lang]}
                  </p>

                  {/* Direct Spotify link */}
                  <a
                    href={spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={
                      lang === 'es'
                        ? `Escuchar ${track.title} en Spotify`
                        : `Listen to ${track.title} on Spotify`
                    }
                    className="row-start-1 col-start-3 lg:row-auto lg:col-auto justify-self-end w-11 h-11 rounded-full border border-white/20 group-hover:border-white group-hover:bg-[var(--page-ink)] text-[var(--page-ink-secondary)] group-hover:text-[var(--page-bg)] inline-flex items-center justify-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--page-ink)]"
                  >
                    <span className="arrow-shoot w-4 h-4">
                      <ArrowUpRight className="arrow-shoot-a w-4 h-4 shrink-0" aria-hidden="true" />
                      <ArrowUpRight className="arrow-shoot-b w-4 h-4 shrink-0" aria-hidden="true" />
                    </span>
                  </a>

                  {/* Live scaleX(playProgress) underline bar */}
                  {isPlaying && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-white/15 overflow-hidden"
                    >
                      <div
                        className="h-full w-full origin-left bg-[var(--page-ink)] transition-transform duration-150 ease-linear"
                        style={{
                          transform: `scaleX(${clampedProgress})`,
                        }}
                      />
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
