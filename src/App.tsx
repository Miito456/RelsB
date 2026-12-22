import { useEffect, useState, useCallback, useMemo } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { officialAudio, type PlayerSnapshot } from './utils/audioPlayer';
import type { SonicMood } from './utils/ambientAudio';
import {
  DISCOGRAPHY,
  DOCK_CYCLE_ERA_IDS,
  type AlbumItem,
  type EssentialTrack,
  type Lang,
} from './data/artistData';
import { IntroCurtain } from './components/IntroCurtain';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MarqueeBand } from './components/MarqueeBand';
import { PostcardGallerySection } from './components/PostcardGallerySection';
import { BiographySection } from './components/BiographySection';
import { TimelineSection } from './components/TimelineSection';
import { DiscographySection } from './components/DiscographySection';
import { CollaboratorsSection } from './components/CollaboratorsSection';
import { TourSection } from './components/TourSection';
import { Footer } from './components/Footer';
import { FloatingDock } from './components/FloatingDock';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = [
  'inicio',
  'postales',
  'origenes',
  'trayectoria',
  'discografia',
  'colaboraciones',
  'directo',
];

export default function App() {
  const [lang, setLang] = useState<Lang>('es');
  const [activeAlbumId, setActiveAlbumId] = useState<string>('a-new-star-1993');
  const [activeSection, setActiveSection] = useState<string>('inicio');
  const [scrolledPastHero, setScrolledPastHero] = useState<boolean>(false);
  const [player, setPlayer] = useState<PlayerSnapshot>(() => officialAudio.getSnapshot());

  const activeAlbum = useMemo(() => {
    return DISCOGRAPHY.find((a) => a.id === activeAlbumId) ?? DISCOGRAPHY[0];
  }, [activeAlbumId]);

  // Sync <html lang> with active language for assistive technology (F8)
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Apply live Album-Color Alchemy tokens onto :root whenever activeAlbum changes
  useEffect(() => {
    const root = document.documentElement;
    const { theme } = activeAlbum;
    root.style.setProperty('--era-bg', theme.bg);
    root.style.setProperty('--era-surface', theme.surface);
    root.style.setProperty('--era-accent', theme.accent);
    root.style.setProperty('--era-secondary', theme.secondary);
    root.style.setProperty('--era-ink-on-accent', theme.inkOnAccent);
    root.style.setProperty('--era-glow', theme.glow);
  }, [activeAlbum]);

  // Show FloatingDock only after scrolling past Hero or while audio is playing (F2)
  useEffect(() => {
    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 520);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Subscribe to official audio player snapshots
  useEffect(() => {
    const unsubscribe = officialAudio.subscribe(setPlayer);
    return () => {
      unsubscribe();
      officialAudio.stop();
    };
  }, []);

  // Initialize Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.12,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  // Track active navigation chapter via IntersectionObserver (includes #inicio -> fixes F4)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-22% 0px -52% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleSelectAlbum = useCallback((album: AlbumItem) => {
    setActiveAlbumId(album.id);
  }, []);

  const handlePlayAlbum = useCallback((album: AlbumItem) => {
    setActiveAlbumId(album.id);
    officialAudio.playTrack({
      id: album.id,
      title: album.previewTrack ?? album.title,
      subtitle: `${album.title} (${album.year})`,
      coverImage: album.coverImage,
      previewUrl: album.previewUrl,
      mood: album.mood,
    });
  }, []);

  const handlePlayEssentialTrack = useCallback((track: EssentialTrack) => {
    officialAudio.playTrack({
      id: track.id,
      title: track.title,
      subtitle: `${track.project} (${track.year})`,
      coverImage: track.coverImage,
      previewUrl: track.previewUrl,
      mood: track.mood,
    });
  }, []);

  const handleSelectMood = useCallback(
    (mood: SonicMood) => {
      const match = DISCOGRAPHY.find((a) => a.mood === mood) ?? activeAlbum;
      officialAudio.playAmbientMood(mood, match.moodLabel[lang], match.coverImage);
    },
    [activeAlbum, lang]
  );

  const handleToggleGlobalSound = useCallback(() => {
    if (player.isPlaying) {
      officialAudio.stop();
    } else {
      handlePlayAlbum(activeAlbum);
    }
  }, [player.isPlaying, activeAlbum, handlePlayAlbum]);

  const handleStopSound = useCallback(() => {
    officialAudio.stop();
  }, []);

  const handleCycleAlbumColor = useCallback(() => {
    const idx = DOCK_CYCLE_ERA_IDS.indexOf(activeAlbum.id as (typeof DOCK_CYCLE_ERA_IDS)[number]);
    const nextId = DOCK_CYCLE_ERA_IDS[(idx + 1) % DOCK_CYCLE_ERA_IDS.length];
    setActiveAlbumId(nextId);
  }, [activeAlbum.id]);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'es' ? 'en' : 'es'));
  }, []);

  const activeMood: SonicMood = player.track?.mood ?? activeAlbum.mood;
  const isAmbientMoodActive = player.isPlaying && player.track?.id === `mood-${activeMood}`;

  return (
    <div className="relative min-h-screen era-morph" style={{ backgroundColor: 'var(--era-bg)' }}>
      <a href="#main-content" className="skip-to-main">
        {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
      </a>

      <div aria-hidden="true" className="film-grain" />
      <IntroCurtain />

      <Navbar
        lang={lang}
        onToggleLang={handleToggleLang}
        isSoundPlaying={player.isPlaying}
        onToggleSound={handleToggleGlobalSound}
        activeSection={activeSection}
        activeAlbumTitle={activeAlbum.title}
      />

      <main id="main-content">
        <HeroSection
          lang={lang}
          activeAlbum={activeAlbum}
          onSelectAlbum={handleSelectAlbum}
          isCurrentAlbumPlaying={player.isPlaying && player.track?.id === activeAlbum.id}
          audioStatus={player.status}
          onToggleAlbumPreview={handlePlayAlbum}
        />

        <MarqueeBand lang={lang} />

        <PostcardGallerySection
          lang={lang}
          activeAlbum={activeAlbum}
          playingTrackId={player.isPlaying ? (player.track?.id ?? null) : null}
          onActivateAlbum={handlePlayAlbum}
        />

        <BiographySection
          lang={lang}
          activeMood={activeMood}
          isSoundPlaying={isAmbientMoodActive}
          onSelectMood={handleSelectMood}
        />

        <TimelineSection
          lang={lang}
          activeAlbumId={activeAlbum.id}
          onApplyEraAlbum={(albumId) => setActiveAlbumId(albumId)}
        />

        <DiscographySection
          lang={lang}
          selectedAlbumId={activeAlbum.id}
          onSelectAlbum={handleSelectAlbum}
          playingTrackId={player.isPlaying ? (player.track?.id ?? null) : null}
          onPlayAlbum={handlePlayAlbum}
          onStopSound={handleStopSound}
        />

        <CollaboratorsSection
          lang={lang}
          playingTrackId={player.isPlaying ? (player.track?.id ?? null) : null}
          playProgress={player.progress}
          onPlayTrack={handlePlayEssentialTrack}
        />

        <TourSection lang={lang} />
      </main>

      <Footer lang={lang} />

      <FloatingDock
        lang={lang}
        visible={scrolledPastHero || player.isPlaying}
        activeAlbum={activeAlbum}
        player={player}
        onTogglePlay={handleToggleGlobalSound}
        onCycleAlbumColor={handleCycleAlbumColor}
      />
    </div>
  );
}
