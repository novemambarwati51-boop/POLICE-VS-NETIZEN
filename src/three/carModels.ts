import * as THREE from 'three';

export interface SportsCarRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Object3D[];
  frontWheels: THREE.Object3D[];
  nitroFlames: THREE.Mesh[];
  paintMaterial: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

export interface PoliceCarRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Object3D[];
  redBeacon: THREE.Mesh;
  blueBeacon: THREE.Mesh;
  beaconLight: THREE.PointLight | null;
  dispose: () => void;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 128, 12, 64, 128, 62);
  grad.addColorStop(0, 'rgba(5, 10, 20, 0.72)');
  grad.addColorStop(0.55, 'rgba(5, 10, 20, 0.36)');
  grad.addColorStop(1, 'rgba(5, 10, 20, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPoliceDecalTexture(text: string, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 512, 192);

  // Blue and gold police stripes
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(0, 0, 512, 32);
  ctx.fillRect(0, 160, 512, 32);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 32, 512, 8);
  ctx.fillRect(0, 152, 512, 8);

  // POLISI text
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 72px Outfit, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildWheel(
  radius: number,
  width: number,
  rimColor: number,
  caliperColor: number,
  isFront: boolean
): THREE.Group {
  const wheelPivot = new THREE.Group();
  const spinGroup = new THREE.Group();
  spinGroup.name = 'spin';

  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 24);
  tireGeo.rotateZ(Math.PI / 2);
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.88,
    metalness: 0.08,
  });
  const tire = new THREE.Mesh(tireGeo, tireMat);
  tire.castShadow = true;
  spinGroup.add(tire);

  const rimGeo = new THREE.CylinderGeometry(radius * 0.64, radius * 0.64, width + 0.02, 16);
  rimGeo.rotateZ(Math.PI / 2);
  const rimMat = new THREE.MeshStandardMaterial({
    color: rimColor,
    roughness: 0.22,
    metalness: 0.9,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  spinGroup.add(rim);

  // Spokes for clear rotational motion
  const spokeGeo = new THREE.BoxGeometry(width + 0.03, radius * 1.12, 0.055);
  const spokeMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.35,
    metalness: 0.85,
  });
  for (let i = 0; i < 3; i++) {
    const spoke = new THREE.Mesh(spokeGeo, spokeMat);
    spoke.rotation.x = (i * Math.PI) / 3;
    spinGroup.add(spoke);
  }

  // Brake caliper accent
  const caliperGeo = new THREE.BoxGeometry(width * 0.5, radius * 0.38, radius * 0.32);
  const caliperMat = new THREE.MeshStandardMaterial({
    color: caliperColor,
    roughness: 0.35,
    metalness: 0.4,
  });
  const caliper = new THREE.Mesh(caliperGeo, caliperMat);
  caliper.position.set(0, 0.05, isFront ? 0.12 : -0.12);
  wheelPivot.add(caliper);
  wheelPivot.add(spinGroup);

  return wheelPivot;
}

