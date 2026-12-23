import { useEffect, useState, useCallback, useMemo } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { officialAudio, type PlayerSnapshot } from './utils/audioPlayer';
import {
  CHRONOLOGICAL_DISCOGRAPHY,
  DOCK_CYCLE_ERA_IDS,
  type AlbumItem,
  type EssentialTrack,
  type Lang,
} from './data/artistData';
import { Navbar } from './components/Navbar';
import { ConcertHeroSection } from './components/ConcertHeroSection';
import { BiographySection } from './components/BiographySection';
import { DiscographyChronology } from './components/DiscographyChronology';
import { AchievementsSection } from './components/AchievementsSection';
import { CollaboratorsSection } from './components/CollaboratorsSection';
import { Footer } from './components/Footer';
import { FloatingDock } from './components/FloatingDock';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = [
  'inicio',
  'biografia',
  'discografia',
  'hazanas',
  'colaboraciones',
];

export default function App() {
  const [lang, setLang] = useState<Lang>('es');
  // Start with earliest chronological album ready; colorimetry morphs live during scroll
  const [activeAlbumId, setActiveAlbumId] = useState<string>(CHRONOLOGICAL_DISCOGRAPHY[0].id);
  const [activeSection, setActiveSection] = useState<string>('inicio');
  const [player, setPlayer] = useState<PlayerSnapshot>(() => officialAudio.getSnapshot());

  const activeAlbum = useMemo(() => {
    return (
      CHRONOLOGICAL_DISCOGRAPHY.find((a) => a.id === activeAlbumId) ??
      CHRONOLOGICAL_DISCOGRAPHY[0]
    );
  }, [activeAlbumId]);

  // Sync <html lang> for accessibility
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Apply live Album-Colorimetry tokens onto :root
  useEffect(() => {
    const root = document.documentElement;
    if (activeSection === 'inicio') {
      root.style.setProperty('--era-bg', '#080808');
      root.style.setProperty('--era-surface', '#131211');
      root.style.setProperty('--era-accent', '#f0e8dc');
      root.style.setProperty('--era-secondary', '#b8aea2');
      root.style.setProperty('--era-ink-on-accent', '#0c0b0a');
      root.style.setProperty('--era-glow', 'rgba(240, 232, 220, 0.16)');
      return;
    }

    const { theme } = activeAlbum;
    root.style.setProperty('--era-bg', theme.bg);
    root.style.setProperty('--era-surface', theme.surface);
    root.style.setProperty('--era-accent', theme.accent);
    root.style.setProperty('--era-secondary', theme.secondary);
    root.style.setProperty('--era-ink-on-accent', theme.inkOnAccent);
    root.style.setProperty('--era-glow', theme.glow);
  }, [activeAlbum, activeSection]);

  // Subscribe to official audio player snapshots
  useEffect(() => {
    const unsubscribe = officialAudio.subscribe(setPlayer);
    return () => {
      unsubscribe();
      officialAudio.stop();
    };
  }, []);

  // Initialize Lenis smooth inertia scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.2,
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

  // Track active narrative act via IntersectionObserver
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
        rootMargin: '-18% 0px -55% 0px',
        threshold: [0.05, 0.25, 0.5],
      }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const handleActiveAlbumChange = useCallback((album: AlbumItem) => {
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

  return (
    <div className="relative min-h-screen era-morph" style={{ backgroundColor: 'var(--era-bg)' }}>
      <a href="#main-content" className="skip-to-main">
        {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
      </a>

      <div aria-hidden="true" className="film-grain" />

      <Navbar
        lang={lang}
        onToggleLang={handleToggleLang}
        isSoundPlaying={player.isPlaying}
        onToggleSound={handleToggleGlobalSound}
        activeSection={activeSection}
        activeAlbumTitle={activeAlbum.title}
        isLightSection={activeSection === 'biografia'}
      />

      <main id="main-content">
        {/* ACT I: Full-bleed Photo 5 concert opening dissolving smoothly on scroll */}
        <ConcertHeroSection lang={lang} />

        {/* ACT II: Card-free editorial Biography with user's real portraits */}
        <BiographySection lang={lang} />

        {/* ACT III: Full-viewport 14-album scroll-dissolving chronology with tailored colorimetry */}
        <DiscographyChronology
          lang={lang}
          activeAlbum={activeAlbum}
          onActiveAlbumChange={handleActiveAlbumChange}
          playingTrackId={player.isPlaying ? (player.track?.id ?? null) : null}
          audioStatus={player.status}
          onPlayAlbum={handlePlayAlbum}
          onStopSound={handleStopSound}
        />

        {/* ACT IV: Card-free monumental Achievements anchored by Photo 6 (A NEW ★ STAR stage) */}
        <AchievementsSection lang={lang} />

        {/* ACT V: Card-free Collaborations hairline index + playable anthems */}
        <CollaboratorsSection
          lang={lang}
          playingTrackId={player.isPlaying ? (player.track?.id ?? null) : null}
          playProgress={player.progress}
          onPlayTrack={handlePlayEssentialTrack}
        />
      </main>

      {/* Emotional Closing Curtain with Photo 7 ("gracias x venir / os amo <3") */}
      <Footer lang={lang} />

      {/* Minimal Floating Audio Dock — ONLY visible when audio is actively playing */}
      <FloatingDock
        lang={lang}
        visible={player.isPlaying}
        activeAlbum={activeAlbum}
        player={player}
        onTogglePlay={handleToggleGlobalSound}
        onCycleAlbumColor={handleCycleAlbumColor}
      />
    </div>
  );
}
