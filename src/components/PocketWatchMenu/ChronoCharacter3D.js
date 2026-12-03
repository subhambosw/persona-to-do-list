import * as THREE from 'three';

/**
 * Generates a discrete stepped DataTexture for crisp anime cel-shading (MeshToonMaterial).
 */
function createToonGradientTexture() {
  const colors = new Uint8Array([
    38, 38, 56, 255,    // deep cel shadow band
    132, 134, 175, 255, // crisp mid-tone band
    255, 255, 255, 255  // bright highlight band
  ]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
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

  // Deep radial purple-indigo celestial glow
  const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 256);
  grad.addColorStop(0, '#9333ea');
  grad.addColorStop(0.45, '#5b21b6');
  grad.addColorStop(0.85, '#2e1065');
  grad.addColorStop(1, '#120329');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle Persona spiral arcs
  ctx.strokeStyle = 'rgba(216, 180, 254, 0.28)';
  ctx.lineWidth = 4;
  for (let r = 60; r <= 195; r += 45) {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 1.45);
    ctx.stroke();
  }

  // Outer dial ring
  ctx.strokeStyle = '#e9d5ff';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(256, 256, 214, 0, Math.PI * 2);
  ctx.stroke();

  // 12 bold hour ticks
  ctx.save();
  ctx.translate(256, 256);
  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 6);
    ctx.fillStyle = i % 3 === 0 ? '#fae8ff' : '#c4b5fd';
    ctx.fillRect(-6, -204, 12, i % 3 === 0 ? 34 : 20);
    ctx.restore();
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Adds a crisp inverted-hull black comic outline mesh as a child of a geometry mesh.
 */