export function createSportsCar(maxAnisotropy = 4): SportsCarRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  // 1. Ground contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  materials.push(shadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.65, 5.1);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  group.add(shadowMesh);

  // Materials
  const paintMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xdc2626,
    metalness: 0.65,
    roughness: 0.22,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    metalness: 0.25,
    roughness: 0.62,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.1,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.3,
    metalness: 0.2,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.95,
    roughness: 0.14,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff3c4,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xff1e38,
    emissive: 0xff1e38,
    emissiveIntensity: 2.6,
    roughness: 0.2,
  });
  materials.push(
    paintMaterial,
    carbonMat,
    glassMat,
    stripeMat,
    chromeMat,
    headlightMat,
    taillightMat
  );

  // 2. Sculpted main sports coupe body (ExtrudeGeometry along X, extruded to width)
  // Profile in (Z, Y) where -Z is front, +Z is rear
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.15, 0.28); // front bumper tip
  bodyShape.lineTo(-2.08, 0.56); // front nose
  bodyShape.lineTo(-1.15, 0.78); // sloped hood
  bodyShape.lineTo(-0.55, 0.85); // base of windshield
  bodyShape.lineTo(1.85, 0.9); // rear deck
  bodyShape.lineTo(2.12, 0.72); // rear fascia top
  bodyShape.lineTo(2.1, 0.28); // rear diffuser bottom
  bodyShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.84,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  // ExtrudeGeometry extrudes along +Z, our shape X = world Z, shape Y = world Y
  bodyGeo.rotateY(-Math.PI / 2);
  bodyGeo.translate(0.92, 0, 0);
  bodyGeo.computeVertexNormals();
  geometries.push(bodyGeo);

  const chassis = new THREE.Mesh(bodyGeo, paintMaterial);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  bodyGroup.add(chassis);

  // 3. Carbon front splitter, side skirts & rear diffuser
  const splitterGeo = new THREE.BoxGeometry(2.04, 0.11, 4.38);
  geometries.push(splitterGeo);
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, 0.24, 0);
  splitter.castShadow = true;
  bodyGroup.add(splitter);

  // 4. Aerodynamic cabin greenhouse (ExtrudeGeometry)
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-0.78, 0.76);
  cabinShape.lineTo(-0.22, 1.24);
  cabinShape.lineTo(0.86, 1.23);
  cabinShape.lineTo(1.52, 0.84);
  cabinShape.closePath();

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.44,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  cabinGeo.rotateY(-Math.PI / 2);
  cabinGeo.translate(0.72, 0, 0);
  cabinGeo.computeVertexNormals();
  geometries.push(cabinGeo);

  const cabin = new THREE.Mesh(cabinGeo, glassMat);
  cabin.castShadow = true;
  bodyGroup.add(cabin);

  // Roof paint cap
  const roofCapGeo = new THREE.BoxGeometry(1.3, 0.06, 1.05);
  geometries.push(roofCapGeo);
  const roofCap = new THREE.Mesh(roofCapGeo, paintMaterial);
  roofCap.position.set(0, 1.27, 0.3);
  bodyGroup.add(roofCap);

  // 5. Dual racing stripes on hood & rear deck
  const stripeGeo = new THREE.BoxGeometry(0.16, 0.025, 1.15);
  geometries.push(stripeGeo);
  [-0.16, 0.16].forEach((sx) => {
    const hoodStripe = new THREE.Mesh(stripeGeo, stripeMat);
    hoodStripe.position.set(sx, 0.72, -1.42);
    hoodStripe.rotation.x = 0.2;
    bodyGroup.add(hoodStripe);

    const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 1.02), stripeMat);
    roofStripe.position.set(sx, 1.305, 0.3);
    bodyGroup.add(roofStripe);
  });

  // 6. GT Rear Wing Spoiler
  const wingBladeGeo = new THREE.BoxGeometry(1.94, 0.07, 0.38);
  const wingStrutGeo = new THREE.BoxGeometry(0.08, 0.34, 0.18);
  const wingTipGeo = new THREE.BoxGeometry(0.06, 0.2, 0.44);
  geometries.push(wingBladeGeo, wingStrutGeo, wingTipGeo);

  const wingBlade = new THREE.Mesh(wingBladeGeo, carbonMat);
  wingBlade.position.set(0, 1.24, 1.98);
  wingBlade.rotation.x = 0.12;
  wingBlade.castShadow = true;
  bodyGroup.add(wingBlade);

  [-0.56, 0.56].forEach((wx) => {
    const strut = new THREE.Mesh(wingStrutGeo, carbonMat);
    strut.position.set(wx, 1.06, 1.95);
    bodyGroup.add(strut);
  });
  [-0.97, 0.97].forEach((tx) => {
    const tip = new THREE.Mesh(wingTipGeo, paintMaterial);
    tip.position.set(tx, 1.24, 1.98);
    bodyGroup.add(tip);
  });

  // 7. Side mirrors
  const mirrorGeo = new THREE.BoxGeometry(0.22, 0.1, 0.14);
  geometries.push(mirrorGeo);
  [-1.02, 1.02].forEach((mx) => {
    const mirror = new THREE.Mesh(mirrorGeo, paintMaterial);
    mirror.position.set(mx, 0.92, -0.58);
    bodyGroup.add(mirror);
  });

  // 8. Headlights & LED Taillight bar
  const hlGeo = new THREE.BoxGeometry(0.36, 0.12, 0.1);
  geometries.push(hlGeo);
  [-0.64, 0.64].forEach((hx) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(hx, 0.52, -2.14);
    bodyGroup.add(hl);
  });

  const tlBarGeo = new THREE.BoxGeometry(1.68, 0.11, 0.09);
  geometries.push(tlBarGeo);
  const tlBar = new THREE.Mesh(tlBarGeo, taillightMat);
  tlBar.position.set(0, 0.72, 2.13);
  bodyGroup.add(tlBar);

  // 9. Dual Chrome Exhausts + Nitro Flames
  const exhaustGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.24, 12);
  exhaustGeo.rotateX(Math.PI / 2);
  const flameGeo = new THREE.ConeGeometry(0.11, 0.85, 12);
  flameGeo.rotateX(Math.PI / 2);
  flameGeo.translate(0, 0, 0.42);
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  geometries.push(exhaustGeo, flameGeo);
  materials.push(flameMat);

  const nitroFlames: THREE.Mesh[] = [];
  [-0.45, 0.45].forEach((ex) => {
    const pipe = new THREE.Mesh(exhaustGeo, chromeMat);
    pipe.position.set(ex, 0.3, 2.16);
    bodyGroup.add(pipe);

    const flame = new THREE.Mesh(flameGeo, flameMat);
    flame.position.set(ex, 0.3, 2.25);
    flame.scale.set(0.4, 0.4, 0.2);
    flame.visible = false;
    bodyGroup.add(flame);
    nitroFlames.push(flame);
  });

  // 10. Four wheels
  const wheels: THREE.Object3D[] = [];
  const frontWheels: THREE.Object3D[] = [];
  const wheelPositions: Array<[number, number, number, boolean]> = [
    [-0.94, 0.36, -1.36, true],
    [0.94, 0.36, -1.36, true],
    [-0.94, 0.36, 1.36, false],
    [0.94, 0.36, 1.36, false],
  ];
  wheelPositions.forEach(([wx, wy, wz, isFront]) => {
    const w = buildWheel(0.36, 0.28, 0xe2e8f0, 0xef4444, isFront);
    w.position.set(wx, wy, wz);
    group.add(w);
    const spin = w.getObjectByName('spin');
    if (spin) wheels.push(spin);
    if (isFront) frontWheels.push(w);
  });

  // Silence unused param lint if needed
  void maxAnisotropy;

  return {
    group,
    bodyGroup,
    wheels,
    frontWheels,
    nitroFlames,
    paintMaterial,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createPoliceCar(
  maxAnisotropy = 4,
  enablePointLight = true
): PoliceCarRig {
  const group = new THREE.Group();
  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  // 1. Contact shadow
  const shadowTex = createContactShadowTexture();
  textures.push(shadowTex);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  materials.push(shadowMat);
  const shadowGeo = new THREE.PlaneGeometry(2.65, 5.2);
  geometries.push(shadowGeo);
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.025;
  group.add(shadowMesh);

  // Materials
  const navyMat = new THREE.MeshPhysicalMaterial({
    color: 0x172554,
    metalness: 0.55,
    roughness: 0.25,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const whiteMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    metalness: 0.2,
    roughness: 0.24,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });
  const decalTex = createPoliceDecalTexture('POLISI', maxAnisotropy);
  textures.push(decalTex);
  const decalMat = new THREE.MeshStandardMaterial({
    map: decalTex,
    roughness: 0.3,
    metalness: 0.15,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.85,
    roughness: 0.34,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.15,
    roughness: 0.06,
    clearcoat: 1.0,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 2.3,
    roughness: 0.15,
  });
  const taillightMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });
  const redBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xff2244,
    emissive: 0xff1133,
    emissiveIntensity: 3.2,
    roughness: 0.15,
  });
  const blueBeaconMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x0088ff,
    emissiveIntensity: 3.2,
    roughness: 0.15,
  });
  materials.push(
    navyMat,
    whiteMat,
    decalMat,
    steelMat,
    glassMat,
    headlightMat,
    taillightMat,
    redBeaconMat,
    blueBeaconMat
  );

  // 2. Police Interceptor Sedan Body
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.18, 0.3);
  bodyShape.lineTo(-2.12, 0.72);
  bodyShape.lineTo(-1.05, 0.88);
  bodyShape.lineTo(1.92, 0.92);
  bodyShape.lineTo(2.14, 0.78);
  bodyShape.lineTo(2.12, 0.3);
  bodyShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.86,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 3,
  });
  bodyGeo.rotateY(-Math.PI / 2);
  bodyGeo.translate(0.93, 0, 0);
  bodyGeo.computeVertexNormals();
  geometries.push(bodyGeo);

  const chassis = new THREE.Mesh(bodyGeo, navyMat);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  bodyGroup.add(chassis);

  // White doors & hood insert
  const doorBlockGeo = new THREE.BoxGeometry(1.98, 0.52, 1.55);
  geometries.push(doorBlockGeo);
  const doorBlock = new THREE.Mesh(doorBlockGeo, whiteMat);
  doorBlock.position.set(0, 0.62, 0.1);
  bodyGroup.add(doorBlock);

  // POLISI side decals
  const sideDecalGeo = new THREE.PlaneGeometry(1.38, 0.44);
  geometries.push(sideDecalGeo);
  const leftDecal = new THREE.Mesh(sideDecalGeo, decalMat);
  leftDecal.rotation.y = -Math.PI / 2;
  leftDecal.position.set(-1.005, 0.62, 0.1);
  bodyGroup.add(leftDecal);

  const rightDecal = new THREE.Mesh(sideDecalGeo, decalMat);
  rightDecal.rotation.y = Math.PI / 2;
  rightDecal.position.set(1.005, 0.62, 0.1);
  bodyGroup.add(rightDecal);

  // Hood POLISI decal
  const hoodDecalGeo = new THREE.PlaneGeometry(1.25, 0.55);
  geometries.push(hoodDecalGeo);
  const hoodDecal = new THREE.Mesh(hoodDecalGeo, decalMat);
  hoodDecal.rotation.x = -Math.PI / 2 + 0.14;
  hoodDecal.position.set(0, 0.89, -1.48);
  bodyGroup.add(hoodDecal);

  // 3. Cabin & white police roof
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-0.82, 0.86);
  cabinShape.lineTo(-0.36, 1.38);
  cabinShape.lineTo(0.86, 1.38);
  cabinShape.lineTo(1.42, 0.9);
  cabinShape.closePath();

  const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
    depth: 1.48,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  cabinGeo.rotateY(-Math.PI / 2);
  cabinGeo.translate(0.74, 0, 0);
  cabinGeo.computeVertexNormals();
  geometries.push(cabinGeo);

  const cabin = new THREE.Mesh(cabinGeo, glassMat);
  cabin.castShadow = true;
  bodyGroup.add(cabin);

  const roofGeo = new THREE.BoxGeometry(1.38, 0.07, 1.15);
  geometries.push(roofGeo);
  const roof = new THREE.Mesh(roofGeo, whiteMat);
  roof.position.set(0, 1.4, 0.25);
  bodyGroup.add(roof);

  // 4. Heavy front Push-Bar (Bull-Bar)
  const pushBarGroup = new THREE.Group();
  const barVGeo = new THREE.BoxGeometry(0.1, 0.44, 0.12);
  const barHGeo = new THREE.BoxGeometry(1.3, 0.08, 0.1);
  geometries.push(barVGeo, barHGeo);
  [-0.5, 0.5].forEach((bx) => {
    const post = new THREE.Mesh(barVGeo, steelMat);
    post.position.set(bx, 0.52, -2.26);
    pushBarGroup.add(post);
  });
  [0.44, 0.66].forEach((by) => {
    const rail = new THREE.Mesh(barHGeo, steelMat);
    rail.position.set(0, by, -2.28);
    pushBarGroup.add(rail);
  });
  bodyGroup.add(pushBarGroup);

  // 5. Roof Siren Lightbar (Red + Center White + Blue)
  const barBaseGeo = new THREE.BoxGeometry(1.24, 0.08, 0.28);
  const podGeo = new THREE.BoxGeometry(0.46, 0.14, 0.24);
  const centerPodGeo = new THREE.BoxGeometry(0.24, 0.13, 0.24);
  geometries.push(barBaseGeo, podGeo, centerPodGeo);

  const barBase = new THREE.Mesh(barBaseGeo, steelMat);
  barBase.position.set(0, 1.47, 0.15);
  bodyGroup.add(barBase);

  const redBeacon = new THREE.Mesh(podGeo, redBeaconMat);
  redBeacon.position.set(-0.36, 1.54, 0.15);
  bodyGroup.add(redBeacon);

  const centerBeacon = new THREE.Mesh(centerPodGeo, whiteMat);
  centerBeacon.position.set(0, 1.54, 0.15);
  bodyGroup.add(centerBeacon);

  const blueBeacon = new THREE.Mesh(podGeo, blueBeaconMat);
  blueBeacon.position.set(0.36, 1.54, 0.15);
  bodyGroup.add(blueBeacon);

  let beaconLight: THREE.PointLight | null = null;
  if (enablePointLight) {
    beaconLight = new THREE.PointLight(0x3b82f6, 3.2, 12, 2);
    beaconLight.position.set(0, 1.9, 0.15);
    bodyGroup.add(beaconLight);
  }

  // 6. Headlights & Taillights
  const hlGeo = new THREE.BoxGeometry(0.38, 0.14, 0.09);
  geometries.push(hlGeo);
  [-0.68, 0.68].forEach((hx) => {
    const hl = new THREE.Mesh(hlGeo, headlightMat);
    hl.position.set(hx, 0.64, -2.18);
    bodyGroup.add(hl);

    const tl = new THREE.Mesh(hlGeo, taillightMat);
    tl.position.set(hx, 0.68, 2.16);
    bodyGroup.add(tl);
  });

  // 7. Four Police Wheels
  const wheels: THREE.Object3D[] = [];
  const wheelPositions: Array<[number, number, number, boolean]> = [
    [-0.95, 0.36, -1.38, true],
    [0.95, 0.36, -1.38, true],
    [-0.95, 0.36, 1.38, false],
    [0.95, 0.36, 1.38, false],
  ];
  wheelPositions.forEach(([wx, wy, wz, isFront]) => {
    const w = buildWheel(0.36, 0.28, 0xcbd5e1, 0x1d4ed8, isFront);
    w.position.set(wx, wy, wz);
    group.add(w);
    const spin = w.getObjectByName('spin');
    if (spin) wheels.push(spin);
  });

  return {
    group,
    bodyGroup,
    wheels,
    redBeacon,
    blueBeacon,
    beaconLight,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
