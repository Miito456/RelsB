import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildRelsArtifacts, type RelsArtifactsBundle } from '../graphics/RelsArtifacts3D';

gsap.registerPlugin(ScrollTrigger);

interface SilencioStage3DProps {
  activeAlbumCover: string;
}

export default function SilencioStage3D({ activeAlbumCover }: SilencioStage3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const artifactsRef = useRef<RelsArtifactsBundle | null>(null);

  // Update the 3D vinyl record center photo live whenever the active album changes
  useEffect(() => {
    if (artifactsRef.current && activeAlbumCover) {
      artifactsRef.current.vinyl.setLabelTexture(activeAlbumCover);
    }
  }, [activeAlbumCover]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const getViewportScale = () => {
      const w = window.innerWidth;
      if (w < 640) return 0.56;
      if (w < 1024) return 0.78;
      return 1;
    };

    const getHorizontalSpan = () => {
      const w = window.innerWidth;
      if (w < 640) return 1.15;
      if (w < 1024) return 2.1;
      return 3.1;
    };

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();

    // Realistic studio softbox reflections (Silencio.es studio material feel without external HDR wait)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 8.2);

    // 3-Point Cinema Studio Lighting (Key, Fill, Warm Stage Rim)
    const ambient = new THREE.AmbientLight(0xffffff, 0.42);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.9);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcfdaf0, 0.85);
    fillLight.position.set(-6, 2, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffb470, 1.45);
    rimLight.position.set(0, -4, -5);
    scene.add(rimLight);

    // Build all 4 Rels B real-image 3D artifacts
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const artifacts = buildRelsArtifacts(maxAniso);
    artifactsRef.current = artifacts;
    artifacts.vinyl.setLabelTexture(activeAlbumCover);

    // Master stage container allowing smooth mouse parallax sway
    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    const { cassette, vinyl, chromeStar, platinumPlaque } = artifacts;

    // Start all artifacts cleanly parked off-stage while Act I Fire Concert Hero owns the screen
    const initParked = (g: THREE.Group, x: number, y: number, z: number) => {
      g.position.set(x, y, z);
      g.scale.setScalar(0.0001);
      g.visible = false;
      stageRoot.add(g);
    };

    const span = getHorizontalSpan();
    const baseScale = getViewportScale();

    initParked(cassette.group, span * 1.15, 1.2, -2);
    initParked(vinyl.group, span * 1.25, -1.6, -2.5);
    initParked(chromeStar.group, -span * 1.2, 0.8, -2);
    initParked(platinumPlaque.group, span * 1.2, -0.6, -2);

    // GSAP ScrollTrigger Choreography — inspired directly by Silencio/src/animation/ScrollAnimator.js
    const triggers: ScrollTrigger[] = [];

    const registerSectionTimeline = (
      selector: string,
      group: THREE.Group,
      buildTimeline: (tl: gsap.core.Timeline, s: number, xSpan: number) => void
    ) => {
      const el = document.querySelector(selector);
      if (!el) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          end: 'bottom 12%',
          scrub: 1.15,
          onEnter: () => {
            group.visible = true;
          },
          onEnterBack: () => {
            group.visible = true;
          },
          onLeave: () => {
            group.visible = false;
          },
          onLeaveBack: () => {
            group.visible = false;
          },
        },
      });

      buildTimeline(tl, baseScale, span);
      if (tl.scrollTrigger) {
        triggers.push(tl.scrollTrigger);
      }
    };

    // ACT II (#biografia): Studio Beatmaker Cassette descends, tumbles 360°+, and glides across open margins
    registerSectionTimeline('#biografia', cassette.group, (tl, s, xSpan) => {
      tl.fromTo(
        cassette.group.scale,
        { x: 0.001, y: 0.001, z: 0.001 },
        { x: 0.92 * s, y: 0.92 * s, z: 0.92 * s, duration: 0.16, ease: 'power2.out' },
        0
      )
        .fromTo(
          cassette.group.position,
          { x: xSpan * 1.08, y: 1.35, z: -1.4 },
          { x: xSpan * 0.86, y: 0.25, z: 0.4, duration: 0.34, ease: 'none' },
          0
        )
        .to(
          cassette.group.position,
          { x: -xSpan * 0.88, y: -0.35, z: 0.2, duration: 0.42, ease: 'none' },
          0.34
        )
        .to(
          cassette.group.position,
          { x: -xSpan * 1.15, y: -1.4, z: -1.8, duration: 0.24, ease: 'none' },
          0.76
        )
        .fromTo(
          cassette.group.rotation,
          { x: 0.2, y: -0.6, z: -0.18 },
          { x: 0.42, y: Math.PI * 2.15, z: 0.22, duration: 1, ease: 'none' },
          0
        )
        .to(
          cassette.group.scale,
          { x: 0.001, y: 0.001, z: 0.001, duration: 0.14, ease: 'power2.in' },
          0.86
        );
    });

    // ACT III (#discografia): 12-inch 3D Micro-Grooved Vinyl LP floats in subtle peripheral Z-depth
    // with its center photo updating live to each of the 14 Rels B albums!
    registerSectionTimeline('#discografia', vinyl.group, (tl, s, xSpan) => {
      tl.fromTo(
        vinyl.group.scale,
        { x: 0.001, y: 0.001, z: 0.001 },
        { x: 0.74 * s, y: 0.74 * s, z: 0.74 * s, duration: 0.05, ease: 'power2.out' },
        0
      )
        .fromTo(
          vinyl.group.position,
          { x: xSpan * 1.06, y: -1.5, z: -1.9 },
          { x: xSpan * 0.96, y: 0.85, z: -1.5, duration: 0.45, ease: 'none' },
          0
        )
        .to(
          vinyl.group.position,
          { x: -xSpan * 0.98, y: -0.9, z: -1.6, duration: 0.48, ease: 'none' },
          0.45
        )
        .fromTo(
          vinyl.group.rotation,
          { x: 0.32, y: -0.45, z: -0.15 },
          { x: -0.25, y: Math.PI * 3.8, z: 0.24, duration: 1, ease: 'none' },
          0
        )
        .to(
          vinyl.group.scale,
          { x: 0.001, y: 0.001, z: 0.001, duration: 0.06, ease: 'power2.in' },
          0.94
        );
    });

    // ACT IV (#hazanas): Chrome "A NEW ★ STAR" Monolith sweeps left -> right with metallic sheen
    registerSectionTimeline('#hazanas', chromeStar.group, (tl, s, xSpan) => {
      tl.fromTo(
        chromeStar.group.scale,
        { x: 0.001, y: 0.001, z: 0.001 },
        { x: 0.96 * s, y: 0.96 * s, z: 0.96 * s, duration: 0.16, ease: 'power2.out' },
        0
      )
        .fromTo(
          chromeStar.group.position,
          { x: -xSpan * 1.02, y: 1.0, z: -1.2 },
          { x: xSpan * 0.94, y: -0.1, z: 0.55, duration: 0.55, ease: 'none' },
          0
        )
        .to(
          chromeStar.group.position,
          { x: xSpan * 1.15, y: -1.35, z: -1.6, duration: 0.45, ease: 'none' },
          0.55
        )
        .fromTo(
          chromeStar.group.rotation,
          { x: -0.25, y: -0.4, z: 0.2 },
          { x: 0.35, y: Math.PI * 2.5, z: -0.28, duration: 1, ease: 'none' },
          0
        )
        .to(
          chromeStar.group.scale,
          { x: 0.001, y: 0.001, z: 0.001, duration: 0.15, ease: 'power2.in' },
          0.85
        );
    });

    // ACT V (#colaboraciones): Platinum Record Plaque glides cleanly & exits BEFORE "gracias x venir"
    registerSectionTimeline('#colaboraciones', platinumPlaque.group, (tl, s, xSpan) => {
      tl.fromTo(
        platinumPlaque.group.scale,
        { x: 0.001, y: 0.001, z: 0.001 },
        { x: 0.86 * s, y: 0.86 * s, z: 0.86 * s, duration: 0.16, ease: 'power2.out' },
        0
      )
        .fromTo(
          platinumPlaque.group.position,
          { x: xSpan * 1.05, y: 0.9, z: -1.3 },
          { x: xSpan * 0.88, y: -0.15, z: 0.45, duration: 0.45, ease: 'none' },
          0
        )
        .to(
          platinumPlaque.group.position,
          { x: -xSpan * 0.92, y: -0.4, z: 0.15, duration: 0.37, ease: 'none' },
          0.45
        )
        .to(
          platinumPlaque.group.position,
          { x: -xSpan * 1.2, y: -1.5, z: -2.0, duration: 0.18, ease: 'none' },
          0.82
        )
        .fromTo(
          platinumPlaque.group.rotation,
          { x: 0.12, y: -0.5, z: -0.1 },
          { x: -0.18, y: Math.PI * 1.85, z: 0.12, duration: 1, ease: 'none' },
          0
        )
        .to(
          platinumPlaque.group.scale,
          { x: 0.001, y: 0.001, z: 0.001, duration: 0.14, ease: 'power2.in' },
          0.86
        );
    });

    // Subtle pointer-follow parallax sway
    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', handleResize);

    // 60fps Continuous Micro-Life Animation Loop (spinning reels, vinyl, floating breath)
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;

      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.05;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.05;

      stageRoot.rotation.y = pointerCurrent.x * 0.09;
      stageRoot.rotation.x = pointerCurrent.y * 0.06;
      stageRoot.position.y = Math.sin(elapsed * 0.9) * 0.06;

      if (cassette.group.visible) {
        cassette.leftReel.rotation.z -= dt * 1.8;
        cassette.rightReel.rotation.z -= dt * 1.8;
      }

      if (vinyl.group.visible) {
        vinyl.discMesh.rotation.z -= dt * 0.85;
      }

      if (platinumPlaque.group.visible) {
        platinumPlaque.miniDisc.rotation.z -= dt * 1.1;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      triggers.forEach((t) => t.kill());
      artifacts.dispose();
      artifactsRef.current = null;
      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none w-full h-full opacity-90 sm:opacity-100"
    />
  );
}
