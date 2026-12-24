import { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { officialAudio, type PlayerSnapshot } from './utils/audioPlayer';
import {
  CHRONOLOGICAL_DISCOGRAPHY,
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
import { TourSection } from './components/TourSection';
import { ShopSection } from './components/ShopSection';
import { ForbesQuoteSection } from './components/ForbesQuoteSection';
import { Footer } from './components/Footer';
import { FloatingDock } from './components/FloatingDock';
import { SectionBubbleReveal } from './components/SectionBubbleReveal';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = [
  'inicio',
  'biografia',
  'discografia',
  'hazanas',
  'colaboraciones',
  'tour',
  'tienda',
  'forbes',
  'cierre',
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

  const [navIsLight, setNavIsLight] = useState<boolean>(false);

  const isLightSection = navIsLight;

  // Sync <html lang>
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Strict pure Black & White editorial theme tokens
  useEffect(() => {
    const root = document.documentElement;
    if (isLightSection) {
      root.style.setProperty('--era-bg', '#ffffff');
      root.style.setProperty('--era-surface', '#f3f3f3');
      root.style.setProperty('--era-accent', '#050505');
      root.style.setProperty('--era-secondary', '#3a3a3a');
      root.style.setProperty('--era-ink-on-accent', '#ffffff');
    } else {
      root.style.setProperty('--era-bg', '#050505');
      root.style.setProperty('--era-surface', '#111111');
      root.style.setProperty('--era-accent', '#ffffff');
      root.style.setProperty('--era-secondary', '#b8b8b8');
      root.style.setProperty('--era-ink-on-accent', '#050505');
    }
  }, [isLightSection]);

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

  // Unlock autoplay immediately on first gesture inside #discografia if blocked by browser policy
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

  // Deterministic rAF-throttled scroll tracker for exact header theme & active section sync
  // (immune to ultra-tall pinned tracks like #discografia where IntersectionObserver ratio stays ~0.03)
  useEffect(() => {
    let rafId: number | null = null;

    const updateHeaderState = () => {
      rafId = null;

      // 1. Find active section spanning viewport probe line y = 64
      let nextSection = SECTION_IDS[0];
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 64 && rect.bottom > 64) {
          nextSection = id;
          break;
        }
      }
      setActiveSection((prev) => (prev !== nextSection ? nextSection : prev));

      // 2. Find innermost element with data-nav-theme spanning header centerline y = 36
      const themedEls = Array.from(
        document.querySelectorAll<HTMLElement>('[data-nav-theme="light"], [data-nav-theme="dark"]')
      );
      let resolvedTheme: 'light' | 'dark' = 'dark';
      for (const el of themedEls) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 36 && rect.bottom > 36) {
          resolvedTheme = el.dataset.navTheme === 'light' ? 'light' : 'dark';
        }
      }
      const nextIsLight = resolvedTheme === 'light';
      setNavIsLight((prev) => (prev !== nextIsLight ? nextIsLight : prev));
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateHeaderState);
      }
    };

    updateHeaderState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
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

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'es' ? 'en' : 'es'));
  }, []);

  return (
    <MotionConfig reducedMotion="never">
    <div
      className="relative min-h-screen"
      style={{ backgroundColor: 'var(--bg-obsidian)' }}
    >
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
        isLightSection={isLightSection}
      />

      <main id="main-content" className="relative z-10">
        {/* ACT I (DARK #050505): Full-bleed HD concert opening */}
        <ConcertHeroSection lang={lang} />

        {/* ACT I -> II CUT: Dark (#050505) -> Light (#ffffff) Organic Bubble Reveal */}
        <SectionBubbleReveal
          fromTheme="dark"
          theme="light"
          originX="50%"
          originY="2%"
          gooey
          parallaxScale={0.96}
        >
          <BiographySection lang={lang} />
        </SectionBubbleReveal>

        {/* ACT II -> III CUT: Light (#ffffff) -> Dark (#050505) Organic Bubble Reveal */}
        <SectionBubbleReveal
          fromTheme="light"
          theme="dark"
          originX="36%"
          originY="1%"
          gooey
          parallaxScale={0.96}
        >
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
        </SectionBubbleReveal>

        {/* ACT III -> IV -> V: Seamless dark cinema flow (Discografía -> Hazañas -> Colaboraciones) */}
        <AchievementsSection lang={lang} />

        <CollaboratorsSection
          lang={lang}
          playingTrackId={player.isPlaying ? (player.track?.id ?? null) : null}
          playProgress={player.progress}
          onPlayTrack={handlePlayEssentialTrack}
        />

        {/* ACT V -> VI CUT: Dark (#050505) -> Light (#ffffff) Official Tour Schedule */}
        <SectionBubbleReveal
          fromTheme="dark"
          theme="light"
          originX="60%"
          originY="2%"
          gooey
          parallaxScale={0.96}
        >
          <TourSection lang={lang} />
        </SectionBubbleReveal>

        {/* ACT VI -> VII CUT: Light (#ffffff) -> Dark (#050505) Official Flakk Team Store */}
        <SectionBubbleReveal
          fromTheme="light"
          theme="dark"
          originX="40%"
          originY="2%"
          gooey
          parallaxScale={0.96}
        >
          <ShopSection lang={lang} />
        </SectionBubbleReveal>

        {/* ACT VII -> VIII CUT: Dark (#050505) -> Light (#ffffff) Forbes Editorial Closing Quote */}
        <SectionBubbleReveal
          fromTheme="dark"
          theme="light"
          originX="50%"
          originY="2%"
          gooey
          parallaxScale={0.96}
        >
          <ForbesQuoteSection lang={lang} />
        </SectionBubbleReveal>
      </main>

      {/* ACT VII (DARK #050505): Emotional Closing Curtain ("gracias x venir / os amo <3") */}
      <SectionBubbleReveal
        fromTheme="light"
        theme="dark"
        originX="50%"
        originY="2%"
        gooey
        parallaxScale={0.98}
      >
        <Footer lang={lang} />
      </SectionBubbleReveal>

      <FloatingDock
        lang={lang}
        visible={player.isPlaying}
        activeAlbum={activeAlbum}
        player={player}
        onTogglePlay={handleToggleGlobalSound}
      />
    </div>
    </MotionConfig>
  );
}
