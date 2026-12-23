import * as THREE from 'three';

export interface RelsArtifactsBundle {
  cassette: {
    group: THREE.Group;
    leftReel: THREE.Object3D;
    rightReel: THREE.Object3D;
  };
  cassetteDeck: {
    group: THREE.Group;
    doorPivot: THREE.Group;
    slotAnchor: THREE.Object3D;
    playLedMat: THREE.MeshStandardMaterial;
    vuNeedleL: THREE.Object3D;
    vuNeedleR: THREE.Object3D;
  };
  vinyl: {
    group: THREE.Group;
    discMesh: THREE.Group;
    setLabelTexture: (url: string) => void;
  };
  chromeStar: {
    group: THREE.Group;
  };
  platinumPlaque: {
    group: THREE.Group;
    miniDisc: THREE.Object3D;
  };
  dispose: () => void;
}

function createVinylGroovesTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let r = 82; r < 246; r += 2) {
      const shade = r % 4 === 0 ? 155 : 102;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgb(${shade},${shade},${shade})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Subtle radial light anisotropy bands for real vinyl specular shimmer
    const grad = ctx.createConicGradient(0, cx, cy);
    grad.addColorStop(0, 'rgba(255,255,255,0.12)');
    grad.addColorStop(0.18, 'rgba(0,0,0,0.06)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.12)');
    grad.addColorStop(0.68, 'rgba(0,0,0,0.06)');
    grad.addColorStop(1, 'rgba(255,255,255,0.12)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 246, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createStarShape(outerRadius: number, innerRadius: number, points = 5): THREE.Shape {
  const shape = new THREE.Shape();
  const step = Math.PI / points;
  for (let i = 0; i < points * 2; i += 1) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = i * step - Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function buildRelsArtifacts(maxAnisotropy: number): RelsArtifactsBundle {
  const loader = new THREE.TextureLoader();
  const textureCache = new Map<string, THREE.Texture>();
  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposableGeos.push(g);
    return g;
  };

  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposableMats.push(m);
    return m;
  };

  const loadPhotoTexture = (url: string): THREE.Texture => {
    const cached = textureCache.get(url);
    if (cached) return cached;
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    textureCache.set(url, tex);
    return tex;
  };

  // Shared luxury physical materials
  const brushedChromeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xeae8e3,
      metalness: 0.94,
      roughness: 0.14,
    })
  );

  const darkShellMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x161616,
      metalness: 0.18,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
    })
  );

  const warmGoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9b372,
      metalness: 0.92,
      roughness: 0.2,
    })
  );

  // =========================================================================
  // 1. BEATMAKER STUDIO CASSETTE 3D (Act II — Biografía / Rels Beats)
  //    Features real photos of Rels B (rels-flakk-candid.jpg & change-or-die.jpg)
  // =========================================================================
  const cassetteGroup = new THREE.Group();
  const bodyGeo = trackGeo(new THREE.BoxGeometry(2.2, 1.38, 0.26));
  const bodyMesh = new THREE.Mesh(bodyGeo, darkShellMat);
  cassetteGroup.add(bodyMesh);

  // Tapered bottom tape bridge
  const bridgeGeo = trackGeo(new THREE.BoxGeometry(1.48, 0.28, 0.3));
  const bridgeMesh = new THREE.Mesh(bridgeGeo, darkShellMat);
  bridgeMesh.position.set(0, -0.58, 0);
  cassetteGroup.add(bridgeMesh);

  // Metallic accent frame
  const rimGeo = trackGeo(new THREE.BoxGeometry(2.24, 1.42, 0.2));
  const rimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c2a28,
      metalness: 0.82,
      roughness: 0.28,
    })
  );
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  cassetteGroup.add(rimMesh);

  // Side A real Rels B photo label
  const labelFrontMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: loadPhotoTexture('/images/user/rels-flakk-candid.jpg'),
      roughness: 0.38,
      metalness: 0.08,
    })
  );
  const labelGeo = trackGeo(new THREE.PlaneGeometry(1.9, 0.84));
  const labelFront = new THREE.Mesh(labelGeo, labelFrontMat);
  labelFront.position.set(0, 0.14, 0.135);
  cassetteGroup.add(labelFront);

  // Side B real Change or Die cover label
  const labelBackMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: loadPhotoTexture('/images/albums/change-or-die.jpg'),
      roughness: 0.38,
      metalness: 0.08,
    })
  );
  const labelBack = new THREE.Mesh(labelGeo, labelBackMat);
  labelBack.position.set(0, 0.14, -0.135);
  labelBack.rotation.y = Math.PI;
  cassetteGroup.add(labelBack);

  // Dark window bar across center with dual spinning chrome tape reels
  const windowGeo = trackGeo(new THREE.BoxGeometry(1.16, 0.34, 0.29));
  const windowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0b0b0b,
      metalness: 0.35,
      roughness: 0.14,
      transparent: true,
      opacity: 0.82,
    })
  );
  const windowMesh = new THREE.Mesh(windowGeo, windowMat);
  windowMesh.position.set(0, 0.08, 0);
  cassetteGroup.add(windowMesh);

  const createTapeReel = (xOffset: number) => {
    const reel = new THREE.Group();
    const outerGeo = trackGeo(new THREE.CylinderGeometry(0.15, 0.15, 0.32, 24));
    const outerMesh = new THREE.Mesh(outerGeo, brushedChromeMat);
    outerMesh.rotation.x = Math.PI / 2;
    reel.add(outerMesh);

    const toothGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.04, 0.34));
    const tooth1 = new THREE.Mesh(toothGeo, darkShellMat);
    const tooth2 = new THREE.Mesh(toothGeo, darkShellMat);
    tooth2.rotation.z = Math.PI / 3;
    const tooth3 = new THREE.Mesh(toothGeo, darkShellMat);
    tooth3.rotation.z = (2 * Math.PI) / 3;
    reel.add(tooth1, tooth2, tooth3);

    reel.position.set(xOffset, 0.08, 0);
    return reel;
  };

  const leftReel = createTapeReel(-0.42);
  const rightReel = createTapeReel(0.42);
  cassetteGroup.add(leftReel, rightReel);

  // 4 chrome corner screws
  const screwGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 12));
  const screwPositions: [number, number][] = [
    [-0.98, 0.56],
    [0.98, 0.56],
    [-0.98, -0.56],
    [0.98, -0.56],
  ];
  screwPositions.forEach(([sx, sy]) => {
    const screw = new THREE.Mesh(screwGeo, brushedChromeMat);
    screw.rotation.x = Math.PI / 2;
    screw.position.set(sx, sy, 0);
    cassetteGroup.add(screw);
  });

  // =========================================================================
  // 1B. HI-FI ANALOG CASSETTE DECK ("VIDEOCASETERA") 3D
  //     Receives the Beatmaker Cassette entering Discografía, plays & ejects
  // =========================================================================
  const deckGroup = new THREE.Group();

  const deckChassisMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1a1d24,
      metalness: 0.72,
      roughness: 0.28,
      clearcoat: 0.35,
      clearcoatRoughness: 0.35,
    })
  );

  const deckFaceplateMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x262c38,
      metalness: 0.84,
      roughness: 0.24,
    })
  );

  const deckRecessMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x090b0f,
      metalness: 0.25,
      roughness: 0.6,
    })
  );

  // Main brushed gunmetal chassis body (leaves front-left recessed bay open)
  const deckBackBody = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.8, 2.02, 1.02)),
    deckChassisMat
  );
  deckBackBody.position.set(0, 0, -0.18);
  deckGroup.add(deckBackBody);

  // Top bezel & bottom plinth of front face
  const topBezel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.84, 0.24, 0.42)),
    deckFaceplateMat
  );
  topBezel.position.set(0, 0.89, 0.48);
  deckGroup.add(topBezel);

  const bottomBezel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.84, 0.28, 0.42)),
    deckFaceplateMat
  );
  bottomBezel.position.set(0, -0.87, 0.48);
  deckGroup.add(bottomBezel);

  // Left pillar flanking the cassette bay
  const leftPillar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 1.54, 0.42)),
    deckFaceplateMat
  );
  leftPillar.position.set(-1.8, 0.02, 0.48);
  deckGroup.add(leftPillar);

  // Right control console section (VU meters, PLAY LED, chrome transport keys, knob)
  const rightConsole = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.18, 1.54, 0.42)),
    deckFaceplateMat
  );
  rightConsole.position.set(1.33, 0.02, 0.48);
  deckGroup.add(rightConsole);

  // Dark inner backing wall of the cassette bay
  const bayBacking = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.38, 1.52)),
    deckRecessMat
  );
  bayBacking.position.set(-0.48, 0.02, 0.34);
  deckGroup.add(bayBacking);

  // Dual internal chrome capstan drive spindles visible inside the bay
  const capstanGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 20));
  const capstanL = new THREE.Mesh(capstanGeo, brushedChromeMat);
  capstanL.rotation.x = Math.PI / 2;
  capstanL.position.set(-0.9, 0.1, 0.38);
  const capstanR = new THREE.Mesh(capstanGeo, brushedChromeMat);
  capstanR.rotation.x = Math.PI / 2;
  capstanR.position.set(-0.06, 0.1, 0.38);
  deckGroup.add(capstanL, capstanR);

  // Exact target anchor inside the bay where the 3D cassette docks
  const slotAnchor = new THREE.Object3D();
  slotAnchor.position.set(-0.48, 0.02, 0.49);
  deckGroup.add(slotAnchor);

  // Hinged Smoked-Glass Cassette Bay Door (pivots outward from bottom edge!)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.48, -0.72, 0.68);
  deckGroup.add(doorPivot);

  const doorGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0e131c,
      metalness: 0.25,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.38,
    })
  );

  const doorGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.34, 1.46, 0.04)),
    doorGlassMat
  );
  doorGlass.position.set(0, 0.74, 0);
  doorPivot.add(doorGlass);

  // Brushed chrome top & bottom bars framing the hinged door
  const doorTopBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.38, 0.08, 0.06)),
    brushedChromeMat
  );
  doorTopBar.position.set(0, 1.44, 0.01);
  const doorBottomBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.38, 0.08, 0.06)),
    brushedChromeMat
  );
  doorBottomBar.position.set(0, 0.04, 0.01);
  const doorLeftBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.06, 1.46, 0.06)),
    brushedChromeMat
  );
  doorLeftBar.position.set(-1.16, 0.74, 0.01);
  const doorRightBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.06, 1.46, 0.06)),
    brushedChromeMat
  );
  doorRightBar.position.set(1.16, 0.74, 0.01);
  doorPivot.add(doorTopBar, doorBottomBar, doorLeftBar, doorRightBar);

  // Warm illuminated analog VU meters on right console
  const vuBackMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2a2012,
      emissive: 0x996524,
      emissiveIntensity: 0.7,
      roughness: 0.4,
    })
  );
  const vuGeo = trackGeo(new THREE.PlaneGeometry(0.42, 0.28));
  const vuLeft = new THREE.Mesh(vuGeo, vuBackMat);
  vuLeft.position.set(1.08, 0.46, 0.7);
  const vuRight = new THREE.Mesh(vuGeo, vuBackMat);
  vuRight.position.set(1.58, 0.46, 0.7);
  deckGroup.add(vuLeft, vuRight);

  const needleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffd78c,
      emissive: 0xffb347,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    })
  );
  const createVuNeedle = (cx: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(cx, 0.34, 0.71);
    const bar = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.018, 0.22, 0.01)),
      needleMat
    );
    bar.position.set(0, 0.11, 0);
    pivot.add(bar);
    pivot.rotation.z = 0.48;
    return pivot;
  };
  const vuNeedleL = createVuNeedle(1.08);
  const vuNeedleR = createVuNeedle(1.58);
  deckGroup.add(vuNeedleL, vuNeedleR);

  // PLAY status LED (lights bright warm amber-gold when cassette is docked & playing)
  const playLedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2c3038,
      emissive: 0x52f29b,
      emissiveIntensity: 0.0,
      roughness: 0.2,
    })
  );
  const playLed = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.055, 16, 16)),
    playLedMat
  );
  playLed.position.set(1.02, 0.04, 0.7);
  deckGroup.add(playLed);

  // Brushed aluminum rotary level knob
  const knobGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.19, 0.18, 28));
  const knob = new THREE.Mesh(knobGeo, brushedChromeMat);
  knob.rotation.x = Math.PI / 2;
  knob.position.set(1.52, -0.02, 0.76);
  deckGroup.add(knob);

  // 5 mechanical chrome transport keys (PLAY / STOP / REW / FF / EJECT)
  const keyGeo = trackGeo(new THREE.BoxGeometry(0.15, 0.2, 0.14));
  for (let i = 0; i < 5; i += 1) {
    const keyMesh = new THREE.Mesh(keyGeo, i === 1 ? warmGoldMat : brushedChromeMat);
    keyMesh.position.set(0.95 + i * 0.19, -0.48, 0.73);
    deckGroup.add(keyMesh);
  }

  // 4 machined aluminum feet
  const footGeo = trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 18));
  const footOffsets: [number, number][] = [
    [-1.55, 0.35],
    [1.55, 0.35],
    [-1.55, -0.45],
    [1.55, -0.45],
  ];
  footOffsets.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, brushedChromeMat);
    foot.position.set(fx, -1.06, fz);
    deckGroup.add(foot);
  });

  // =========================================================================
  // 2. 12-INCH MICRO-GROOVED VINYL LP 3D (Act III — Discografía)
  //    Center label updates dynamically with the active Rels B album cover!
  // =========================================================================
  const vinylGroup = new THREE.Group();
  const vinylDiscSub = new THREE.Group();
  vinylGroup.add(vinylDiscSub);

  const groovesTex = createVinylGroovesTexture();
  textureCache.set('__grooves__', groovesTex);

  const vinylMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x0b0b0b,
      metalness: 0.28,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.14,
      bumpMap: groovesTex,
      bumpScale: 0.025,
      roughnessMap: groovesTex,
    })
  );

  const discGeo = trackGeo(new THREE.CylinderGeometry(1.55, 1.55, 0.045, 64));
  const discMesh = new THREE.Mesh(discGeo, vinylMat);
  discMesh.rotation.x = Math.PI / 2;
  vinylDiscSub.add(discMesh);

  // Subtle chrome outer edge bevel
  const outerRingGeo = trackGeo(new THREE.TorusGeometry(1.55, 0.024, 16, 64));
  const outerRing = new THREE.Mesh(outerRingGeo, brushedChromeMat);
  vinylDiscSub.add(outerRing);

  // Center double-sided album photo label
  const centerLabelMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: loadPhotoTexture('/images/albums/change-or-die.jpg'),
      roughness: 0.34,
      metalness: 0.06,
    })
  );
  const centerLabelGeo = trackGeo(new THREE.CircleGeometry(0.56, 48));
  const centerLabelFront = new THREE.Mesh(centerLabelGeo, centerLabelMat);
  centerLabelFront.position.z = 0.026;
  const centerLabelBack = new THREE.Mesh(centerLabelGeo, centerLabelMat);
  centerLabelBack.position.z = -0.026;
  centerLabelBack.rotation.y = Math.PI;
  vinylDiscSub.add(centerLabelFront, centerLabelBack);

  // Spindle ring
  const spindleGeo = trackGeo(new THREE.TorusGeometry(0.065, 0.015, 12, 24));
  const spindleFront = new THREE.Mesh(spindleGeo, brushedChromeMat);
  spindleFront.position.z = 0.028;
  vinylDiscSub.add(spindleFront);

  const setVinylLabelTexture = (url: string) => {
    const tex = loadPhotoTexture(url);
    centerLabelMat.map = tex;
    centerLabelMat.needsUpdate = true;
  };

  // =========================================================================
  // 3. CHROME "A NEW ★ STAR" MONOLITH 3D (Act IV — Hazañas)
  //    Beveled chrome 5-point star with Rels B's real portrait medallion
  // =========================================================================
  const starGroup = new THREE.Group();
  const starShape = createStarShape(1.52, 0.68, 5);
  const starGeo = trackGeo(
    new THREE.ExtrudeGeometry(starShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 4,
    })
  );
  starGeo.center();
  const starMesh = new THREE.Mesh(starGeo, brushedChromeMat);
  starGroup.add(starMesh);

  // Central gold bezel ring framing Rels B's real photos
  const medallionBezelGeo = trackGeo(new THREE.TorusGeometry(0.56, 0.045, 16, 48));
  const medallionBezel = new THREE.Mesh(medallionBezelGeo, warmGoldMat);
  medallionBezel.position.z = 0.18;
  const medallionBezelBack = new THREE.Mesh(medallionBezelGeo, warmGoldMat);
  medallionBezelBack.position.z = -0.18;
  starGroup.add(medallionBezel, medallionBezelBack);

  const starPortraitFrontMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: loadPhotoTexture('/images/albums/a-new-star-1993.jpg'),
      roughness: 0.26,
      metalness: 0.1,
    })
  );
  const starPortraitBackMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: loadPhotoTexture('/images/user/rels-anewstar-stage.jpg'),
      roughness: 0.26,
      metalness: 0.1,
    })
  );
  const starCircleGeo = trackGeo(new THREE.CircleGeometry(0.54, 48));
  const starFrontPhoto = new THREE.Mesh(starCircleGeo, starPortraitFrontMat);
  starFrontPhoto.position.z = 0.185;
  const starBackPhoto = new THREE.Mesh(starCircleGeo, starPortraitBackMat);
  starBackPhoto.position.z = -0.185;
  starBackPhoto.rotation.y = Math.PI;
  starGroup.add(starFrontPhoto, starBackPhoto);

  // =========================================================================
  // 4. PLATINUM RECORD PLAQUE 3D (Act V — Colaboraciones & 1.1B+ Legacy)
  //    Framed studio plaque with spinning platinum disc + Rels B real photos
  // =========================================================================
  const plaqueGroup = new THREE.Group();
  const frameGeo = trackGeo(new THREE.BoxGeometry(1.78, 2.25, 0.14));
  const frameMesh = new THREE.Mesh(frameGeo, darkShellMat);
  plaqueGroup.add(frameMesh);

  // Subtle chrome border trim
  const trimGeo = trackGeo(new THREE.BoxGeometry(1.83, 2.3, 0.08));
  const trimMesh = new THREE.Mesh(trimGeo, brushedChromeMat);
  plaqueGroup.add(trimMesh);

  // Upper spinning platinum mini-disc
  const miniDiscGroup = new THREE.Group();
  miniDiscGroup.position.set(0, 0.42, 0.085);
  const miniVinylGeo = trackGeo(new THREE.CylinderGeometry(0.58, 0.58, 0.025, 48));
  const platinumDiscMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6e3dc,
      metalness: 0.96,
      roughness: 0.16,
      bumpMap: groovesTex,
      bumpScale: 0.015,
    })
  );
  const miniVinylMesh = new THREE.Mesh(miniVinylGeo, platinumDiscMat);
  miniVinylMesh.rotation.x = Math.PI / 2;
  miniDiscGroup.add(miniVinylMesh);

  const miniCenterMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: loadPhotoTexture('/images/albums/single-a-mi.jpg'),
      roughness: 0.3,
    })
  );
  const miniCenterGeo = trackGeo(new THREE.CircleGeometry(0.22, 32));
  const miniCenter = new THREE.Mesh(miniCenterGeo, miniCenterMat);
  miniCenter.position.z = 0.018;
  miniDiscGroup.add(miniCenter);
  plaqueGroup.add(miniDiscGroup);

  // Lower Rels B B&W editorial portrait plate
  const portraitPlateGeo = trackGeo(new THREE.PlaneGeometry(1.36, 0.72));
  const portraitPlateMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: loadPhotoTexture('/images/user/rels-editorial-bw.jpg'),
      roughness: 0.32,
      metalness: 0.08,
    })
  );
  const portraitPlate = new THREE.Mesh(portraitPlateGeo, portraitPlateMat);
  portraitPlate.position.set(0, -0.58, 0.082);
  plaqueGroup.add(portraitPlate);

  // Back face of plaque showing full-bleed official Rels B portrait
  const plaqueBackGeo = trackGeo(new THREE.PlaneGeometry(1.56, 2.02));
  const plaqueBackMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: loadPhotoTexture('/images/albums/love-love-flakk.jpg'),
      roughness: 0.34,
      metalness: 0.06,
    })
  );
  const plaqueBack = new THREE.Mesh(plaqueBackGeo, plaqueBackMat);
  plaqueBack.position.set(0, 0, -0.075);
  plaqueBack.rotation.y = Math.PI;
  plaqueGroup.add(plaqueBack);

  return {
    cassette: {
      group: cassetteGroup,
      leftReel,
      rightReel,
    },
    cassetteDeck: {
      group: deckGroup,
      doorPivot,
      slotAnchor,
      playLedMat,
      vuNeedleL,
      vuNeedleR,
    },
    vinyl: {
      group: vinylGroup,
      discMesh: vinylDiscSub,
      setLabelTexture: setVinylLabelTexture,
    },
    chromeStar: {
      group: starGroup,
    },
    platinumPlaque: {
      group: plaqueGroup,
      miniDisc: miniDiscGroup,
    },
    dispose: () => {
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      textureCache.forEach((t) => t.dispose());
      textureCache.clear();
    },
  };
}
