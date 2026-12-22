import { useEffect, useState, useCallback } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ambientEngine, type SonicMood } from './utils/ambientAudio';
import type { Lang } from './data/artistData';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MarqueeBand } from './components/MarqueeBand';
import { BiographySection } from './components/BiographySection';
import { TimelineSection } from './components/TimelineSection';
import { DiscographySection } from './components/DiscographySection';
import { CollaboratorsSection } from './components/CollaboratorsSection';
import { TourSection } from './components/TourSection';
import { Footer } from './components/Footer';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['origenes', 'trayectoria', 'discografia', 'colaboraciones', 'directo'];

export default function App() {
  const [lang, setLang] = useState<Lang>('es');
  const [activeMood, setActiveMood] = useState<SonicMood>('bossa');
  const [isSoundPlaying, setIsSoundPlaying] = useState(false);
  const [activeSection, setActiveSection] = useState('origenes');

  // Initialize Lenis smooth scroll synced with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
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

  // Track active navigation chapter via IntersectionObserver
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
        rootMargin: '-25% 0px -50% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    SECTION_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Clean up audio on unmount
  useEffect(() => {
    return () => {
      ambientEngine.stop();
    };
  }, []);

  const handleToggleSound = useCallback(() => {
    if (isSoundPlaying) {
      ambientEngine.stop();
      setIsSoundPlaying(false);
    } else {
      ambientEngine.start(activeMood);
      setIsSoundPlaying(true);
    }
  }, [isSoundPlaying, activeMood]);

  const handlePlayMood = useCallback((mood: SonicMood) => {
    setActiveMood(mood);
    ambientEngine.start(mood);
    setIsSoundPlaying(true);
  }, []);

  const handleStopSound = useCallback(() => {
    ambientEngine.stop();
    setIsSoundPlaying(false);
  }, []);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'es' ? 'en' : 'es'));
  }, []);

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: 'var(--bg-obsidian)' }}>
      <div aria-hidden="true" className="film-grain" />

      <Navbar
        lang={lang}
        onToggleLang={handleToggleLang}
        isSoundPlaying={isSoundPlaying}
        onToggleSound={handleToggleSound}
        activeSection={activeSection}
      />

      <main>
        <HeroSection
          lang={lang}
          isSoundPlaying={isSoundPlaying}
          onToggleSound={handleToggleSound}
        />

        <MarqueeBand />

        <BiographySection
          lang={lang}
          activeMood={activeMood}
          isSoundPlaying={isSoundPlaying}
          onSelectMood={handlePlayMood}
        />

        <TimelineSection lang={lang} />

        <DiscographySection
          lang={lang}
          activeMood={activeMood}
          isSoundPlaying={isSoundPlaying}
          onPlayAlbumMood={handlePlayMood}
          onStopSound={handleStopSound}
        />

        <CollaboratorsSection lang={lang} />

        <TourSection lang={lang} />
      </main>

      <Footer lang={lang} />
    </div>
  );
}
