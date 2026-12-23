import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildRelsArtifacts, type RelsArtifactsBundle } from '../graphics/RelsArtifacts3D';

interface SilencioStage3DProps {
  activeAlbumCover: string;
  isDeckPlaying: boolean;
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

export default function SilencioStage3D({
  activeAlbumCover,
  isDeckPlaying,
}: SilencioStage3DProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const artifactsRef = useRef<RelsArtifactsBundle | null>(null);
  const latestCoverRef = useRef<string>(activeAlbumCover);
  const isPlayingRef = useRef<boolean>(isDeckPlaying);

  latestCoverRef.current = activeAlbumCover;
  isPlayingRef.current = isDeckPlaying;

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

    // Realistic studio softbox reflections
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

    // Pure Monochrome 3-Point Cinema Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.62));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe6e6e6, 1.1);
    fillLight.position.set(-6, 2, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.6);
    rimLight.position.set(0, -4, -4);
    scene.add(rimLight);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const artifacts = buildRelsArtifacts(maxAniso);
    artifactsRef.current = artifacts;
    artifacts.vinyl.setLabelTexture(latestCoverRef.current);

    const stageRoot = new THREE.Group();
    scene.add(stageRoot);

    const { cassette, cassetteDeck, vinyl, chromeStar, platinumPlaque } = artifacts;
    stageRoot.add(
      cassette.group,
      cassetteDeck.group,
      vinyl.group,
      chromeStar.group,
      platinumPlaque.group
    );

    const stCassette = createSmoothState(2.2, 0.8, -1);
    const stDeck = createSmoothState(2.2, -2.5, -1.6);
    const stVinyl = createSmoothState(2.6, -1, -1.6);
    const stStar = createSmoothState(-2.2, 0.8, -1);
    const stPlaque = createSmoothState(2.2, 0.6, -1);

    let currentDoorAngle = 0;
    const slotLocalVec = new THREE.Vector3();
    const slotStageVec = new THREE.Vector3();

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
      const damp = prefersReduced ? 1 : 0.13;

      const w = window.innerWidth;
      const vh = window.innerHeight || 900;
      const vScale = w < 640 ? 0.5 : w < 1024 ? 0.68 : 0.84;
      const xSpan = w < 640 ? 0.92 : w < 1024 ? 1.8 : 2.58;

      const bioEl = document.getElementById('biografia');
      const discogEl = document.getElementById('discografia');
      const hazanasEl = document.getElementById('hazanas');
      const collabsEl = document.getElementById('colaboraciones');

      // -----------------------------------------------------------------------
      // 1. BEATMAKER CASSETTE + HI-FI CASSETTE DECK ("VIDEOCASETERA")
      //    - Glides freely across #biografia
      //    - Entering #discografia: deck rises, door opens, cassette slides in, door closes
      //    - Playing across #discografia: reels spin, LED glows, VU needles pulse
      //    - Exiting #discografia: LED dims, door pops open, cassette physically ejects!
      // -----------------------------------------------------------------------
      const pBio = getSectionProgress(bioEl);
      const pDisc = getSectionProgress(discogEl);
      const discRect = discogEl?.getBoundingClientRect() ?? null;

      // Pixel-exact entry & exit transitions around #discografia (100svh entry, 110svh exit)
      const enterPhase = discRect ? clamp01((vh * 1.05 - discRect.top) / (vh * 1.02)) : 0;
      const exitPhase = discRect ? clamp01((vh * 1.15 - discRect.bottom) / (vh * 1.08)) : 0;

      // Deck presence rises at bottom of Biography -> stays steady in Discografía -> recedes after eject
      const deckRise = smoothstep(0.02, 0.36, enterPhase);
      const deckExitFade = 1 - smoothstep(0.68, 0.98, exitPhase);
      const deckVis = deckRise * deckExitFade;

      // Gentle breathing drift of the docked deck behind Discografía so it stays subtle & framed
      const pDiscClamped = clamp01(pDisc);
      const deckBaseX = lerp(xSpan * 0.72, -xSpan * 0.58, Math.sin(pDiscClamped * Math.PI) * 0.65);
      const deckTarget: SmoothTransform = {
        x: deckBaseX,
        y: lerp(-1.85, -0.42, deckRise) - smoothstep(0.68, 1.0, exitPhase) * 1.45,
        z: -1.45,
        rx: 0.14 + Math.sin(pDiscClamped * Math.PI * 3) * 0.04,
        ry: lerp(-0.36, 0.28, pDiscClamped),
        rz: -0.04 * Math.cos(pDiscClamped * Math.PI * 2),
        scale: deckVis * 0.72 * vScale,
      };
      applySmooth(cassetteDeck.group, stDeck, deckTarget, damp);
      cassetteDeck.group.updateMatrix();

      // Door opens during insert (enterPhase 0.14..0.82) AND pops open during eject (exitPhase 0.06..0.92)
      const insertDoorOpen =
        smoothstep(0.12, 0.34, enterPhase) * (1 - smoothstep(0.72, 0.92, enterPhase));
      const ejectDoorOpen =
        smoothstep(0.04, 0.24, exitPhase) * (1 - smoothstep(0.84, 1.0, exitPhase));
      const targetDoorAngle = Math.max(insertDoorOpen, ejectDoorOpen) * 0.68;
      currentDoorAngle = lerp(currentDoorAngle, targetDoorAngle, damp);
      cassetteDeck.doorPivot.rotation.x = currentDoorAngle;

      // Determine whether cassette is in Biography free-flight or docked/inserting/ejecting with Deck
      const isDockingMode = enterPhase > 0.04 && exitPhase < 0.99;
      const isDockedAndClosed = enterPhase >= 0.85 && exitPhase <= 0.08;

      if (!isDockingMode) {
        // Free-flight Beatmaker Cassette gliding behind #biografia prose & portraits
        const bioVis = smoothstep(0.04, 0.15, pBio) * (1 - smoothstep(0.95, 1.0, pBio));
        const pBioClamped = clamp01(pBio);
        applySmooth(
          cassette.group,
          stCassette,
          {
            x: lerp(xSpan * 0.96, xSpan * 0.68, pBioClamped),
            y: lerp(0.82, -0.35, pBioClamped) + Math.sin(pBioClamped * Math.PI) * 0.24,
            z: -0.95,
            rx: lerp(0.16, 0.22, pBioClamped),
            ry: lerp(-0.55, Math.PI * 2 - 0.36, pBioClamped),
            rz: lerp(-0.18, 0.06, pBioClamped),
            scale: bioVis * 0.84 * vScale,
          },
          damp
        );
      } else {
        // Compute exact slot coordinates inside the deck's bay, plus insert/eject physical travel!
        // Insert travel: slide from front (+1.45) & slightly up (+0.42) straight into slot (0, 0)
        const slideInT = smoothstep(0.28, 0.78, enterPhase);
        // Eject travel: pop straight outward (+1.55) and lift upward (+0.68) out of the open door!
        const ejectOutT = smoothstep(0.2, 0.72, exitPhase);

        const localOffsetZ = (1 - slideInT) * 1.48 + ejectOutT * 1.65;
        const localOffsetY = (1 - slideInT) * 0.42 + ejectOutT * 0.68;

        slotLocalVec.set(
          cassetteDeck.slotAnchor.position.x,
          cassetteDeck.slotAnchor.position.y + localOffsetY,
          cassetteDeck.slotAnchor.position.z + localOffsetZ
        );
        slotStageVec.copy(slotLocalVec).applyMatrix4(cassetteDeck.group.matrix);

        // Keep cassette visible smoothly through Biography->Deck handoff and fade out cleanly after eject
        const ejectCassetteFade = 1 - smoothstep(0.74, 0.98, exitPhase);
        const dockScale = Math.max(stDeck.scale, 0.72 * vScale * deckRise) * 0.94 * ejectCassetteFade;

        // Subtle mechanical tilt as it slides in or pops out
        const insertTiltX = (1 - slideInT) * 0.32;
        const ejectTiltX = ejectOutT * 0.44;
        const ejectSpinZ = ejectOutT * 0.22;

        applySmooth(
          cassette.group,
          stCassette,
          {
            x: slotStageVec.x,
            y: slotStageVec.y,
            z: slotStageVec.z,
            rx: stDeck.rx + insertTiltX + ejectTiltX,
            ry: stDeck.ry,
            rz: stDeck.rz + ejectSpinZ,
            scale: dockScale,
          },
          prefersReduced ? 1 : 0.22
        );
      }

      // PLAY LED & Analog VU Meter needles respond to docked playback state!
      const deckActiveAudio = isDockedAndClosed && isPlayingRef.current;
      const targetLedIntensity = isDockedAndClosed ? (deckActiveAudio ? 2.4 : 0.75) : 0.0;
      cassetteDeck.playLedMat.emissiveIntensity = lerp(
        cassetteDeck.playLedMat.emissiveIntensity,
        targetLedIntensity,
        0.14
      );
      cassetteDeck.playLedMat.emissive.setHex(deckActiveAudio ? 0xffffff : 0x8a8a8a);

      if (!prefersReduced && deckActiveAudio) {
        const pulseL =
          -0.05 +
          Math.sin(elapsed * 9.5) * 0.22 +
          Math.sin(elapsed * 16.3) * 0.14;
        const pulseR =
          -0.02 +
          Math.cos(elapsed * 8.4) * 0.24 +
          Math.sin(elapsed * 14.1) * 0.12;
        cassetteDeck.vuNeedleL.rotation.z = lerp(cassetteDeck.vuNeedleL.rotation.z, pulseL, 0.28);
        cassetteDeck.vuNeedleR.rotation.z = lerp(cassetteDeck.vuNeedleR.rotation.z, pulseR, 0.28);
      } else {
        cassetteDeck.vuNeedleL.rotation.z = lerp(cassetteDeck.vuNeedleL.rotation.z, 0.5, 0.12);
        cassetteDeck.vuNeedleR.rotation.z = lerp(cassetteDeck.vuNeedleR.rotation.z, 0.5, 0.12);
      }

      // Keep 3D Vinyl quietly hidden during Discografía so the docked Cassette Deck owns the stage cleanly
      applySmooth(
        vinyl.group,
        stVinyl,
        { x: xSpan * 1.4, y: -1.4, z: -2.2, rx: 0, ry: 0, rz: 0, scale: 0 },
        damp
      );

      // -----------------------------------------------------------------------
      // 3. CHROME "A NEW ★ STAR" MONOLITH 3D (#hazanas)
      // -----------------------------------------------------------------------
      const pHaz = getSectionProgress(hazanasEl);
      const hazVis =
        smoothstep(0.05, 0.16, pHaz) * (1 - smoothstep(0.84, 0.95, pHaz));
      const pHazClamped = clamp01(pHaz);
      applySmooth(
        chromeStar.group,
        stStar,
        {
          x: lerp(-xSpan * 0.92, xSpan * 0.92, pHazClamped),
          y: lerp(0.75, -0.65, pHazClamped),
          z: -1.0,
          rx: lerp(-0.2, 0.28, pHazClamped),
          ry: lerp(-0.4, Math.PI * 2.4, pHazClamped),
          rz: lerp(0.18, -0.2, pHazClamped),
          scale: hazVis * 0.88 * vScale,
        },
        damp
      );

      // -----------------------------------------------------------------------
      // 4. PLATINUM RECORD PLAQUE 3D (#colaboraciones)
      // -----------------------------------------------------------------------
      const pCol = getSectionProgress(collabsEl);
      const colVis =
        smoothstep(0.05, 0.16, pCol) * (1 - smoothstep(0.76, 0.9, pCol));
      const pColClamped = clamp01(pCol);
      applySmooth(
        platinumPlaque.group,
        stPlaque,
        {
          x: lerp(xSpan * 0.92, -xSpan * 0.9, pColClamped),
          y: lerp(0.68, -0.52, pColClamped),
          z: -1.05,
          rx: lerp(0.12, -0.16, pColClamped),
          ry: lerp(-0.5, Math.PI * 1.9, pColClamped),
          rz: lerp(-0.1, 0.12, pColClamped),
          scale: colVis * 0.82 * vScale,
        },
        damp
      );

      // Continuous idle life (subtle cursor sway + spinning tape reels / platinum disc)
      if (!prefersReduced) {
        pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * 0.055;
        pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * 0.055;
        stageRoot.rotation.y = pointerCurrent.x * 0.08;
        stageRoot.rotation.x = pointerCurrent.y * 0.05;
        stageRoot.position.y = Math.sin(elapsed * 0.9) * 0.055;

        if (cassette.group.visible) {
          const reelSpeed = deckActiveAudio ? 3.8 : 1.9;
          cassette.leftReel.rotation.z -= dt * reelSpeed;
          cassette.rightReel.rotation.z -= dt * reelSpeed;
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
