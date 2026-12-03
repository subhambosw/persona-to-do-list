import * as THREE from 'three';

/**
 * Generates a discrete high-contrast cel-shading ramp for crisp Persona 5 manga shading.
 */
function createToonGradientTexture() {
  const colors = new Uint8Array([
    30, 30, 38, 255,
    185, 185, 200, 255,
    255, 255, 255, 255
  ]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a crisp Persona 5 Joker black-and-white halftone dot bang highlight texture.
 */
function createHalftoneHairTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#09090d';
  ctx.fillRect(0, 0, 256, 256);

  // Diagonal comic white halftone dots matching joker.png bangs crest
  ctx.fillStyle = '#ffffff';
  for (let y = 24; y < 220; y += 22) {
    for (let x = 24; x < 230; x += 22) {
      const distFromCenter = Math.hypot(x - 128, y - 120);
      if (distFromCenter < 105) {
        const radius = Math.max(2, 8.5 - distFromCenter * 0.05);
        ctx.beginPath();
        ctx.arc(x + (y % 44 === 0 ? 11 : 0), y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a procedural glowing purple/violet pocket-watch dial canvas texture with Roman ticks.
 */
function createWatchDialTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep saturated royal indigo/ultraviolet dial matching video reference
  const grad = ctx.createRadialGradient(256, 256, 10, 256, 256, 256);
  grad.addColorStop(0, '#3b079c');
  grad.addColorStop(0.55, '#27037a');
  grad.addColorStop(1, '#120042');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle recessed inner bevel rings
  ctx.strokeStyle = 'rgba(139, 92, 246, 0.32)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 170, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(167, 139, 250, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 256, 212, 0, Math.PI * 2);
  ctx.stroke();

  // Subtle dark/violet ticks around rim
  ctx.save();
  ctx.translate(256, 256);
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 6);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(196, 181, 253, 0.65)' : 'rgba(139, 92, 246, 0.45)';
    ctx.fillRect(-4, -205, 8, i % 3 === 0 ? 22 : 12);
    ctx.restore();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Adds a crisp inverted-hull ink outline (white rim for black Persona coat/hair, black ink for white elements).
 */
function addInkOutline(mesh, thickness = 1.06, color = 0xffffff) {
  const outlineMat = new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide
  });
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.scale.setScalar(thickness);
  mesh.add(outline);
  return outline;
}

/**
 * Builds the 3D Black-and-White Persona Man (Joker style from joker.png / p5b.jpg) + hinged mechanical gear pocket watch.
 */
export function createPhantomChronoScene() {
  const scene = new THREE.Scene();
  const gradientMap = createToonGradientTexture();
  const halftoneTex = createHalftoneHairTexture();

  // Sharp Persona 5 dramatic lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
  keyLight.position.set(2.5, 4.2, 3.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xe5e7eb, 1.3);
  rimLight.position.set(-3.2, 2.0, -2.5);
  scene.add(rimLight);

  const watchGlowLight = new THREE.PointLight(0xa855f7, 2.2, 3.5);
  scene.add(watchGlowLight);

  // Authentic High-Contrast Black & White Persona Palette
  const matJetBlack = new THREE.MeshBasicMaterial({ color: 0x09090d });
  const matCoatHighlight = new THREE.MeshToonMaterial({ color: 0x16161f, gradientMap });
  const matHairHalftone = new THREE.MeshBasicMaterial({ map: halftoneTex });
  const matPorcelain = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const matGlove = new THREE.MeshToonMaterial({ color: 0xf8fafc, gradientMap });
  const matVestDark = new THREE.MeshBasicMaterial({ color: 0x181822 });
  const matWatchMetal = new THREE.MeshToonMaterial({ color: 0x3b3d4a, gradientMap });
  const matWatchGear = new THREE.MeshToonMaterial({ color: 0x1e202c, gradientMap });
  const matWatchAccentRed = new THREE.MeshBasicMaterial({ color: 0x991b1b });
  const matMirrorPlate = new THREE.MeshToonMaterial({ color: 0x9ca3af, gradientMap });

  const character = new THREE.Group();
  scene.add(character);

  // ================= TAILORED BLACK PANTS & FLARED COAT TAIL =================
  const legsGroup = new THREE.Group();
  legsGroup.position.set(0, 0.55, 0);
  character.add(legsGroup);

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.88, 10), matJetBlack);
  leftLeg.position.set(-0.14, -0.35, 0);
  leftLeg.rotation.z = -0.06;
  addInkOutline(leftLeg, 1.08, 0xffffff);
  legsGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 0.88, 10), matJetBlack);
  rightLeg.position.set(0.14, -0.35, 0);
  rightLeg.rotation.z = 0.06;
  addInkOutline(rightLeg, 1.08, 0xffffff);
  legsGroup.add(rightLeg);

  // Dramatic flaring black trench coattails (matches p5b.jpg silhouette)
  const coattailLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 0.06), matJetBlack);
  coattailLeft.position.set(-0.15, -0.15, 0.14);
  coattailLeft.rotation.set(0.22, 0.1, -0.22);
  addInkOutline(coattailLeft, 1.09, 0xffffff);
  legsGroup.add(coattailLeft);

  const coattailRight = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.65, 0.06), matJetBlack);
  coattailRight.position.set(0.15, -0.15, 0.14);
  coattailRight.rotation.set(0.22, -0.1, 0.22);
  addInkOutline(coattailRight, 1.09, 0xffffff);
  legsGroup.add(coattailRight);

  // ================= SLEEK BLACK PHANTOM THIEF TORSO & HIGH COLLAR =================
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.72, 0);
  character.add(torsoGroup);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.15, 0.74, 12), matCoatHighlight);
  torso.position.set(0, 0.26, 0);
  addInkOutline(torso, 1.07, 0xffffff);
  torsoGroup.add(torso);

  // Crisp White Vest Collar V facing FRONT (-Z)
  const collarV = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 3), matPorcelain);
  collarV.position.set(0, 0.45, -0.17);
  collarV.rotation.set(-0.15, Math.PI, Math.PI);
  addInkOutline(collarV, 1.09, 0x050508);
  torsoGroup.add(collarV);

  // Dark inner tie strip
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.02), matVestDark);
  tie.position.set(0, 0.41, -0.21);
  torsoGroup.add(tie);

  // SIGNATURE DRAMATIC HIGH UPTURNED JOKER COAT COLLAR (visible in BOTH front & over-the-shoulder!)
  const collarGroup = new THREE.Group();
  collarGroup.position.set(0, 0.60, 0);
  torsoGroup.add(collarGroup);

  const collarBack = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.21, 0.26, 12, 1, false, -0.7, Math.PI + 1.4), matJetBlack);
  collarBack.position.set(0, 0.10, 0.03);
  collarBack.rotation.y = -Math.PI / 2 + 0.7;
  addInkOutline(collarBack, 1.07, 0xffffff);
  collarGroup.add(collarBack);

  // Sharp Pointed Side Collar Wing Tips (left & right — iconic joker.png silhouette!)
  const collarWingGeo = new THREE.ConeGeometry(0.14, 0.34, 4);
  const collarWingL = new THREE.Mesh(collarWingGeo, matJetBlack);
  collarWingL.position.set(-0.24, 0.12, -0.08);
  collarWingL.rotation.set(-0.25, 0.2, 0.72);
  addInkOutline(collarWingL, 1.08, 0xffffff);
  collarGroup.add(collarWingL);

  const collarWingR = new THREE.Mesh(collarWingGeo, matJetBlack);
  collarWingR.position.set(0.24, 0.12, -0.08);
  collarWingR.rotation.set(-0.25, -0.2, -0.72);
  addInkOutline(collarWingR, 1.08, 0xffffff);
  collarGroup.add(collarWingR);

  // ================= BLACK & WHITE PERSONA MAN HEAD (JOKER STYLE!) =================
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.69, -0.02);
  torsoGroup.add(headGroup);

  // Porcelain White Manga Face & Sculpted Chin (facing -Z)
  const faceHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), matPorcelain);
  faceHead.scale.set(0.88, 1.08, 0.92);
  faceHead.position.set(0, 0.20, -0.02);
  addInkOutline(faceHead, 1.06, 0x050508);
  headGroup.add(faceHead);

  // Sharp Black Cheek Shadow Contour & Expressive Anime Eyes + Smirk (on -Z face!)
  const eyeShapeGeo = new THREE.BoxGeometry(0.052, 0.038, 0.02);
  const eyeL = new THREE.Mesh(eyeShapeGeo, matJetBlack);
  eyeL.position.set(-0.062, 0.21, -0.175);
  eyeL.rotation.set(0, 0.18, 0.14);
  headGroup.add(eyeL);

  const eyeR = new THREE.Mesh(eyeShapeGeo, matJetBlack);
  eyeR.position.set(0.062, 0.21, -0.175);
  eyeR.rotation.set(0, -0.18, -0.14);
  headGroup.add(eyeR);

  // Tiny sharp white eye glints
  const glintGeo = new THREE.BoxGeometry(0.016, 0.016, 0.022);
  const glintL = new THREE.Mesh(glintGeo, matPorcelain);
  glintL.position.set(-0.058, 0.215, -0.18);
  headGroup.add(glintL);
  const glintR = new THREE.Mesh(glintGeo, matPorcelain);
  glintR.position.set(0.058, 0.215, -0.18);
  headGroup.add(glintR);

  // Sharp black comic cheek shadow & confident Joker smirk
  const cheekShadow = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.14, 3), matJetBlack);
  cheekShadow.position.set(0.11, 0.12, -0.12);
  cheekShadow.rotation.set(0.3, 0.6, 0.4);
  headGroup.add(cheekShadow);

  const smirk = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.012, 0.015), matJetBlack);
  smirk.position.set(0.01, 0.10, -0.172);
  smirk.rotation.z = 0.16;
  headGroup.add(smirk);

  // Iconic Shaggy Spiky Black Anime Hair (solid jet black crown with white cutout outline; halftone only on subtle front crest!)
  const hairCrown = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), matJetBlack);
  hairCrown.scale.set(1.02, 0.98, 1.05);
  hairCrown.position.set(0, 0.27, 0.02);
  addInkOutline(hairCrown, 1.06, 0xffffff);
  headGroup.add(hairCrown);

  // Subtle Halftone Accent Crest on Front Upper Bangs ONLY (echoes joker.png without covering back of head!)
  const hairFrontCrest = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), matHairHalftone);
  hairFrontCrest.scale.set(1.1, 0.55, 0.7);
  hairFrontCrest.position.set(0.03, 0.36, -0.11);
  headGroup.add(hairFrontCrest);

  // Dynamic Messy Joker Hair Spikes (raised slightly on front so eyes & smirk remain crisp!)
  const spikeGeo = new THREE.ConeGeometry(0.085, 0.24, 5);
  const hairSpikes = [
    // Front swept messy bangs over forehead (-Z) — raised slightly so eyes show!
    [-0.09, 0.35, -0.16, -1.65, 0.25, 0.45],
    [0.01, 0.37, -0.18, -1.6, 0, -0.15],
    [0.10, 0.35, -0.15, -1.65, -0.25, -0.48],
    // Side locks & temple spikes
    [-0.19, 0.26, -0.08, -0.2, 0.1, 1.6],
    [-0.21, 0.18, 0.01, 0.1, 0.1, 1.9],
    [0.19, 0.26, -0.08, -0.2, -0.1, -1.6],
    [0.21, 0.18, 0.01, 0.1, -0.1, -1.9],
    // Top & Back spiky silhouette (sleek jet-black + crisp white rim in over-the-shoulder!)
    [0, 0.45, 0.02, -0.2, 0, 0.1],
    [-0.13, 0.41, 0.06, 0.3, 0, 0.7],
    [0.13, 0.41, 0.06, 0.3, 0, -0.7],
    [0, 0.33, 0.21, 1.15, 0, 0],
    [-0.15, 0.27, 0.18, 1.0, 0.2, 0.65],
    [0.15, 0.27, 0.18, 1.0, -0.2, -0.65],
    [-0.08, 0.14, 0.21, 1.65, 0, 0.35],
    [0.08, 0.14, 0.21, 1.65, 0, -0.35]
  ];
  hairSpikes.forEach(([hx, hy, hz, rx, ry, rz]) => {
    const spike = new THREE.Mesh(spikeGeo, matJetBlack);
    spike.position.set(hx, hy, hz);
    spike.rotation.set(rx, ry, rz);
    addInkOutline(spike, 1.09, 0xffffff);
    headGroup.add(spike);
  });

  // ================= LEFT ARM =================
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.25, 0.50, 0);
  torsoGroup.add(leftArmPivot);

  const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.105, 0.48, 10), matJetBlack);
  leftSleeve.position.set(-0.07, -0.22, 0);
  leftSleeve.rotation.z = -0.28;
  addInkOutline(leftSleeve, 1.08, 0xffffff);
  leftArmPivot.add(leftSleeve);

  const leftHand = new THREE.Mesh(new THREE.DodecahedronGeometry(0.085, 0), matGlove);
  leftHand.position.set(-0.14, -0.46, 0);
  addInkOutline(leftHand, 1.12, 0x050508);
  leftArmPivot.add(leftHand);

  // ================= RIGHT ARM + CRADLED HINGED GEAR STOPWATCH =================
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.24, 0.49, -0.02);
  torsoGroup.add(rightArmPivot);

  const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.105, 0.48, 10), matJetBlack);
  rightSleeve.position.set(0.07, -0.21, -0.03);
  rightSleeve.rotation.z = 0.28;
  addInkOutline(rightSleeve, 1.08, 0xffffff);
  rightArmPivot.add(rightSleeve);

  const watchHandPivot = new THREE.Group();
  watchHandPivot.position.set(0.13, -0.45, -0.07);
  rightArmPivot.add(watchHandPivot);

  const createGearRimDisc = (radius, depth, teethCount, frontMat, backMat = matWatchGear, hasSideLugs = false) => {
    const gearGroup = new THREE.Group();

    const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 24), matWatchMetal);
    body.rotation.x = Math.PI / 2;
    addInkOutline(body, 1.065, 0x050508);
    gearGroup.add(body);

    // 12 Chunky radial cog teeth matching the video's thick mechanical gear rim
    const toothGeo = new THREE.BoxGeometry(0.044, 0.056, depth * 0.94);
    for (let i = 0; i < teethCount; i++) {
      const angle = (i / teethCount) * Math.PI * 2;
      const tooth = new THREE.Mesh(toothGeo, matWatchGear);
      tooth.position.set(
        Math.cos(angle) * (radius + 0.016),
        Math.sin(angle) * (radius + 0.016),
        0
      );
      tooth.rotation.z = angle;
      addInkOutline(tooth, 1.12, 0x050508);
      gearGroup.add(tooth);
    }

    // Side red/metallic latch lugs matching upper dial in video reference
    if (hasSideLugs) {
      const lugGeo = new THREE.BoxGeometry(0.025, 0.07, depth * 1.15);
      const lugL = new THREE.Mesh(lugGeo, matWatchAccentRed);
      lugL.position.set(-(radius + 0.025), 0, 0);
      addInkOutline(lugL, 1.15, 0x050508);
      gearGroup.add(lugL);

      const lugR = new THREE.Mesh(lugGeo, matWatchAccentRed);
      lugR.position.set(radius + 0.025, 0, 0);
      addInkOutline(lugR, 1.15, 0x050508);
      gearGroup.add(lugR);
    }

    const plateGeo = new THREE.CircleGeometry(radius * 0.76, 24);
    const frontPlate = new THREE.Mesh(plateGeo, frontMat);
    frontPlate.position.set(0, 0, depth * 0.52);
    gearGroup.add(frontPlate);

    const backPlate = new THREE.Mesh(plateGeo, backMat);
    backPlate.rotation.y = Math.PI;
    backPlate.position.set(0, 0, -depth * 0.52);
    gearGroup.add(backPlate);

    return gearGroup;
  };

  // -------- WATCH ASSEMBLY (Upper Purple Gear Dial + Tilted Grey Mirror Lid in Gloved Fingers) --------
  const watchRoot = new THREE.Group();
  watchRoot.position.set(0, 0.06, -0.02);
  watchHandPivot.add(watchRoot);

  const dialTexture = createWatchDialTexture();
  const matDialGlow = new THREE.MeshBasicMaterial({ map: dialTexture });

  const watchUpperDial = createGearRimDisc(0.132, 0.038, 12, matDialGlow, matWatchGear, true);
  watchUpperDial.position.set(0, 0.135, 0);
  watchRoot.add(watchUpperDial);

  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.007, 8, 16), matWatchGear);
  crownRing.position.set(0, 0.295, 0);
  watchRoot.add(crownRing);

  const handsPivot = new THREE.Group();
  handsPivot.position.set(0, 0.135, 0.024);
  watchRoot.add(handsPivot);

  // Sleek dark obsidian clock hands matching the video dial
  const hourHandPivot = new THREE.Group();
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.056, 0.006), matJetBlack);
  hourHand.position.set(0, 0.025, 0);
  hourHandPivot.add(hourHand);
  handsPivot.add(hourHandPivot);

  const minHandPivot = new THREE.Group();
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.082, 0.006), matJetBlack);
  minHand.position.set(0, 0.038, 0.002);
  minHandPivot.add(minHand);
  handsPivot.add(minHandPivot);

  const secHandPivot = new THREE.Group();
  const secHand = new THREE.Mesh(
    new THREE.BoxGeometry(0.005, 0.088, 0.006),
    new THREE.MeshBasicMaterial({ color: 0xa78bfa })
  );
  secHand.position.set(0, 0.04, 0.004);
  secHandPivot.add(secHand);
  handsPivot.add(secHandPivot);

  const watchLowerHinge = new THREE.Group();
  watchLowerHinge.position.set(0, 0, 0);
  watchRoot.add(watchLowerHinge);

  const watchLowerCover = createGearRimDisc(0.142, 0.038, 12, matMirrorPlate);
  watchLowerCover.position.set(0, -0.142, 0);
  watchLowerHinge.add(watchLowerCover);

  // White Phantom Glove Fingers cradling underneath and gripping the outer cog teeth of the tilted grey disc!
  const glovePalm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.11), matGlove);
  glovePalm.position.set(0, -0.15, -0.055);
  addInkOutline(glovePalm, 1.12, 0x050508);
  watchLowerHinge.add(glovePalm);

  const fingerGeo = new THREE.CapsuleGeometry(0.021, 0.058, 4, 6);
  const fingerOffsets = [
    [-0.145, -0.095, 0.015, 0.28, 0, -0.82],
    [-0.155, -0.16, 0.012, 0.18, 0, -1.08],
    [-0.12, -0.225, 0.012, 0.12, 0, -0.82],
    [0.148, -0.11, 0.018, 0.25, 0, 0.85]
  ];
  fingerOffsets.forEach(([fx, fy, fz, rx, ry, rz]) => {
    const finger = new THREE.Mesh(fingerGeo, matGlove);
    finger.position.set(fx, fy, fz);
    finger.rotation.set(rx, ry, rz);
    addInkOutline(finger, 1.15, 0x050508);
    watchLowerHinge.add(finger);
  });

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);

  /**
   * Tight Dutch-tilted over-the-shoulder camera dive matching reference video framing!
   */
  const update = (t, openProgress = 0, mouseX = 0, mouseY = 0) => {
    const p = Math.max(0, Math.min(1, openProgress));
    const easeP = 1 - Math.pow(1 - p, 3);

    const swayAmt = 1 - easeP * 0.75;
    character.position.y = Math.sin(t * 2.4) * 0.02 * swayAmt;
    // Start facing FRONT -> turn cleanly over left shoulder into tight close-up
    character.rotation.y = THREE.MathUtils.lerp(
      Math.PI - 0.28 + Math.sin(t * 1.1) * 0.05,
      -0.38 + mouseX * 0.02,
      easeP
    );

    leftArmPivot.rotation.z = Math.sin(t * 2.4) * 0.04;

    // Right arm lifts watch from hip up into center midground right in front of left shoulder!
    rightArmPivot.rotation.x = THREE.MathUtils.lerp(-0.55, -1.48, easeP);
    rightArmPivot.rotation.z = THREE.MathUtils.lerp(0.42, 0.22, easeP);
    rightArmPivot.rotation.y = THREE.MathUtils.lerp(-0.2, 0.34, easeP);

    watchHandPivot.rotation.x = THREE.MathUtils.lerp(0.2, 1.18, easeP);
    watchHandPivot.rotation.y = THREE.MathUtils.lerp(-0.15, -0.34 + mouseX * 0.05, easeP);
    watchHandPivot.rotation.z = THREE.MathUtils.lerp(0, 0.14 + mouseY * 0.04, easeP);

    watchRoot.scale.setScalar(THREE.MathUtils.lerp(1.18, 0.94, easeP));
    // Lower mirror lid folds OPEN almost horizontally (~102deg) in 3D perspective like video!
    watchLowerHinge.rotation.x = THREE.MathUtils.lerp(-0.9, -1.78, easeP);

    const watchWorldPos = new THREE.Vector3();
    watchUpperDial.getWorldPosition(watchWorldPos);
    watchGlowLight.position.copy(watchWorldPos).add(new THREE.Vector3(0, 0, 0.45));
    watchGlowLight.intensity = THREE.MathUtils.lerp(1.2, 2.8, easeP);

    const now = new Date();
    const secs = now.getSeconds() + now.getMilliseconds() / 1000;
    const mins = now.getMinutes() + secs / 60;
    const hrs = (now.getHours() % 12) + mins / 60;

    const spinBoost = Math.sin(p * Math.PI) * 6.5;
    secHandPivot.rotation.z = -(secs / 60) * Math.PI * 2 - spinBoost;
    minHandPivot.rotation.z = -(mins / 60) * Math.PI * 2 - spinBoost * 0.3;
    hourHandPivot.rotation.z = -(hrs / 12) * Math.PI * 2;

    // Tight over-the-shoulder close-up matching reference video composition + -16deg Dutch roll!
    // Panning lookEnd.x = 0.88 keeps silhouette in left 0..36% and open gear watch dead-center (~40..56%)!
    const camPosStart = new THREE.Vector3(0.28, 1.26, 2.75);
    const camPosEnd = new THREE.Vector3(-0.56, 1.54, 1.32);
    camera.position.lerpVectors(camPosStart, camPosEnd, easeP);

    const lookStart = new THREE.Vector3(0.0, 0.98, 0.0);
    const lookEnd = new THREE.Vector3(0.88, 1.24, -0.35);
    const lookTarget = new THREE.Vector3().lerpVectors(lookStart, lookEnd, easeP);

    lookTarget.x += mouseX * 0.018 * easeP;
    lookTarget.y -= mouseY * 0.018 * easeP;
    camera.lookAt(lookTarget);

    camera.rotation.z += THREE.MathUtils.lerp(0, -0.28, easeP);
  };

  /**
   * Idle Main-Screen Pose: Black & White Persona Man facing front-3/4 cleanly holding the animated gear watch!
   */
  const updateIdleWidget = (t, isHovered = false) => {
    const hoverLift = isHovered ? 1 : 0;

    character.position.y = Math.sin(t * 2.5) * 0.022 + hoverLift * 0.03;
    // Rotate 165deg so the -Z Joker face, halftone bangs, & high upturned collar face the viewer cleanly!
    character.rotation.y = Math.PI - 0.32 + Math.sin(t * 1.2) * 0.06 + (isHovered ? 0.1 : 0);

    leftArmPivot.rotation.z = Math.sin(t * 2.5) * 0.05;

    // Hold stopwatch out cleanly on his right arm (left side of screen silhouette, unobstructed!)
    rightArmPivot.rotation.x = THREE.MathUtils.lerp(-0.52, -0.95, hoverLift);
    rightArmPivot.rotation.z = THREE.MathUtils.lerp(0.48, 0.62, hoverLift) + Math.sin(t * 2.5) * 0.04;
    rightArmPivot.rotation.y = -0.35;

    // Angle watch face slightly toward camera so cog ring + purple dial shine!
    watchHandPivot.rotation.x = 0.25;
    watchHandPivot.rotation.y = Math.PI - 0.45;
    watchHandPivot.rotation.z = Math.sin(t * 3) * 0.06;

    watchRoot.scale.setScalar(1.22);
    watchLowerHinge.rotation.x = isHovered ? -0.95 : -1.85;

    const watchWorldPos = new THREE.Vector3();
    watchUpperDial.getWorldPosition(watchWorldPos);
    watchGlowLight.position.copy(watchWorldPos).add(new THREE.Vector3(0, 0, 0.35));
    watchGlowLight.intensity = isHovered ? 3.4 : 1.8;

    const now = new Date();
    const secs = now.getSeconds() + now.getMilliseconds() / 1000;
    secHandPivot.rotation.z = -(secs / 60) * Math.PI * 2;
    minHandPivot.rotation.z = -(now.getMinutes() / 60) * Math.PI * 2;

    camera.position.set(0.22, 1.24, 2.55);
    camera.lookAt(-0.04, 0.96, 0.0);
  };

  return {
    scene,
    camera,
    update,
    updateIdleWidget,
    dispose: () => {
      gradientMap.dispose();
      halftoneTex.dispose();
      dialTexture.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    }
  };
}
