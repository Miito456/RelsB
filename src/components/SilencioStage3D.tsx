import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildRelsArtifacts, type RelsArtifactsBundle } from '../graphics/RelsArtifacts3D';

interface SilencioStage3DProps {
  activeAlbumCover: string;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Compute live 0..1 progress of a section through the viewport using exact DOM geometry.
// Completely immune to Lenis drift, sticky container heights, or ScrollTrigger refresh timing.
function getSectionProgress(el: HTMLElement | null): number {
  if (!el) return -1;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 900;
  return (vh - rect.top) / (rect.height + vh);
}

interface SmoothTransform {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  scale: number;
}

function createSmoothState(x = 0, y = 0, z = -2): SmoothTransform {
  return { x, y, z, rx: 0, ry: 0, rz: 0, scale: 0 };
}

function applySmooth(
  group: THREE.Group,
  current: SmoothTransform,
  target: SmoothTransform,
  damp: number
) {
  current.x = lerp(current.x, target.x, damp);
  current.y = lerp(current.y, target.y, damp);
  current.z = lerp(current.z, target.z, damp);
  current.rx = lerp(current.rx, target.rx, damp);
  current.ry = lerp(current.ry, target.ry, damp);
  current.rz = lerp(current.rz, target.rz, damp);
  current.scale = lerp(current.scale, target.scale, damp);

  group.position.set(current.x, current.y, current.z);
  group.rotation.set(current.rx, current.ry, current.rz);
  const s = Math.max(0.0001, current.scale);
  group.scale.set(s, s, s);
  group.visible = current.scale > 0.02;
}

export default function SilencioStage3D({ activeAlbumCover }: SilencioStage3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const artifactsRef = useRef<RelsArtifactsBundle | null>(null);
  const latestCoverRef = useRef<string>(activeAlbumCover);

  latestCoverRef.current = activeAlbumCover;

  useEffect(() => {
    if (artifactsRef.current && activeAlbumCover) {
      artifactsRef.current.vinyl.setLabelTexture(activeAlbumCover);
    }
  }, [activeAlbumCover]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

    renderer.setClearColor(0x000000, 0);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;

    const scene = new THREE.Scene();

    // Realistic studio softbox reflections (Silencio.es studio finish)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 6.4);

    // 3-Point Cinema Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 2.3);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd4e2ff, 1.05);
    fillLight.position.set(-6, 2, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffb570, 1.85);
    rimLight.position.set(0, -4, -4);
    scene.add(rimLight);

    // Build all 4 real-image Rels B 3D artifacts
    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const artifacts = buildRelsArtifacts(maxAniso);
    artifactsRef.current = artifacts;
    artifacts.vinyl.setLabelTexture(latestCoverRef.current);

    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    const { cassette, vinyl, chromeStar, platinumPlaque } = artifacts;
    stageRoot.add(
      cassette.group,
      vinyl.group,
      chromeStar.group,
      platinumPlaque.group
    );

    const stCassette = createSmoothState(2.2, 0.8, -1);
    const stVinyl = createSmoothState(2.6, -1, -1);
    const stStar = createSmoothState(-2.2, 0.8, -1);
    const stPlaque = createSmoothState(2.2, 0.6, -1);

    // Subtle pointer sway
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
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const damp = prefersReduced ? 1 : 0.12;

      const w = window.innerWidth;
      const vScale = w < 640 ? 0.52 : w < 1024 ? 0.72 : 0.86;
      const xSpan = w < 640 ? 0.95 : w < 1024 ? 1.85 : 2.65;

      // Live section DOM queries
      const bioEl = document.getElementById('biografia');
      const discogEl = document.getElementById('discografia');
      const hazanasEl = document.getElementById('hazanas');
      const collabsEl = document.getElementById('colaboraciones');

      // -----------------------------------------------------------------------
      // 1. BEATMAKER CASSETTE 3D (#biografia) — glides gracefully behind prose & portraits
      // -----------------------------------------------------------------------
      const pBio = getSectionProgress(bioEl);
      const bioVis =
        smoothstep(0.04, 0.16, pBio) * (1 - smoothstep(0.82, 0.94, pBio));
      const pBioClamped = clamp01(pBio);
      applySmooth(
        cassette.group,
        stCassette,
        {
          x: lerp(xSpan * 0.98, -xSpan * 0.92, pBioClamped),
          y: lerp(0.85, -0.75, pBioClamped) + Math.sin(pBioClamped * Math.PI) * 0.2,
          z: -0.95,
          rx: lerp(0.18, 0.34, pBioClamped),
          ry: lerp(-0.55, Math.PI * 2.15, pBioClamped),
          rz: lerp(-0.2, 0.22, pBioClamped),
          scale: bioVis * 0.88 * vScale,
        },
        damp
      );

      // -----------------------------------------------------------------------
      // 2. 12-INCH MICRO-GROOVED VINYL LP 3D (#discografia) — atmospheric depth behind sleeves
      // -----------------------------------------------------------------------
      const pDisc = getSectionProgress(discogEl);
      const discVis =
        smoothstep(0.02, 0.05, pDisc) * (1 - smoothstep(0.95, 0.98, pDisc));
      const pDiscClamped = clamp01(pDisc);
      applySmooth(
        vinyl.group,
        stVinyl,
        {
          x: Math.cos(pDiscClamped * Math.PI) * xSpan * 0.98,
          y: Math.sin(pDiscClamped * Math.PI * 2) * 0.65,
          z: -1.15,
          rx: 0.24 * Math.cos(pDiscClamped * Math.PI * 2),
          ry: lerp(-0.45, Math.PI * 3.4, pDiscClamped),
          rz: lerp(-0.16, 0.18, pDiscClamped),
          scale: discVis * 0.78 * vScale,
        },
        damp
      );

      // -----------------------------------------------------------------------
      // 3. CHROME "A NEW ★ STAR" MONOLITH 3D (#hazanas) — sweeps behind stage & ledger
      // -----------------------------------------------------------------------
      const pHaz = getSectionProgress(hazanasEl);
      const hazVis =
        smoothstep(0.04, 0.16, pHaz) * (1 - smoothstep(0.82, 0.94, pHaz));
      const pHazClamped = clamp01(pHaz);
      applySmooth(
        chromeStar.group,
        stStar,
        {
          x: lerp(-xSpan * 0.95, xSpan * 0.95, pHazClamped),
          y: lerp(0.75, -0.65, pHazClamped),
          z: -0.9,
          rx: lerp(-0.2, 0.3, pHazClamped),
          ry: lerp(-0.4, Math.PI * 2.4, pHazClamped),
          rz: lerp(0.2, -0.22, pHazClamped),
          scale: hazVis * 0.92 * vScale,
        },
        damp
      );

      // -----------------------------------------------------------------------
      // 4. PLATINUM RECORD PLAQUE 3D (#colaboraciones) — glides behind hairline credits
      // -----------------------------------------------------------------------
      const pCol = getSectionProgress(collabsEl);
      const colVis =
        smoothstep(0.04, 0.16, pCol) * (1 - smoothstep(0.76, 0.9, pCol));
      const pColClamped = clamp01(pCol);
      applySmooth(
        platinumPlaque.group,
        stPlaque,
        {
          x: lerp(xSpan * 0.95, -xSpan * 0.92, pColClamped),
          y: lerp(0.7, -0.55, pColClamped),
          z: -0.95,
          rx: lerp(0.12, -0.16, pColClamped),
          ry: lerp(-0.5, Math.PI * 1.9, pColClamped),
          rz: lerp(-0.1, 0.12, pColClamped),
          scale: colVis * 0.84 * vScale,
        },
        damp
      );

      // Continuous idle life (cursor sway + spinning reels / vinyl / platinum disc)
      if (!prefersReduced) {
        pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.055;
        pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.055;
        stageRoot.rotation.y = pointerCurrent.x * 0.1;
        stageRoot.rotation.x = pointerCurrent.y * 0.06;
        stageRoot.position.y = Math.sin(elapsed * 0.95) * 0.065;

        if (cassette.group.visible) {
          cassette.leftReel.rotation.z -= dt * 2.2;
          cassette.rightReel.rotation.z -= dt * 2.2;
        }
        if (vinyl.group.visible) {
          vinyl.discMesh.rotation.z -= dt * 0.95;
        }
        if (platinumPlaque.group.visible) {
          platinumPlaque.miniDisc.rotation.z -= dt * 1.2;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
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
      className="fixed inset-0 z-[2] pointer-events-none w-full h-full opacity-75"
    />
  );
}
