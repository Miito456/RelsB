import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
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
  const [deckMuted, setDeckMuted] = useState<boolean>(false);

  const deckOwnedPlaybackRef = useRef<boolean>(false);
  const wasInDiscogRef = useRef<boolean>(false);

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

  // Sync dynamic CSS era variables to each distinct section palette
  useEffect(() => {
    const root = document.documentElement;
    if (activeSection === 'discografia') {
      root.style.setProperty('--era-bg', '#0b101b');
      root.style.setProperty('--era-surface', '#131b2b');
      root.style.setProperty('--era-accent', activeAlbum.theme.accent);
      root.style.setProperty('--era-secondary', activeAlbum.theme.secondary);
      root.style.setProperty('--era-ink-on-accent', activeAlbum.theme.inkOnAccent);
    } else if (activeSection === 'hazanas') {
      root.style.setProperty('--era-bg', '#18110c');
      root.style.setProperty('--era-surface', '#241a13');
      root.style.setProperty('--era-accent', '#e5b869');
      root.style.setProperty('--era-secondary', '#c8a679');
      root.style.setProperty('--era-ink-on-accent', '#160f0a');
    } else if (activeSection === 'colaboraciones') {
      root.style.setProperty('--era-bg', '#0b171c');
      root.style.setProperty('--era-surface', '#12242b');
      root.style.setProperty('--era-accent', '#86cde0');
      root.style.setProperty('--era-secondary', '#a6cad6');
      root.style.setProperty('--era-ink-on-accent', '#081318');
    } else if (activeSection === 'biografia') {
      root.style.setProperty('--era-bg', '#f4eee4');
      root.style.setProperty('--era-surface', '#ebe3d5');
      root.style.setProperty('--era-accent', '#9e4b28');
      root.style.setProperty('--era-secondary', '#4a453e');
      root.style.setProperty('--era-ink-on-accent', '#f4f3f0');
    } else {
      root.style.setProperty('--era-bg', '#080706');
      root.style.setProperty('--era-surface', '#11100e');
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

  // Cassette Deck Auto-Play choreography:
  // - Entering #discografia: inserts cassette & starts playing current album preview automatically
  // - Scrolling through albums: seamlessly switches to each album's preview track
  // - Leaving #discografia: ejects cassette & stops deck-owned audio automatically
  useEffect(() => {
    const inDiscog = activeSection === 'discografia';

    if (inDiscog) {
      wasInDiscogRef.current = true;
      if (!deckMuted) {
        deckOwnedPlaybackRef.current = true;
        officialAudio.playAutoDeckTrack({
          id: activeAlbum.id,
          title: activeAlbum.previewTrack ?? activeAlbum.title,
          subtitle: `${activeAlbum.title} (${activeAlbum.year})`,
          coverImage: activeAlbum.coverImage,
          previewUrl: activeAlbum.previewUrl,
          mood: activeAlbum.mood,
        });
      }
    } else if (wasInDiscogRef.current) {
      wasInDiscogRef.current = false;
      if (deckOwnedPlaybackRef.current) {
        deckOwnedPlaybackRef.current = false;
        officialAudio.stop();
      }
    }
  }, [activeSection, activeAlbum, deckMuted]);

  // If browser autoplay policy initially blocked sound before first tap, unlock immediately on first gesture inside #discografia
  useEffect(() => {
    if (activeSection !== 'discografia' || player.status !== 'blocked' || deckMuted) return;

    const unlock = () => {
      deckOwnedPlaybackRef.current = true;
      officialAudio.playAutoDeckTrack({
        id: activeAlbum.id,
        title: activeAlbum.previewTrack ?? activeAlbum.title,
        subtitle: `${activeAlbum.title} (${activeAlbum.year})`,
        coverImage: activeAlbum.coverImage,
        previewUrl: activeAlbum.previewUrl,
        mood: activeAlbum.mood,
      });
    };

    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [activeSection, player.status, activeAlbum, deckMuted]);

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
        threshold: [0.02, 0.15, 0.4],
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
    setDeckMuted(false);
    deckOwnedPlaybackRef.current = true;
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
      setDeckMuted(false);
      deckOwnedPlaybackRef.current = true;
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
    deckOwnedPlaybackRef.current = false;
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
      if (activeSection === 'discografia') {
        setDeckMuted(true);
      }
      officialAudio.stop();
    } else {
      handlePlayAlbum(activeAlbum);
    }
  }, [player.isPlaying, activeSection, activeAlbum, handlePlayAlbum]);

  const handleStopSound = useCallback(() => {
    if (activeSection === 'discografia') {
      setDeckMuted(true);
    }
    officialAudio.stop();
  }, [activeSection]);

  const handleUnlockDeckAudio = useCallback(() => {
    setDeckMuted(false);
    deckOwnedPlaybackRef.current = true;
    officialAudio.playAutoDeckTrack({
      id: activeAlbum.id,
      title: activeAlbum.previewTrack ?? activeAlbum.title,
      subtitle: `${activeAlbum.title} (${activeAlbum.year})`,
      coverImage: activeAlbum.coverImage,
      previewUrl: activeAlbum.previewUrl,
      mood: activeAlbum.mood,
    });
  }, [activeAlbum]);

  const handleCycleAlbumColor = useCallback(() => {
    const idx = DOCK_CYCLE_ERA_IDS.indexOf(activeAlbum.id as (typeof DOCK_CYCLE_ERA_IDS)[number]);
    const nextId = DOCK_CYCLE_ERA_IDS[(idx + 1) % DOCK_CYCLE_ERA_IDS.length];
    setActiveAlbumId(nextId);
  }, [activeAlbum.id]);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'es' ? 'en' : 'es'));
  }, []);

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: 'var(--bg-obsidian)' }}>
      {/* z-[2]: 3D WebGL Artifacts strictly ABOVE section backgrounds (layer 0) and strictly BEHIND all text & images (z-10) */}
      <SilencioStage3D
        activeAlbumCover={activeAlbum.coverImage}
        isDeckPlaying={player.isPlaying}
      />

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

      {/* No z-index on <main> so sections participate in root stacking context */}
      <main id="main-content">
        {/* ACT I: Full-bleed HD concert opening dissolving smoothly on scroll */}
        <ConcertHeroSection lang={lang} />

        {/* ACT II: Warm Mallorcan Limestone Editorial Biography + Photo-Paired Quotes */}
        <BiographySection lang={lang} />

        {/* ACT III: Deep Midnight Studio 14-Album 3D Flipping Chronology + Auto-Playing Cassette Deck */}
        <DiscographyChronology
          lang={lang}
          activeAlbum={activeAlbum}
          onActiveAlbumChange={handleActiveAlbumChange}
          playingTrackId={player.isPlaying ? (player.track?.id ?? null) : null}
          audioStatus={player.status}
          deckMuted={deckMuted}
          onPlayAlbum={handlePlayAlbum}
          onPlayTrackFromAlbum={handlePlayTrackFromAlbum}
          onStopSound={handleStopSound}
          onUnlockDeckAudio={handleUnlockDeckAudio}
        />

        {/* ACT IV: Warm Espresso Bronze & Gold Monumental Achievements + Interactive Tour Map */}
        <AchievementsSection lang={lang} />

        {/* ACT V: Deep Balearic Sea-Teal Collaborations Hairline Index + Playable Anthems */}
        <CollaboratorsSection
          lang={lang}
          playingTrackId={player.isPlaying ? (player.track?.id ?? null) : null}
          playProgress={player.progress}
          onPlayTrack={handlePlayEssentialTrack}
        />
      </main>

      {/* Emotional Closing Curtain in Pure 35mm Pitch Black ("gracias x venir / os amo <3") */}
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
