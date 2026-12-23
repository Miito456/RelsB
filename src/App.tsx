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
import type { AlbumTrackEntry } from './data/albumTracklists';
import { Navbar } from './components/Navbar';
import { ConcertHeroSection } from './components/ConcertHeroSection';
import { SectionTransition } from './components/SectionTransition';
import { BiographySection } from './components/BiographySection';
import { DiscographyChronology } from './components/DiscographyChronology';
import { AchievementsSection } from './components/AchievementsSection';
import { CollaboratorsSection } from './components/CollaboratorsSection';
import { Footer } from './components/Footer';
import { FloatingDock } from './components/FloatingDock';
import SilencioStage3D from './components/SilencioStage3D';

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
  const [activeAlbumId, setActiveAlbumId] = useState<string>(CHRONOLOGICAL_DISCOGRAPHY[0].id);
  const [activeSection, setActiveSection] = useState<string>('inicio');
  const [player, setPlayer] = useState<PlayerSnapshot>(() => officialAudio.getSnapshot());

  const activeAlbum = useMemo(() => {
    return (
      CHRONOLOGICAL_DISCOGRAPHY.find((a) => a.id === activeAlbumId) ??
      CHRONOLOGICAL_DISCOGRAPHY[0]
    );
  }, [activeAlbumId]);

  // Sync <html lang>
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Apply unified 35mm monochrome noir canvas while letting each album contribute a refined accent whisper
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--era-bg', '#070707');
    root.style.setProperty('--era-surface', '#101010');
    if (activeSection === 'discografia') {
      root.style.setProperty('--era-accent', activeAlbum.theme.accent);
      root.style.setProperty('--era-secondary', activeAlbum.theme.secondary);
      root.style.setProperty('--era-ink-on-accent', activeAlbum.theme.inkOnAccent);
    } else {
      root.style.setProperty('--era-accent', '#f4f3f0');
      root.style.setProperty('--era-secondary', '#c7c5c0');
      root.style.setProperty('--era-ink-on-accent', '#090909');
    }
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
      duration: 1.25,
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

  // Track active act via IntersectionObserver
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

  const handlePlayTrackFromAlbum = useCallback(
    (album: AlbumItem, track: AlbumTrackEntry, trackKey: string) => {
      setActiveAlbumId(album.id);
      officialAudio.playTrack({
        id: trackKey,
        title: track.title,
        subtitle: `${album.title} (${album.year})`,
        coverImage: album.coverImage,
        previewUrl: track.previewUrl,
        mood: album.mood,
      });
    },
    []
  );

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
    <div className="relative min-h-screen">
      {/* z-0: Smoothly morphing base canvas (warm Mallorcan Limestone in Bio, matte 35mm Obsidian elsewhere) */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none era-morph"
        style={{
          backgroundColor:
            activeSection === 'biografia' ? 'var(--bg-limestone)' : 'var(--bg-obsidian)',
        }}
      />

      {/* z-[1]: 3D WebGL Artifacts strictly ABOVE base background and strictly BEHIND all text & images */}
      <SilencioStage3D activeAlbumCover={activeAlbum.coverImage} />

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

      <main id="main-content" className="relative z-10">
        {/* ACT I: Full-bleed Photo 5 concert opening dissolving smoothly on scroll */}
        <ConcertHeroSection lang={lang} />

        {/* ACT II: 35mm Monochrome Noir Editorial Biography with scrubbed parallax */}
        <BiographySection lang={lang} />

        <SectionTransition
          leftWord="2014"
          rightWord="2026"
          caption={lang === 'es' ? 'Catorce obras — Portada y contraportada en 3D' : 'Fourteen works — 3D front and back sleeves'}
        />

        {/* ACT III: Full-viewport 14-album 3D flipping chronology with kinetic typography */}
        <DiscographyChronology
          lang={lang}
          activeAlbum={activeAlbum}
          onActiveAlbumChange={handleActiveAlbumChange}
          playingTrackId={player.isPlaying ? (player.track?.id ?? null) : null}
          audioStatus={player.status}
          onPlayAlbum={handlePlayAlbum}
          onPlayTrackFromAlbum={handlePlayTrackFromAlbum}
          onStopSound={handleStopSound}
        />

        <SectionTransition
          leftWord={lang === 'es' ? 'ESTADIOS' : 'STADIUMS'}
          rightWord="65.000+"
          caption={lang === 'es' ? 'De Son Gotleu al Foro Sol y el Metropolitano' : 'From Son Gotleu to Foro Sol and Metropolitano'}
        />

        {/* ACT IV: Monumental Achievements with scrubbed clip-path reveal on Photo 6 */}
        <AchievementsSection lang={lang} />

        <SectionTransition
          leftWord={lang === 'es' ? 'CÍRCULO' : 'CIRCLE'}
          rightWord="Flakk"
          caption={lang === 'es' ? 'Productores, voces internacionales e himnos' : 'Producers, international voices, and anthems'}
        />

        {/* ACT V: Monochrome Noir Collaborations Hairline Index + Playable Anthems */}
        <CollaboratorsSection
          lang={lang}
          playingTrackId={player.isPlaying ? (player.track?.id ?? null) : null}
          playProgress={player.progress}
          onPlayTrack={handlePlayEssentialTrack}
        />
      </main>

      {/* Emotional Closing Curtain with Photo 7 ("gracias x venir / os amo <3") */}
      <Footer lang={lang} />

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