function addInkOutline(mesh, thickness = 1.06, color = 0x050508) {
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
 * Builds the 3D cel-shaded Phantom Thief character + hinged mechanical gear pocket watch.
 */
export function createPhantomChronoScene() {
  const scene = new THREE.Scene();
  const gradientMap = createToonGradientTexture();

  // Anime cel-shaded lighting
  const ambientLight = new THREE.AmbientLight(0xd8b4fe, 0.85);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(2.5, 4.2, 3.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x9333ea, 1.5);
  rimLight.position.set(-3.2, 2.0, -2.5);
  scene.add(rimLight);

  const watchGlowLight = new THREE.PointLight(0xa855f7, 2.2, 3.5);
  scene.add(watchGlowLight);

  // Materials
  const matHood = new THREE.MeshToonMaterial({ color: 0x212346, gradientMap });
  const matHoodPatch = new THREE.MeshToonMaterial({ color: 0x35396e, gradientMap });
  const matCoat = new THREE.MeshToonMaterial({ color: 0x15172c, gradientMap });
  const matTrimBlue = new THREE.MeshToonMaterial({ color: 0x3f2ec9, gradientMap });
  const matStitch = new THREE.MeshToonMaterial({ color: 0xc7d2fe, gradientMap });
  const matGlove = new THREE.MeshToonMaterial({ color: 0xf4f4f8, gradientMap });
  const matWatchMetal = new THREE.MeshToonMaterial({ color: 0x2b2b40, gradientMap });
  const matWatchGear = new THREE.MeshToonMaterial({ color: 0x1a1a2b, gradientMap });
  const matMirrorPlate = new THREE.MeshToonMaterial({ color: 0xa1a1aa, gradientMap });
  const matPackPurple = new THREE.MeshToonMaterial({ color: 0x4c1dff, gradientMap });
  const matEyeMagenta = new THREE.MeshBasicMaterial({ color: 0xff2a85 });
  const matTeethWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Root Character Group
  const character = new THREE.Group();
  scene.add(character);

  // ================= LEGS & FLARED BELL-BOTTOM PANTS =================
  const legsGroup = new THREE.Group();
  legsGroup.position.set(0, 0.55, 0);
  character.add(legsGroup);

  const leftLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.25, 0.88, 12), matCoat);
  leftLeg.position.set(-0.17, -0.35, 0);
  leftLeg.rotation.z = -0.1;
  addInkOutline(leftLeg, 1.07);
  legsGroup.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.25, 0.88, 12), matHoodPatch);
  rightLeg.position.set(0.17, -0.35, 0);
  rightLeg.rotation.z = 0.1;
  addInkOutline(rightLeg, 1.07);
  legsGroup.add(rightLeg);

  // ================= TORSO & UPPER COAT =================
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.72, 0);
  character.add(torsoGroup);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.72, 12), matCoat);
  torso.position.set(0, 0.25, 0);
  addInkOutline(torso, 1.065);
  torsoGroup.add(torso);

  // Diagonal blue trim strap across back/shoulder
  const strap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.75, 8), matTrimBlue);
  strap.position.set(-0.12, 0.26, 0.12);
  strap.rotation.z = 0.38;
  addInkOutline(strap, 1.08);
  torsoGroup.add(strap);

  // ================= GLOWING SHIN-PHANTOM CREATURE BACKPACK =================
  const packGroup = new THREE.Group();
  packGroup.position.set(0, 0.26, 0.22);
  torsoGroup.add(packGroup);

  const packHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), matPackPurple);
  packHead.scale.set(1.08, 0.92, 0.84);
  addInkOutline(packHead, 1.08);
  packGroup.add(packHead);

  const eyeGeo = new THREE.BoxGeometry(0.08, 0.038, 0.04);
  const eyeL = new THREE.Mesh(eyeGeo, matEyeMagenta);
  eyeL.position.set(-0.08, 0.04, 0.165);
  eyeL.rotation.z = -0.3;
  packGroup.add(eyeL);

  const eyeR = new THREE.Mesh(eyeGeo, matEyeMagenta);
  eyeR.position.set(0.08, 0.04, 0.165);
  eyeR.rotation.z = 0.3;
  packGroup.add(eyeR);

  const mouthBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.05), matTeethWhite);
  mouthBar.position.set(0, -0.05, 0.16);
  packGroup.add(mouthBar);

  const tongue = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), matEyeMagenta);
  tongue.scale.set(0.9, 0.65, 1.2);
  tongue.position.set(-0.04, -0.095, 0.185);
  packGroup.add(tongue);

  // ================= SCULPTED STYLIZED STITCHED HOOD (NO CUBE!) =================
  const hoodGroup = new THREE.Group();
  hoodGroup.position.set(-0.02, 0.65, -0.02);
  torsoGroup.add(hoodGroup);

  // Smooth faceted outer dome/drape of the hood
  const hoodDome = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), matHood);
  hoodDome.scale.set(0.96, 1.14, 1.06);
  hoodDome.position.set(0, 0.27, 0.02);
  addInkOutline(hoodDome, 1.065);
  hoodGroup.add(hoodDome);

  // Draped collar Skirt at base of hood
  const hoodCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.29, 0.24, 10), matHood);
  hoodCollar.position.set(0, 0.12, 0.02);
  hoodCollar.rotation.x = 0.12;
  addInkOutline(hoodCollar, 1.07);
  hoodGroup.add(hoodCollar);

  // Pointed draped cloth cowl tail pointing back-left (characteristic silhouette!)
  const hoodTail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 7), matHood);
  hoodTail.position.set(-0.04, 0.36, 0.22);
  hoodTail.rotation.set(1.12, -0.15, 0.1);
  addInkOutline(hoodTail, 1.07);
  hoodGroup.add(hoodTail);

  // Darker-blue stitched fabric patch draped along top-left & back of hood
  const hoodPatch = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), matHoodPatch);
  hoodPatch.scale.set(0.85, 0.72, 1.12);
  hoodPatch.position.set(-0.06, 0.41, 0.12);
  hoodGroup.add(hoodPatch);

  // Bold coarse stitches running across the RIGHT-BACK & LEFT seams so BOTH idle and over-the-shoulder see them cleanly!
  const stitchBarGeo = new THREE.BoxGeometry(0.022, 0.068, 0.022);
  const crossStitchCoords = [
    // Right-side hood seam (visible over left shoulder when camera flies behind!)
    [0.21, 0.42, 0.02, 0.15, -0.4],
    [0.23, 0.32, 0.06, 0.1, -0.2],
    [0.23, 0.22, 0.10, -0.1, 0.15],
    [0.19, 0.14, 0.14, 0.1, 0.35],
    // Back cowl seam (visible in idle AND edge of closeup!)
    [0.08, 0.25, 0.27, 0.3, 0.1],
    [-0.04, 0.28, 0.28, -0.2, 0.2],
    [-0.14, 0.31, 0.24, 0.2, -0.2],
    // Top patch edge stitches
    [0.08, 0.47, 0.11, 0.2, 0.7],
    [0.01, 0.49, 0.16, -0.1, 0.8]
  ];
  crossStitchCoords.forEach(([sx, sy, sz, rx, rz]) => {
    const b1 = new THREE.Mesh(stitchBarGeo, matStitch);
    b1.position.set(sx, sy, sz);
    b1.rotation.set(rx, 0, rz + 0.55);
    hoodGroup.add(b1);

    const b2 = new THREE.Mesh(stitchBarGeo, matStitch);
    b2.position.set(sx, sy, sz);
    b2.rotation.set(rx, 0, rz - 0.55);
    hoodGroup.add(b2);
  });

  // ================= LEFT ARM (IDLE HANGING) =================
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.26, 0.50, 0);
  torsoGroup.add(leftArmPivot);

  const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.135, 0.46, 10), matCoat);
  leftSleeve.position.set(-0.08, -0.21, -0.02);
  leftSleeve.rotation.z = -0.34;
  addInkOutline(leftSleeve, 1.08);
  leftArmPivot.add(leftSleeve);

  const leftHand = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), matGlove);
  leftHand.position.set(-0.16, -0.45, -0.04);
  addInkOutline(leftHand, 1.12);
  leftArmPivot.add(leftHand);

  // ================= RIGHT ARM + CRADLED HINGED GEAR STOPWATCH =================
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.24, 0.49, -0.02);
  torsoGroup.add(rightArmPivot);

  const rightSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.13, 0.46, 10), matCoat);
  rightSleeve.position.set(0.07, -0.20, -0.04);
  rightSleeve.rotation.z = 0.28;
  addInkOutline(rightSleeve, 1.08);
  rightArmPivot.add(rightSleeve);

  // Gloved Hand holding Watch
  const watchHandPivot = new THREE.Group();
  watchHandPivot.position.set(0.13, -0.44, -0.08);
  rightArmPivot.add(watchHandPivot);

  // Helper to build a 3D cogged disc casing
  const createGearRimDisc = (radius, depth, teethCount, frontMat, backMat = matWatchGear) => {
    const gearGroup = new THREE.Group();

    const body = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 22), matWatchMetal);
    body.rotation.x = Math.PI / 2;
    addInkOutline(body, 1.07);
    gearGroup.add(body);

    const toothGeo = new THREE.BoxGeometry(0.036, 0.046, depth * 0.9);
    for (let i = 0; i < teethCount; i++) {
      const angle = (i / teethCount) * Math.PI * 2;
      const tooth = new THREE.Mesh(toothGeo, matWatchGear);
      tooth.position.set(
        Math.cos(angle) * (radius + 0.015),
        Math.sin(angle) * (radius + 0.015),
        0
      );
      tooth.rotation.z = angle;
      addInkOutline(tooth, 1.12);
      gearGroup.add(tooth);
    }

    const plateGeo = new THREE.CircleGeometry(radius * 0.78, 24);
    const frontPlate = new THREE.Mesh(plateGeo, frontMat);
    frontPlate.position.set(0, 0, depth * 0.52);
    gearGroup.add(frontPlate);

    const backPlate = new THREE.Mesh(plateGeo, backMat);
    backPlate.rotation.y = Math.PI;
    backPlate.position.set(0, 0, -depth * 0.52);
    gearGroup.add(backPlate);

    return gearGroup;
  };

  // -------- WATCH ASSEMBLY (Upper Purple Dial + Bottom Hinged Lid in Fingers!) --------
  const watchRoot = new THREE.Group();
  watchRoot.position.set(0, 0.06, -0.02);
  watchHandPivot.add(watchRoot);

  // 1. UPPER WATCH DISC (The main glowing purple dial facing camera cleanly in over-the-shoulder!)
  const dialTexture = createWatchDialTexture();
  const matDialGlow = new THREE.MeshBasicMaterial({ map: dialTexture });

  const watchUpperDial = createGearRimDisc(0.135, 0.032, 14, matDialGlow);
  watchUpperDial.position.set(0, 0.14, 0);
  watchRoot.add(watchUpperDial);

  // Crown ring on very top of the watch
  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 8, 16), matWatchGear);
  crownRing.position.set(0, 0.30, 0);
  watchRoot.add(crownRing);

  // Live 3D Clock Hands attached onto the purple dial face
  const handsPivot = new THREE.Group();
  handsPivot.position.set(0, 0.14, 0.022);
  watchRoot.add(handsPivot);

  const hourHandPivot = new THREE.Group();
  const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.013, 0.06, 0.008), matCoat);
  hourHand.position.set(0, 0.026, 0);
  hourHandPivot.add(hourHand);
  handsPivot.add(hourHandPivot);

  const minHandPivot = new THREE.Group();
  const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.088, 0.008), matCoat);
  minHand.position.set(0, 0.04, 0.002);
  minHandPivot.add(minHand);
  handsPivot.add(minHandPivot);

  const secHandPivot = new THREE.Group();
  const secHand = new THREE.Mesh(
    new THREE.BoxGeometry(0.006, 0.095, 0.008),
    new THREE.MeshBasicMaterial({ color: 0xffe600 })
  );
  secHand.position.set(0, 0.042, 0.004);
  secHandPivot.add(secHand);
  handsPivot.add(secHandPivot);

  // 2. LOWER HINGED GEAR COVER (Swings DOWN & FORWARD on hinge when open, cradled by white fingers!)
  const watchLowerHinge = new THREE.Group();
  watchLowerHinge.position.set(0, 0, 0);
  watchRoot.add(watchLowerHinge);

  const watchLowerCover = createGearRimDisc(0.14, 0.032, 14, matMirrorPlate);
  watchLowerCover.position.set(0, -0.145, 0);
  watchLowerHinge.add(watchLowerCover);

  // White Gloved Fingers gripping the lower gear cradle cleanly!
  const glovePalm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.11), matGlove);
  glovePalm.position.set(0, -0.16, -0.06);
  addInkOutline(glovePalm, 1.12);
  watchLowerHinge.add(glovePalm);

  const fingerGeo = new THREE.CapsuleGeometry(0.022, 0.065, 4, 6);
  const fingerOffsets = [
    [-0.135, -0.11, 0.015, 0.25, 0, -0.75], // left top finger gripping rim
    [-0.145, -0.17, 0.01, 0.15, 0, -1.1],   // left middle finger gripping rim
    [-0.11, -0.23, 0.01, 0.1, 0, -0.8],     // left lower finger
    [0.14, -0.12, 0.015, 0.2, 0, 0.8]       // right thumb gripping rim
  ];
  fingerOffsets.forEach(([fx, fy, fz, rx, ry, rz]) => {
    const finger = new THREE.Mesh(fingerGeo, matGlove);
    finger.position.set(fx, fy, fz);
    finger.rotation.set(rx, ry, rz);
    addInkOutline(finger, 1.15);
    watchLowerHinge.add(finger);
  });

  // Setup Camera
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);

  /**
   * Animates the camera flight (0 = 3rd-person standing view, 1 = over-the-shoulder watch close-up).
   */
  const update = (t, openProgress = 0, mouseX = 0, mouseY = 0) => {
    const p = Math.max(0, Math.min(1, openProgress));
    const easeP = 1 - Math.pow(1 - p, 3);

    // Keep back toward +Z camera; slight negative Y rotation turns his left shoulder back toward camera
    // and places his raised right arm + gear watch cleanly into the center foreground!
    const swayAmt = 1 - easeP * 0.75;
    character.position.y = Math.sin(t * 2.4) * 0.02 * swayAmt;
    character.rotation.y = THREE.MathUtils.lerp(
      Math.sin(t * 1.1) * 0.08 + mouseX * 0.1,
      -0.42 + mouseX * 0.025,
      easeP
    );

    packGroup.position.y = THREE.MathUtils.lerp(0.28, 0.12, easeP) + Math.sin(t * 3.1) * 0.014;
    leftArmPivot.rotation.z = Math.sin(t * 2.4) * 0.04;

    // Right arm lifts watch cleanly up into dead center foreground
    rightArmPivot.rotation.x = THREE.MathUtils.lerp(-0.22, -1.52, easeP);
    rightArmPivot.rotation.z = THREE.MathUtils.lerp(0.28, 0.18, easeP);
    rightArmPivot.rotation.y = THREE.MathUtils.lerp(-0.1, 0.36, easeP);

    // Wrist faces dial cleanly toward camera
    watchHandPivot.rotation.x = THREE.MathUtils.lerp(0.1, 1.25, easeP);
    watchHandPivot.rotation.y = THREE.MathUtils.lerp(-0.15, -0.32 + mouseX * 0.05, easeP);
    watchHandPivot.rotation.z = THREE.MathUtils.lerp(0, 0.12 + mouseY * 0.04, easeP);

    // Crisp scale so both hinged discs & gloved fingers fit completely inside the frame
    watchRoot.scale.setScalar(THREE.MathUtils.lerp(1.15, 1.05, easeP));

    // Hinged lid: folded closed when idle -> flipped OPEN downward toward camera!
    watchLowerHinge.rotation.x = THREE.MathUtils.lerp(Math.PI - 0.12, -1.02, easeP);

    // Sync purple clock glow
    const watchWorldPos = new THREE.Vector3();
    watchUpperDial.getWorldPosition(watchWorldPos);
    watchGlowLight.position.copy(watchWorldPos).add(new THREE.Vector3(0, 0, 0.45));
    watchGlowLight.intensity = THREE.MathUtils.lerp(1.0, 3.2, easeP);

    // Live wall clock + transition fast-spin
    const now = new Date();
    const secs = now.getSeconds() + now.getMilliseconds() / 1000;
    const mins = now.getMinutes() + secs / 60;
    const hrs = (now.getHours() % 12) + mins / 60;

    const spinBoost = Math.sin(p * Math.PI) * 6.5;
    secHandPivot.rotation.z = -(secs / 60) * Math.PI * 2 - spinBoost;
    minHandPivot.rotation.z = -(mins / 60) * Math.PI * 2 - spinBoost * 0.3;
    hourHandPivot.rotation.z = -(hrs / 12) * Math.PI * 2;

    // Camera Flight:
    // End (p=1): Pans lookEnd.x right -> moves hood cleanly to left (0..34%) and centers the open watch at ~38-53% X!
    const camPosStart = new THREE.Vector3(0.36, 1.28, 3.05);
    const camPosEnd = new THREE.Vector3(-0.46, 1.62, 1.72);
    camera.position.lerpVectors(camPosStart, camPosEnd, easeP);

    const lookStart = new THREE.Vector3(0.06, 1.0, 0.0);
    const lookEnd = new THREE.Vector3(0.76, 1.23, -0.35);
    const lookTarget = new THREE.Vector3().lerpVectors(lookStart, lookEnd, easeP);

    lookTarget.x += mouseX * 0.02 * easeP;
    lookTarget.y -= mouseY * 0.02 * easeP;
    camera.lookAt(lookTarget);

    // Dutch camera roll matching the slanted Persona 5 over-the-shoulder shot
    camera.rotation.z += THREE.MathUtils.lerp(0, -0.15, easeP);
  };

  /**
   * Idle main-screen widget pose: full upper/lower character + clearly outstretched ticking gear watch!
   */
  const updateIdleWidget = (t, isHovered = false) => {
    const hoverLift = isHovered ? 1 : 0;

    character.position.y = Math.sin(t * 2.5) * 0.022 + hoverLift * 0.03;
    // Dynamic 3/4 view showing hood stitches, purple creature pack, and openable gear stopwatch cleanly out to the right!
    character.rotation.y = 0.62 + Math.sin(t * 1.3) * 0.07 + (isHovered ? 0.14 : 0);

    packGroup.position.y = 0.34 + Math.sin(t * 3.1) * 0.018;
    leftArmPivot.rotation.z = Math.sin(t * 2.5) * 0.05;

    // Hold stopwatch out cleanly to his side/front so its cog silhouette & purple dial catch the user's eye!
    rightArmPivot.rotation.x = THREE.MathUtils.lerp(-0.45, -0.88, hoverLift);
    rightArmPivot.rotation.z = THREE.MathUtils.lerp(0.45, 0.6, hoverLift) + Math.sin(t * 2.5) * 0.04;
    rightArmPivot.rotation.y = -0.35;

    watchHandPivot.rotation.x = 0.25;
    watchHandPivot.rotation.y = -0.25;
    watchHandPivot.rotation.z = Math.sin(t * 3) * 0.06;

    // Slightly cracked open on hover to tease the purple clock!
    watchLowerHinge.rotation.x = isHovered ? -0.95 : -2.25;

    const watchWorldPos = new THREE.Vector3();
    watchUpperDial.getWorldPosition(watchWorldPos);
    watchGlowLight.position.copy(watchWorldPos).add(new THREE.Vector3(0, 0, 0.35));
    watchGlowLight.intensity = isHovered ? 3.5 : 1.7;

    const now = new Date();
    const secs = now.getSeconds() + now.getMilliseconds() / 1000;
    secHandPivot.rotation.z = -(secs / 60) * Math.PI * 2;
    minHandPivot.rotation.z = -(now.getMinutes() / 60) * Math.PI * 2;

    camera.position.set(0.32, 1.24, 2.55);
    camera.lookAt(0.08, 0.94, 0.0);
  };

  return {
    scene,
    camera,
    update,
    updateIdleWidget,
    dispose: () => {
      gradientMap.dispose();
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
