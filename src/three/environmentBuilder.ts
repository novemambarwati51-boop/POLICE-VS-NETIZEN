import * as THREE from 'three';

export interface HighwayEnvironment {
  group: THREE.Group;
  scrollables: THREE.Object3D[];
  roadTexture: THREE.CanvasTexture;
  segmentLength: number;
  segmentCount: number;
  updateScroll: (distanceDelta: number) => void;
  dispose: () => void;
}

export interface MysteryBoxVisual {
  group: THREE.Group;
  cube: THREE.Mesh;
  ring: THREE.Mesh;
}

function createRoadTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Asphalt base
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = 40 + Math.floor(Math.random() * 30);
    ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 18})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer shoulder yellow/amber stripes
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(18, 0, 12, 512);
  ctx.fillRect(482, 0, 12, 512);

  // Subtle tire wear tracks on 3 lanes
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  [98, 256, 414].forEach((cx) => {
    ctx.fillRect(cx - 26, 0, 16, 512);
    ctx.fillRect(cx + 10, 0, 16, 512);
  });

  // White dashed lane dividers (3 lanes => 2 inner dividers at 1/3 and 2/3)
  ctx.fillStyle = '#f8fafc';
  const divX1 = Math.round(512 * 0.34);
  const divX2 = Math.round(512 * 0.66);
  for (let y = 16; y < 512; y += 128) {
    ctx.fillRect(divX1 - 5, y, 10, 74);
    ctx.fillRect(divX2 - 5, y, 10, 74);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createBuildingFacadeTexture(
  baseColor: string,
  windowLitColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 128, 256);

  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 4; col++) {
      const lit = (row + col) % 3 !== 0;
      ctx.fillStyle = lit ? windowLitColor : '#1e293b';
      ctx.fillRect(10 + col * 28, 10 + row * 20, 18, 12);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createQuestionCubeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Rich golden gradient
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.45, '#f59e0b');
  grad.addColorStop(1, '#b45309');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Crisp inner border
  ctx.strokeStyle = '#fef9c3';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 228, 228);

  // Bold Question Mark
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 10;
  ctx.font = '900 165px Outfit, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('?', 128, 136);
  ctx.fillText('?', 128, 136);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function buildHighwayEnvironment(maxAnisotropy = 4): HighwayEnvironment {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  // 1. Wide grassy ground plane beyond highway so nothing floats in void
  const groundGeo = new THREE.PlaneGeometry(320, 320);
  geometries.push(groundGeo);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x3f8f4e,
    roughness: 0.92,
    metalness: 0.0,
  });
  materials.push(groundMat);
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  group.add(ground);

  // 2. Main 3-lane highway deck (width = 11.4m, lane centers at -3.4, 0, +3.4)
  const roadTex = createRoadTexture(maxAnisotropy);
  textures.push(roadTex);
  const roadGeo = new THREE.PlaneGeometry(11.4, 280);
  geometries.push(roadGeo);
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.72,
    metalness: 0.08,
  });
  materials.push(roadMat);
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, -60);
  road.receiveShadow = true;
  group.add(road);

  // Sidewalks / curbs
  const curbGeo = new THREE.BoxGeometry(1.1, 0.22, 280);
  geometries.push(curbGeo);
  const curbMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.85,
  });
  materials.push(curbMat);
  [-6.25, 6.25].forEach((cx) => {
    const curb = new THREE.Mesh(curbGeo, curbMat);
    curb.position.set(cx, 0.08, -60);
    curb.receiveShadow = true;
    group.add(curb);
  });

  // 3. Scrolling Roadside Segments (Guardrail posts, trees, streetlamps, city buildings)
  const segmentLength = 24;
  const segmentCount = 10;
  const scrollables: THREE.Object3D[] = [];

  const railMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    metalness: 0.75,
    roughness: 0.35,
  });
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.6,
    roughness: 0.45,
  });
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.9,
  });
  const foliageMat1 = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.82,
  });
  const foliageMat2 = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    roughness: 0.8,
  });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfde047,
    emissiveIntensity: 1.5,
  });

  const facadeTexA = createBuildingFacadeTexture('#64748b', '#bae6fd', maxAnisotropy);
  const facadeTexB = createBuildingFacadeTexture('#475569', '#fde68a', maxAnisotropy);
  const facadeTexC = createBuildingFacadeTexture('#3b82f6', '#e0f2fe', maxAnisotropy);
  textures.push(facadeTexA, facadeTexB, facadeTexC);

  const buildingMats = [
    new THREE.MeshStandardMaterial({ map: facadeTexA, roughness: 0.5, metalness: 0.25 }),
    new THREE.MeshStandardMaterial({ map: facadeTexB, roughness: 0.55, metalness: 0.2 }),
    new THREE.MeshStandardMaterial({ map: facadeTexC, roughness: 0.35, metalness: 0.4 }),
  ];
  materials.push(railMat, postMat, trunkMat, foliageMat1, foliageMat2, lampGlowMat, ...buildingMats);

  const railGeo = new THREE.BoxGeometry(0.14, 0.34, segmentLength + 0.2);
  const postGeo = new THREE.BoxGeometry(0.18, 0.9, 0.18);
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.3, 2.2, 8);
  const crownGeo1 = new THREE.DodecahedronGeometry(1.45, 1);
  const crownGeo2 = new THREE.DodecahedronGeometry(1.1, 1);
  const lampPoleGeo = new THREE.CylinderGeometry(0.1, 0.14, 6.2, 8);
  const lampArmGeo = new THREE.BoxGeometry(1.8, 0.1, 0.12);
  const lampHeadGeo = new THREE.BoxGeometry(0.6, 0.14, 0.28);
  const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
  geometries.push(
    railGeo,
    postGeo,
    trunkGeo,
    crownGeo1,
    crownGeo2,
    lampPoleGeo,
    lampArmGeo,
    lampHeadGeo,
    buildingGeo
  );

  for (let i = 0; i < segmentCount; i++) {
    const seg = new THREE.Group();
    seg.position.z = 24 - i * segmentLength;

    // Left & Right Guardrails + Posts
    [-5.85, 5.85].forEach((rx) => {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(rx, 0.68, 0);
      seg.add(rail);

      [-8, 0, 8].forEach((pz) => {
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(rx, 0.45, pz);
        seg.add(post);
      });
    });

    // Trees on both sides
    [-8.4, 8.4].forEach((tx, sideIdx) => {
      [-6, 6].forEach((tz, tIdx) => {
        const tree = new THREE.Group();
        const jitterX = ((i + sideIdx + tIdx) % 3) * 0.55 - 0.5;
        tree.position.set(tx + (tx < 0 ? -jitterX : jitterX), 0, tz);

        const trunk = new THREE.Mesh(trunkGeo, trunkMat);
        trunk.position.y = 1.1;
        trunk.castShadow = true;
        tree.add(trunk);

        const crown1 = new THREE.Mesh(crownGeo1, (i + tIdx) % 2 === 0 ? foliageMat1 : foliageMat2);
        crown1.position.y = 2.85;
        crown1.castShadow = true;
        tree.add(crown1);

        const crown2 = new THREE.Mesh(crownGeo2, foliageMat2);
        crown2.position.set(0.3, 3.7, -0.2);
        tree.add(crown2);

        seg.add(tree);
      });
    });

    // Streetlamps
    [-6.6, 6.6].forEach((lx) => {
      const pole = new THREE.Mesh(lampPoleGeo, postMat);
      pole.position.set(lx, 3.1, 0);
      seg.add(pole);

      const arm = new THREE.Mesh(lampArmGeo, postMat);
      arm.position.set(lx < 0 ? lx + 0.85 : lx - 0.85, 6.1, 0);
      seg.add(arm);

      const head = new THREE.Mesh(lampHeadGeo, lampGlowMat);
      head.position.set(lx < 0 ? lx + 1.5 : lx - 1.5, 6.02, 0);
      seg.add(head);
    });

    // Urban City Skyline Towers flanking the boulevard
    [-19, 19].forEach((bx, sideIdx) => {
      for (let b = 0; b < 2; b++) {
        const h = 14 + ((i * 7 + b * 11 + sideIdx * 5) % 24);
        const w = 7 + ((i + b) % 4) * 1.4;
        const d = 8 + ((i * 3 + b) % 3) * 1.5;
        const mat = buildingMats[(i + b + sideIdx) % buildingMats.length];
        const bldg = new THREE.Mesh(buildingGeo, mat);
        bldg.scale.set(w, h, d);
        bldg.position.set(
          bx + (bx < 0 ? -b * 5.2 : b * 5.2),
          h / 2 - 0.1,
          b === 0 ? -5.5 : 6.5
        );
        seg.add(bldg);
      }
    });

    group.add(seg);
    scrollables.push(seg);
  }

  // 4. Stylized Distant Sunny Clouds
  const cloudGeo = new THREE.DodecahedronGeometry(3.2, 1);
  geometries.push(cloudGeo);
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.95,
    metalness: 0,
  });
  materials.push(cloudMat);
  for (let c = 0; c < 8; c++) {
    const cloud = new THREE.Group();
    cloud.position.set(-55 + c * 16, 26 + (c % 3) * 5, -95 - (c % 2) * 25);
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(cloudGeo, cloudMat);
      puff.position.set(p * 2.8 - 2.8, p === 1 ? 1.1 : 0, 0);
      puff.scale.setScalar(p === 1 ? 1.25 : 0.9);
      cloud.add(puff);
    }
    group.add(cloud);
  }

  const totalSpan = segmentLength * segmentCount;

  return {
    group,
    scrollables,
    roadTexture: roadTex,
    segmentLength,
    segmentCount,
    updateScroll: (distanceDelta: number) => {
      // Scroll road asphalt UV cleanly
      roadTex.offset.y -= (distanceDelta / 280) * roadTex.repeat.y;
      // Scroll roadside segments forward toward +Z, wrapping back to -Z
      for (const seg of scrollables) {
        seg.position.z += distanceDelta;
        if (seg.position.z > 32) {
          seg.position.z -= totalSpan;
        }
      }
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function createMysteryBoxPool(
  count: number,
  maxAnisotropy = 4
): { items: MysteryBoxVisual[]; dispose: () => void } {
  const tex = createQuestionCubeTexture(maxAnisotropy);
  const boxGeo = new THREE.BoxGeometry(1.45, 1.45, 1.45);
  const boxMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    metalness: 0.2,
  });
  const ringGeo = new THREE.RingGeometry(0.95, 1.25, 28);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.78,
  });

  const items: MysteryBoxVisual[] = [];
  for (let i = 0; i < count; i++) {
    const group = new THREE.Group();
    const cube = new THREE.Mesh(boxGeo, boxMat);
    cube.position.y = 1.15;
    cube.castShadow = true;
    group.add(cube);

    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    group.add(ring);

    group.visible = false;
    items.push({ group, cube, ring });
  }

  return {
    items,
    dispose: () => {
      boxGeo.dispose();
      boxMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      tex.dispose();
    },
  };
}

export function createTrafficCone(): { mesh: THREE.Group; dispose: () => void } {
  const g = new THREE.Group();
  const baseGeo = new THREE.BoxGeometry(0.75, 0.08, 0.75);
  const coneGeo = new THREE.ConeGeometry(0.28, 0.82, 16);
  const stripeGeo = new THREE.CylinderGeometry(0.145, 0.21, 0.2, 16, 1, true);

  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    roughness: 0.45,
    metalness: 0.05,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xffffff,
    emissiveIntensity: 0.15,
    roughness: 0.35,
  });

  const base = new THREE.Mesh(baseGeo, orangeMat);
  base.position.y = 0.04;
  g.add(base);

  const cone = new THREE.Mesh(coneGeo, orangeMat);
  cone.position.y = 0.46;
  cone.castShadow = true;
  g.add(cone);

  const stripe = new THREE.Mesh(stripeGeo, whiteMat);
  stripe.position.y = 0.48;
  g.add(stripe);

  return {
    mesh: g,
    dispose: () => {
      baseGeo.dispose();
      coneGeo.dispose();
      stripeGeo.dispose();
      orangeMat.dispose();
      whiteMat.dispose();
    },
  };
}
