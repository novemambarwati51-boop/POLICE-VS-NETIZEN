import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createPoliceCar, createSportsCar } from '../three/carModels';
import {
  buildHighwayEnvironment,
  createMysteryBoxPool,
  createTrafficCone,
} from '../three/environmentBuilder';
import {
  DifficultyLevel,
  GameResults,
  GameScreen,
  GameSettings,
  LiveHudState,
  MathQuestion,
} from '../types/game';
import { generateIntegerQuestion } from '../utils/mathGenerator';
import { soundEngine } from '../utils/soundEngine';

export interface GameControllerHandle {
  submitAnswer: (optionIndex: number) => void;
  togglePause: () => void;
  setTouchSteer: (dir: -1 | 0 | 1) => void;
  nudgeLane: (dir: -1 | 1) => void;
}

interface GameCanvas3DProps {
  screen: GameScreen;
  difficulty: DifficultyLevel;
  settings: GameSettings;
  runId: number;
  bestScore: number;
  onHudUpdate: (hud: LiveHudState) => void;
  onGameEnd: (results: GameResults) => void;
  controllerRef: React.MutableRefObject<GameControllerHandle | null>;
}

const LANE_X = [-3.4, 0, 3.4];
const ROAD_HALF_WIDTH = 4.35;
const TARGET_SECONDS = 90;

interface RoadInterceptor {
  rig: ReturnType<typeof createPoliceCar>;
  active: boolean;
  x: number;
  z: number;
  speedRel: number;
}

interface RoadCone {
  mesh: THREE.Group;
  dispose: () => void;
  active: boolean;
  x: number;
  z: number;
}

interface RoadBox {
  active: boolean;
  x: number;
  z: number;
  bobOffset: number;
}

interface SparkParticle {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  color: number;
}

export const GameCanvas3D: React.FC<GameCanvas3DProps> = ({
  screen,
  difficulty,
  settings,
  runId,
  bestScore,
  onHudUpdate,
  onGameEnd,
  controllerRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const screenRef = useRef<GameScreen>(screen);
  const difficultyRef = useRef<DifficultyLevel>(difficulty);
  const settingsRef = useRef<GameSettings>(settings);
  const bestScoreRef = useRef<number>(bestScore);
  const onHudUpdateRef = useRef(onHudUpdate);
  const onGameEndRef = useRef(onGameEnd);

  screenRef.current = screen;
  difficultyRef.current = difficulty;
  settingsRef.current = settings;
  bestScoreRef.current = bestScore;
  onHudUpdateRef.current = onHudUpdate;
  onGameEndRef.current = onGameEnd;

  // Mutable live game state accessed inside animation loop
  const gameRef = useRef({
    activeRunId: -1,
    ended: false,
    isPaused: false,
    elapsed: 0,
    score: 0,
    playerX: 0,
    playerTargetX: 0,
    playerVx: 0,
    playerSpeed: 128,
    policeSpeed: 112,
    policeDistance: 24,
    health: 3,
    maxHealth: 3,
    streak: 0,
    maxStreak: 0,
    topSpeed: 128,
    collisions: 0,
    questionsAnswered: 0,
    questionsCorrect: 0,
    activeQuestion: null as MathQuestion | null,
    lastFeedback: null as LiveHudState['lastFeedback'],
    boostTimer: 0,
    invulnTimer: 0,
    shakeTimer: 0,
    shakeIntensity: 0,
    boxSpawnTimer: 0.8,
    interceptorSpawnTimer: 2.4,
    coneSpawnTimer: 3.1,
    hudEmitTimer: 0,
    keys: { left: false, right: false },
    touchSteer: 0 as -1 | 0 | 1,
    lastOutcome: 'escaped' as 'escaped' | 'busted',
  });

  // Reset run state whenever a new gameplay run starts
  useEffect(() => {
    if (screen === 'playing' && gameRef.current.activeRunId !== runId) {
      const g = gameRef.current;
      g.activeRunId = runId;
      g.ended = false;
      g.isPaused = false;
      g.elapsed = 0;
      g.score = 0;
      g.playerX = 0;
      g.playerTargetX = 0;
      g.playerVx = 0;
      const basePlayer = difficulty === 'mudah' ? 128 : difficulty === 'sedang' ? 132 : 136;
      const basePolice = difficulty === 'mudah' ? 104 : difficulty === 'sedang' ? 114 : 122;
      g.playerSpeed = basePlayer;
      g.policeSpeed = basePolice;
      g.policeDistance = 26;
      g.health = 3;
      g.maxHealth = 3;
      g.streak = 0;
      g.maxStreak = 0;
      g.topSpeed = basePlayer;
      g.collisions = 0;
      g.questionsAnswered = 0;
      g.questionsCorrect = 0;
      g.activeQuestion = generateIntegerQuestion(difficulty);
      g.lastFeedback = null;
      g.boostTimer = 0;
      g.invulnTimer = 0;
      g.shakeTimer = 0;
      g.shakeIntensity = 0;
      g.boxSpawnTimer = 0.6;
      g.interceptorSpawnTimer = 2.0;
      g.coneSpawnTimer = 2.6;
      g.hudEmitTimer = 0;
      g.lastOutcome = 'escaped';

      onHudUpdateRef.current({
        score: 0,
        elapsedSeconds: 0,
        targetSeconds: TARGET_SECONDS,
        playerSpeedKmh: basePlayer,
        policeSpeedKmh: basePolice,
        policeDistanceM: 26,
        health: 3,
        maxHealth: 3,
        streak: 0,
        questionsAnswered: 0,
        questionsCorrect: 0,
        activeQuestion: g.activeQuestion,
        boxQueued: false,
        lastFeedback: null,
        collisionFlash: 0,
        boostTimer: 0,
        isPaused: false,
      });
    }
  }, [screen, runId, difficulty]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Software WebGL detection
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    // 2. Renderer setup
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    // 3. Scene, Sky & Fog
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x6bb8f7);
    scene.fog = new THREE.Fog(0x9bd2fc, 48, 155);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 4. Camera
    const camera = new THREE.PerspectiveCamera(
      58,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      240
    );
    camera.position.set(0, 5.2, 11.5);

    // 5. Three-Point Studio + Sun Lighting
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x3f6212, 0.9);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.85);
    sunLight.position.set(18, 32, 16);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 90;
      const d = 24;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.7);
    rimLight.position.set(-14, 10, -24);
    scene.add(rimLight);

    // 6. Environment & Hero Vehicles
    const env = buildHighwayEnvironment(maxAnisotropy);
    scene.add(env.group);

    const sportsCar = createSportsCar(maxAnisotropy);
    scene.add(sportsCar.group);

    const pursuerPolice = createPoliceCar(maxAnisotropy, !isSoftwareGl);
    scene.add(pursuerPolice.group);

    // Dashboard / Title cones
    const showcaseCones = [createTrafficCone(), createTrafficCone()];
    showcaseCones[0].mesh.position.set(-4.8, 0, -2.5);
    showcaseCones[1].mesh.position.set(4.8, 0, -2.5);
    scene.add(showcaseCones[0].mesh, showcaseCones[1].mesh);

    // 7. Gameplay Pools: Mystery Boxes, Road Police Interceptors, Traffic Cones, Sparks
    const BOX_COUNT = 6;
    const boxPool = createMysteryBoxPool(BOX_COUNT, maxAnisotropy);
    boxPool.items.forEach((b) => scene.add(b.group));
    const roadBoxes: RoadBox[] = boxPool.items.map(() => ({
      active: false,
      x: 0,
      z: -100,
      bobOffset: Math.random() * Math.PI * 2,
    }));

    const INTERCEPTOR_COUNT = 3;
    const interceptors: RoadInterceptor[] = [];
    for (let i = 0; i < INTERCEPTOR_COUNT; i++) {
      const rig = createPoliceCar(maxAnisotropy, false);
      rig.group.rotation.y = Math.PI; // Facing player (+Z) like storyboard!
      rig.group.visible = false;
      scene.add(rig.group);
      interceptors.push({ rig, active: false, x: 0, z: -120, speedRel: 12 });
    }

    const CONE_COUNT = 5;
    const roadCones: RoadCone[] = [];
    for (let i = 0; i < CONE_COUNT; i++) {
      const c = createTrafficCone();
      c.mesh.visible = false;
      scene.add(c.mesh);
      roadCones.push({ ...c, active: false, x: 0, z: -120 });
    }

    // Pooled 3D Spark Particles (InstancedMesh, zero GC in loop)
    const SPARK_COUNT = 48;
    const sparkGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, SPARK_COUNT);
    sparkMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    sparkMesh.frustumCulled = false;
    scene.add(sparkMesh);

    const sparks: SparkParticle[] = Array.from({ length: SPARK_COUNT }, () => ({
      active: false,
      x: 0,
      y: -10,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 0.5,
      color: 0xfacc15,
    }));

    const dummyObj = new THREE.Object3D();
    const tmpColor = new THREE.Color();

    function spawnSparks(x: number, y: number, z: number, colorHex: number, count = 14) {
      let spawned = 0;
      for (let i = 0; i < SPARK_COUNT && spawned < count; i++) {
        if (!sparks[i].active) {
          const s = sparks[i];
          s.active = true;
          s.x = x;
          s.y = y;
          s.z = z;
          const angle = Math.random() * Math.PI * 2;
          const speed = 4 + Math.random() * 9;
          s.vx = Math.cos(angle) * speed;
          s.vy = 3 + Math.random() * 7;
          s.vz = Math.sin(angle) * speed;
          s.life = 0;
          s.maxLife = 0.35 + Math.random() * 0.28;
          s.color = colorHex;
          spawned++;
        }
      }
    }

    // Helper: reset gameplay pools when entering/restarting play
    let lastClearedRunId = -1;
    function clearGameplayEntities() {
      roadBoxes.forEach((b, idx) => {
        b.active = false;
        boxPool.items[idx].group.visible = false;
      });
      interceptors.forEach((ic) => {
        ic.active = false;
        ic.rig.group.visible = false;
      });
      roadCones.forEach((rc) => {
        rc.active = false;
        rc.mesh.visible = false;
      });
    }

    // Answer & Controller Handlers
    function finishGame(outcome: 'escaped' | 'busted') {
      const g = gameRef.current;
      if (g.ended) return;
      g.ended = true;
      g.lastOutcome = outcome;

      if (outcome === 'escaped') {
        g.score += 200; // Escape bonus!
        soundEngine.playVictory();
      } else {
        soundEngine.playGameOver();
      }

      const acc = g.questionsAnswered > 0 ? g.questionsCorrect / g.questionsAnswered : 0;
      let stars: 1 | 2 | 3 = 1;
      if (outcome === 'escaped' && acc >= 0.7 && g.score >= 500) stars = 3;
      else if (g.score >= 300 || (outcome === 'escaped' && acc >= 0.4)) stars = 2;

      onGameEndRef.current({
        score: g.score,
        elapsedSeconds: Math.min(TARGET_SECONDS, Math.round(g.elapsed)),
        difficulty: difficultyRef.current,
        questionsTotal: g.questionsAnswered,
        questionsCorrect: g.questionsCorrect,
        maxStreak: g.maxStreak,
        topSpeedKmh: Math.round(g.topSpeed),
        collisions: g.collisions,
        outcome,
        stars,
        isNewBest: g.score > bestScoreRef.current,
      });
    }

    controllerRef.current = {
      submitAnswer: (optionIndex: number) => {
        const g = gameRef.current;
        if (screenRef.current !== 'playing' || g.ended || g.isPaused || !g.activeQuestion) return;

        soundEngine.unlock();
        const q = g.activeQuestion;
        const isCorrect = optionIndex === q.correctIndex;
        g.questionsAnswered += 1;

        if (isCorrect) {
          g.questionsCorrect += 1;
          g.streak += 1;
          if (g.streak > g.maxStreak) g.maxStreak = g.streak;

          const points = 100 + Math.min(g.streak - 1, 5) * 25;
          g.score += points;
          const speedGain = 26;
          g.playerSpeed = Math.min(235, g.playerSpeed + speedGain);
          // Storyboard note: Polisi juga sedikit meningkat kecepatannya agar tantangan tetap seru
          const policeRamp = difficultyRef.current === 'mudah' ? 4 : difficultyRef.current === 'sedang' ? 6 : 8;
          g.policeSpeed = Math.min(185, g.policeSpeed + policeRamp);
          g.policeDistance = Math.min(60, g.policeDistance + 7.5);
          g.boostTimer = 1.65;
          if (g.playerSpeed > g.topSpeed) g.topSpeed = g.playerSpeed;

          soundEngine.playCorrectBoost();
          spawnSparks(g.playerX, 0.4, 4.6, 0x38bdf8, 16);

          g.lastFeedback = {
            correct: true,
            headline: `Benar! +${points} Skor · Turbo +${speedGain} km/jam`,
            explanation: q.explanation,
            deltaSpeed: speedGain,
            pointsEarned: points,
            timestamp: Date.now(),
          };
        } else {
          g.streak = 0;
          const speedDrop = 16;
          g.playerSpeed = Math.max(78, g.playerSpeed - speedDrop);
          g.policeDistance = Math.max(1, g.policeDistance - 4.5);

          soundEngine.playWrong();
          g.lastFeedback = {
            correct: false,
            headline: `Kurang Tepat! Jawaban: ${q.correctValue}`,
            explanation: q.explanation,
            deltaSpeed: -speedDrop,
            pointsEarned: 0,
            timestamp: Date.now(),
          };
        }

        // Load next integer question smoothly so learning momentum stays high
        g.activeQuestion = generateIntegerQuestion(difficultyRef.current);
        g.hudEmitTimer = 999; // force immediate HUD sync
      },
      togglePause: () => {
        const g = gameRef.current;
        if (screenRef.current !== 'playing' || g.ended) return;
        g.isPaused = !g.isPaused;
        g.hudEmitTimer = 999;
      },
      setTouchSteer: (dir: -1 | 0 | 1) => {
        gameRef.current.touchSteer = dir;
      },
      nudgeLane: (dir: -1 | 1) => {
        const g = gameRef.current;
        if (screenRef.current !== 'playing' || g.ended || g.isPaused) return;
        soundEngine.unlock();
        g.playerTargetX = THREE.MathUtils.clamp(
          g.playerTargetX + dir * 3.4,
          -ROAD_HALF_WIDTH,
          ROAD_HALF_WIDTH
        );
      },
    };

    // Keyboard controls (Steering + Answer 1-4 / A-D)
    const onKeyDown = (e: KeyboardEvent) => {
      if (screenRef.current !== 'playing') return;
      const g = gameRef.current;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        g.keys.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        g.keys.right = true;
      } else if (e.key === '1') {
        controllerRef.current?.submitAnswer(0);
      } else if (e.key === '2') {
        controllerRef.current?.submitAnswer(1);
      } else if (e.key === '3') {
        controllerRef.current?.submitAnswer(2);
      } else if (e.key === '4') {
        controllerRef.current?.submitAnswer(3);
      } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        controllerRef.current?.togglePause();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        g.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        g.keys.right = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Direct touch / pointer drag steering on 3D viewport (for HP, Tablet, PID)
    renderer.domElement.style.touchAction = 'none';
    let isDragging = false;
    let dragStartX = 0;
    let dragBaseTargetX = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (screenRef.current !== 'playing') return;
      const g = gameRef.current;
      if (g.ended || g.isPaused) return;
      soundEngine.unlock();
      isDragging = true;
      dragStartX = e.clientX;
      dragBaseTargetX = g.playerTargetX;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging || screenRef.current !== 'playing') return;
      const g = gameRef.current;
      if (g.ended || g.isPaused) return;
      const w = container.clientWidth || window.innerWidth;
      const dx = e.clientX - dragStartX;
      const sensitivity = settingsRef.current.steerSensitivity === 'cepat' ? 15.5 : 12.5;
      g.playerTargetX = THREE.MathUtils.clamp(
        dragBaseTargetX + (dx / Math.max(w, 320)) * sensitivity,
        -ROAD_HALF_WIDTH,
        ROAD_HALF_WIDTH
      );
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    // Resize listener
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // WebGL context loss safety
    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // 8. Main Animation Loop
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let totalTime = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function updateLightsAndWheels(dt: number, wheelSpeed: number, timeSec: number) {
      // Spin all car wheels
      const spinDelta = wheelSpeed * dt;
      sportsCar.wheels.forEach((w) => {
        w.rotation.x -= spinDelta;
      });
      pursuerPolice.wheels.forEach((w) => {
        w.rotation.x -= spinDelta;
      });
      interceptors.forEach((ic) => {
        if (ic.active) {
          ic.rig.wheels.forEach((w) => {
            w.rotation.x -= spinDelta * 1.1;
          });
        }
      });

      // Alternating Police Lightbar Strobe (Red / Blue)
      const strobe = Math.sin(timeSec * 16) > 0;
      const redMat = pursuerPolice.redBeacon.material as THREE.MeshStandardMaterial;
      const blueMat = pursuerPolice.blueBeacon.material as THREE.MeshStandardMaterial;
      redMat.emissiveIntensity = strobe ? 4.2 : 0.4;
      blueMat.emissiveIntensity = strobe ? 0.4 : 4.2;
      if (pursuerPolice.beaconLight) {
        pursuerPolice.beaconLight.color.setHex(strobe ? 0xff2244 : 0x2563eb);
      }

      interceptors.forEach((ic) => {
        if (!ic.active) return;
        const rM = ic.rig.redBeacon.material as THREE.MeshStandardMaterial;
        const bM = ic.rig.blueBeacon.material as THREE.MeshStandardMaterial;
        rM.emissiveIntensity = strobe ? 4.2 : 0.4;
        bM.emissiveIntensity = strobe ? 0.4 : 4.2;
      });
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      const currentScreen = screenRef.current;
      const g = gameRef.current;
      const isPlayingActive = currentScreen === 'playing' && !g.isPaused && !g.ended;

      if (currentScreen === 'playing' && lastClearedRunId !== g.activeRunId) {
        lastClearedRunId = g.activeRunId;
        clearGameplayEntities();
      }

      if (currentScreen !== 'playing' || !g.isPaused) {
        totalTime += dt;
      }

      if (currentScreen === 'title') {
        clearGameplayEntities();
        showcaseCones.forEach((c) => (c.mesh.visible = false));

        // Side-by-side Police & Red Sports Car cruising down sunny highway
        env.updateScroll(22 * dt);
        updateLightsAndWheels(dt, 14, totalTime);

        pursuerPolice.group.visible = true;
        pursuerPolice.group.position.set(-2.35, Math.sin(totalTime * 6) * 0.02, 0.6);
        pursuerPolice.group.rotation.set(0, 0.08, 0);

        sportsCar.group.visible = true;
        sportsCar.group.position.set(2.35, Math.sin(totalTime * 6 + 1.4) * 0.02, 0.6);
        sportsCar.group.rotation.set(0, -0.08, 0);
        sportsCar.nitroFlames.forEach((f) => (f.visible = false));

        const portraitBoost = camera.aspect < 1 ? THREE.MathUtils.clamp((1 - camera.aspect) * 26, 0, 18) : 0;
        const portraitPull = camera.aspect < 1 ? THREE.MathUtils.clamp((1 - camera.aspect) * 5.2, 0, 3.2) : 0;

        camera.fov = THREE.MathUtils.damp(camera.fov, 54 + portraitBoost, 4, dt);
        camera.updateProjectionMatrix();
        camera.position.set(
          Math.sin(totalTime * 0.45) * 0.7,
          3.1 + portraitPull * 0.25,
          8.6 + portraitPull
        );
        camera.lookAt(0, 1.05, -4);
      } else if (currentScreen === 'dashboard') {
        clearGameplayEntities();
        showcaseCones.forEach((c) => (c.mesh.visible = true));

        env.updateScroll(14 * dt);
        updateLightsAndWheels(dt, 10, totalTime);

        pursuerPolice.group.visible = true;
        pursuerPolice.group.position.set(-2.4, 0, -4.5);
        pursuerPolice.group.rotation.set(0, 0, 0);

        sportsCar.group.visible = true;
        sportsCar.group.position.set(2.4, 0, -1.5);
        sportsCar.group.rotation.set(0, 0, 0);
        sportsCar.nitroFlames.forEach((f) => (f.visible = false));

        const portraitBoost = camera.aspect < 1 ? THREE.MathUtils.clamp((1 - camera.aspect) * 24, 0, 16) : 0;
        const portraitPull = camera.aspect < 1 ? THREE.MathUtils.clamp((1 - camera.aspect) * 4.8, 0, 3.0) : 0;
        camera.fov = THREE.MathUtils.damp(camera.fov, 56 + portraitBoost, 4, dt);
        camera.updateProjectionMatrix();
        camera.position.set(0, 5.2 + portraitPull * 0.3, 8.8 + portraitPull);
        camera.lookAt(0, 1.1, -12);
      } else if (currentScreen === 'results') {
        clearGameplayEntities();
        showcaseCones.forEach((c) => (c.mesh.visible = false));

        env.updateScroll(8 * dt);
        updateLightsAndWheels(dt, 6, totalTime);

        const won = g.lastOutcome === 'escaped';
        sportsCar.group.visible = true;
        sportsCar.group.position.set(won ? -1.9 : 2.1, 0, 0.5);
        sportsCar.group.rotation.set(0, won ? -0.35 : 0.25, 0);
        sportsCar.nitroFlames.forEach((f) => (f.visible = false));

        pursuerPolice.group.visible = true;
        pursuerPolice.group.position.set(won ? 2.4 : -1.8, 0, won ? -2.2 : 0.2);
        pursuerPolice.group.rotation.set(0, won ? 0.3 : -0.25, 0);

        const portraitBoost = camera.aspect < 1 ? THREE.MathUtils.clamp((1 - camera.aspect) * 24, 0, 16) : 0;
        const portraitPull = camera.aspect < 1 ? THREE.MathUtils.clamp((1 - camera.aspect) * 4.8, 0, 3.0) : 0;
        camera.fov = THREE.MathUtils.damp(camera.fov, 52 + portraitBoost, 4, dt);
        camera.updateProjectionMatrix();
        camera.position.set(Math.sin(totalTime * 0.4) * 1.4, 3.0 + portraitPull * 0.2, 8.2 + portraitPull);
        camera.lookAt(0, 1.0, -3);
      } else if (currentScreen === 'playing') {
        showcaseCones.forEach((c) => (c.mesh.visible = false));

        if (isPlayingActive) {
          g.elapsed += dt;

          // Check 90s Escape Victory
          if (g.elapsed >= TARGET_SECONDS) {
            finishGame('escaped');
          }

          // Steering physics
          const steerInput =
            (g.keys.right ? 1 : 0) - (g.keys.left ? 1 : 0) + g.touchSteer;
          const steerSpeed = settingsRef.current.steerSensitivity === 'cepat' ? 12.5 : 9.4;

          if (steerInput !== 0) {
            g.playerTargetX = THREE.MathUtils.clamp(
              g.playerTargetX + steerInput * steerSpeed * dt,
              -ROAD_HALF_WIDTH,
              ROAD_HALF_WIDTH
            );
          }

          const prevX = g.playerX;
          g.playerX = THREE.MathUtils.damp(g.playerX, g.playerTargetX, 12, dt);
          g.playerVx = (g.playerX - prevX) / Math.max(dt, 0.001);

          // Speed & Pursuit kinematics (STEM Δv integration)
          if (g.boostTimer > 0) {
            g.boostTimer = Math.max(0, g.boostTimer - dt);
          } else {
            // Gentle aerodynamic drag back toward cruise speed
            const cruise = difficultyRef.current === 'mudah' ? 124 : difficultyRef.current === 'sedang' ? 128 : 132;
            g.playerSpeed = THREE.MathUtils.damp(g.playerSpeed, cruise, 0.35, dt);
          }

          // Police pursuit speed ramps up with elapsed time & difficulty
          const basePolice = difficultyRef.current === 'mudah' ? 105 : difficultyRef.current === 'sedang' ? 116 : 124;
          const timeRamp = (g.elapsed / TARGET_SECONDS) * (difficultyRef.current === 'mudah' ? 28 : 38);
          const targetPolice = Math.min(188, basePolice + timeRamp);
          g.policeSpeed = THREE.MathUtils.damp(g.policeSpeed, targetPolice, 0.4, dt);

          // Update police gap distance (meters)
          const deltaSpeed = g.playerSpeed - g.policeSpeed;
          g.policeDistance = THREE.MathUtils.clamp(
            g.policeDistance + deltaSpeed * 0.085 * dt,
            0,
            65
          );

          if (g.policeDistance <= 0.3) {
            finishGame('busted');
          }

          // Siren wail if police is dangerously close
          if (g.policeDistance < 16) {
            soundEngine.playSirenPulse(1 - g.policeDistance / 16);
          }

          if (g.invulnTimer > 0) g.invulnTimer = Math.max(0, g.invulnTimer - dt);
          if (g.shakeTimer > 0) g.shakeTimer = Math.max(0, g.shakeTimer - dt);

          // Scroll highway at speed proportional to playerSpeed
          const worldSpeed = g.playerSpeed * 0.44;
          env.updateScroll(worldSpeed * dt);
          updateLightsAndWheels(dt, worldSpeed * 0.8, totalTime);

          // Spawn Mystery Question Boxes (?)
          g.boxSpawnTimer -= dt;
          if (g.boxSpawnTimer <= 0) {
            const slotIdx = roadBoxes.findIndex((b) => !b.active);
            if (slotIdx !== -1) {
              const lane = LANE_X[Math.floor(Math.random() * LANE_X.length)];
              roadBoxes[slotIdx].active = true;
              roadBoxes[slotIdx].x = lane;
              roadBoxes[slotIdx].z = -115;
              boxPool.items[slotIdx].group.visible = true;
            }
            g.boxSpawnTimer = 2.1 + Math.random() * 1.4;
          }

          // Spawn Police Interceptor Units ahead (leave open lanes!)
          g.interceptorSpawnTimer -= dt;
          if (g.interceptorSpawnTimer <= 0) {
            const slot = interceptors.find((ic) => !ic.active);
            if (slot) {
              const lane = LANE_X[Math.floor(Math.random() * LANE_X.length)];
              slot.active = true;
              slot.x = lane;
              slot.z = -125;
              slot.speedRel =
                difficultyRef.current === 'mudah'
                  ? 12
                  : difficultyRef.current === 'sedang'
                  ? 18
                  : 24;
              slot.rig.group.visible = true;
            }
            const interval =
              difficultyRef.current === 'mudah'
                ? 2.8
                : difficultyRef.current === 'sedang'
                ? 2.2
                : 1.75;
            g.interceptorSpawnTimer = interval + Math.random() * 1.1;
          }

          // Spawn Traffic Cones
          g.coneSpawnTimer -= dt;
          if (g.coneSpawnTimer <= 0) {
            const slot = roadCones.find((c) => !c.active);
            if (slot) {
              const lane = LANE_X[Math.floor(Math.random() * LANE_X.length)];
              // Avoid spawning on top of an interceptor
              const conflict = interceptors.some(
                (ic) => ic.active && Math.abs(ic.x - lane) < 1.5 && ic.z < -95
              );
              if (!conflict) {
                slot.active = true;
                slot.x = lane;
                slot.z = -118;
                slot.mesh.visible = true;
              }
            }
            g.coneSpawnTimer = 2.4 + Math.random() * 1.8;
          }

          // Move & collide Mystery Boxes
          const playerZ = 2.6;
          roadBoxes.forEach((b, idx) => {
            if (!b.active) return;
            b.z += worldSpeed * dt;
            const visual = boxPool.items[idx];
            visual.group.position.set(b.x, 0, b.z);
            visual.cube.rotation.y += 2.2 * dt;
            visual.cube.position.y = 1.18 + Math.sin(totalTime * 4 + b.bobOffset) * 0.2;
            visual.ring.scale.setScalar(1 + Math.sin(totalTime * 5 + b.bobOffset) * 0.12);

            // Pickup check
            if (Math.abs(b.x - g.playerX) < 1.65 && Math.abs(b.z - playerZ) < 2.2) {
              b.active = false;
              visual.group.visible = false;
              g.score += 25;
              g.activeQuestion = generateIntegerQuestion(difficultyRef.current);
              soundEngine.playPickupBox();
              spawnSparks(b.x, 1.1, b.z, 0xfacc15, 16);
              g.hudEmitTimer = 999;
            } else if (b.z > 14) {
              b.active = false;
              visual.group.visible = false;
            }
          });

          // Move & collide Road Police Interceptors
          interceptors.forEach((ic) => {
            if (!ic.active) return;
            ic.z += (worldSpeed + ic.speedRel) * dt;
            ic.rig.group.position.set(ic.x, Math.sin(totalTime * 10 + ic.x) * 0.015, ic.z);

            // Responsive Collision Detection
            if (
              g.invulnTimer <= 0 &&
              Math.abs(ic.x - g.playerX) < 1.72 &&
              Math.abs(ic.z - playerZ) < 3.65
            ) {
              // Collision!
              g.invulnTimer = 1.35;
              g.shakeTimer = 0.42;
              g.shakeIntensity = 0.45;
              g.collisions += 1;
              g.health = Math.max(0, g.health - 1);
              g.streak = 0;
              g.playerSpeed = Math.max(76, g.playerSpeed - 30);
              g.policeDistance = Math.max(1, g.policeDistance - 6);
              g.boostTimer = 0;

              // Lateral rebound away from police unit
              const pushDir = g.playerX >= ic.x ? 1 : -1;
              g.playerTargetX = THREE.MathUtils.clamp(
                g.playerX + pushDir * 2.5,
                -ROAD_HALF_WIDTH,
                ROAD_HALF_WIDTH
              );

              soundEngine.playCollision();
              spawnSparks((g.playerX + ic.x) * 0.5, 0.7, playerZ - 1.2, 0xf97316, 22);

              g.lastFeedback = {
                correct: false,
                headline: 'Tabrakan dengan Mobil Polisi! Nyawa -1',
                explanation: 'Gunakan tombol panah / A-D untuk menghindar ke jalur kosong.',
                deltaSpeed: -30,
                pointsEarned: 0,
                timestamp: Date.now(),
              };
              g.hudEmitTimer = 999;

              if (g.health <= 0) {
                finishGame('busted');
              }
            }

            if (ic.z > 16) {
              ic.active = false;
              ic.rig.group.visible = false;
            }
          });

          // Move & collide Traffic Cones
          roadCones.forEach((rc) => {
            if (!rc.active) return;
            rc.z += worldSpeed * dt;
            rc.mesh.position.set(rc.x, 0, rc.z);

            if (
              g.invulnTimer <= 0 &&
              Math.abs(rc.x - g.playerX) < 1.22 &&
              Math.abs(rc.z - playerZ) < 2.1
            ) {
              rc.active = false;
              rc.mesh.visible = false;
              g.invulnTimer = 0.75;
              g.shakeTimer = 0.22;
              g.shakeIntensity = 0.22;
              g.playerSpeed = Math.max(82, g.playerSpeed - 15);
              g.policeDistance = Math.max(1, g.policeDistance - 3);
              soundEngine.playCollision();
              spawnSparks(rc.x, 0.5, rc.z, 0xf97316, 12);
              g.hudEmitTimer = 999;
            } else if (rc.z > 14) {
              rc.active = false;
              rc.mesh.visible = false;
            }
          });

          // Score ticks gently with high speed survival
          g.score += Math.round((g.playerSpeed / 65) * dt * 5);
        }

        // Visual positioning of Player Sports Car
        sportsCar.group.visible = true;
        const blinkHide = g.invulnTimer > 0 && Math.floor(g.invulnTimer * 16) % 2 === 0;
        sportsCar.bodyGroup.visible = !blinkHide;
        sportsCar.group.position.set(
          g.playerX,
          Math.sin(totalTime * 12) * 0.014,
          2.6
        );
        // Body roll & yaw while steering
        const steerNorm = THREE.MathUtils.clamp(g.playerVx / 12, -1, 1);
        sportsCar.group.rotation.y = -steerNorm * 0.16;
        sportsCar.bodyGroup.rotation.z = -steerNorm * 0.08;
        sportsCar.frontWheels.forEach((fw) => {
          fw.rotation.y = -steerNorm * 0.35;
        });

        // Nitro flames when boosting
        const isBoosting = g.boostTimer > 0;
        sportsCar.nitroFlames.forEach((flame, idx) => {
          flame.visible = isBoosting;
          if (isBoosting) {
            const flicker = 0.85 + Math.sin(totalTime * 45 + idx) * 0.25;
            flame.scale.set(0.95, 0.95, flicker * 1.45);
          }
        });

        // Pursuer Police Car behind player (creeps into view as gap shrinks!)
        pursuerPolice.group.visible = true;
        const pursuerZ = 4.9 + g.policeDistance * 0.32;
        const pursuerX = THREE.MathUtils.damp(
          pursuerPolice.group.position.x,
          g.playerX * 0.72,
          3.5,
          dt
        );
        pursuerPolice.group.position.set(pursuerX, Math.sin(totalTime * 11) * 0.015, pursuerZ);
        pursuerPolice.group.rotation.set(0, 0, 0);

        // Dynamic Camera Chase + Portrait Aspect Adaptation + Boost FOV + Collision Shake
        const portraitBoost = camera.aspect < 1 ? THREE.MathUtils.clamp((1 - camera.aspect) * 26, 0, 18) : 0;
        const portraitPull = camera.aspect < 1 ? THREE.MathUtils.clamp((1 - camera.aspect) * 4.5, 0, 2.8) : 0;
        const baseFov = (settingsRef.current.cameraDynamic
          ? g.boostTimer > 0
            ? 70
            : 58 + THREE.MathUtils.clamp((g.playerSpeed - 120) * 0.08, 0, 8)
          : 58) + portraitBoost;
        camera.fov = THREE.MathUtils.damp(camera.fov, baseFov, 5, dt);
        camera.updateProjectionMatrix();

        const shakeX =
          g.shakeTimer > 0 ? (Math.random() - 0.5) * g.shakeIntensity : 0;
        const shakeY =
          g.shakeTimer > 0 ? (Math.random() - 0.5) * g.shakeIntensity : 0;

        const targetCamX = g.playerX * 0.62 + shakeX;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 8, dt);
        camera.position.y = 3.65 + portraitPull * 0.35 + shakeY;
        camera.position.z = 9.4 + portraitPull;
        camera.lookAt(g.playerX * 0.35, 1.15, -18);

        // Emit throttled HUD updates (~15 Hz or immediate on event)
        g.hudEmitTimer += dt;
        if (g.hudEmitTimer >= 0.07) {
          g.hudEmitTimer = 0;
          onHudUpdateRef.current({
            score: g.score,
            elapsedSeconds: Math.min(TARGET_SECONDS, Math.floor(g.elapsed)),
            targetSeconds: TARGET_SECONDS,
            playerSpeedKmh: Math.round(g.playerSpeed),
            policeSpeedKmh: Math.round(g.policeSpeed),
            policeDistanceM: Math.max(0, Math.round(g.policeDistance)),
            health: g.health,
            maxHealth: g.maxHealth,
            streak: g.streak,
            questionsAnswered: g.questionsAnswered,
            questionsCorrect: g.questionsCorrect,
            activeQuestion: g.activeQuestion,
            boxQueued: false,
            lastFeedback: g.lastFeedback,
            collisionFlash: g.shakeTimer,
            boostTimer: g.boostTimer,
            isPaused: g.isPaused,
          });
        }
      }

      // Update Spark Particles (all modes)
      let sparksDirty = false;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const s = sparks[i];
        if (s.active) {
          sparksDirty = true;
          s.life += dt;
          if (s.life >= s.maxLife) {
            s.active = false;
            dummyObj.position.set(0, -50, 0);
            dummyObj.scale.setScalar(0.001);
          } else {
            s.vy -= 18 * dt;
            s.x += s.vx * dt;
            s.y = Math.max(0.05, s.y + s.vy * dt);
            s.z += s.vz * dt;
            const scale = 1 - s.life / s.maxLife;
            dummyObj.position.set(s.x, s.y, s.z);
            dummyObj.rotation.set(s.life * 8, s.life * 6, 0);
            dummyObj.scale.setScalar(scale * 1.15);
            tmpColor.setHex(s.color);
            sparkMesh.setColorAt(i, tmpColor);
          }
          dummyObj.updateMatrix();
          sparkMesh.setMatrixAt(i, dummyObj.matrix);
        }
      }
      if (sparksDirty) {
        sparkMesh.instanceMatrix.needsUpdate = true;
        if (sparkMesh.instanceColor) sparkMesh.instanceColor.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Initialize spark matrices offscreen once
    for (let i = 0; i < SPARK_COUNT; i++) {
      dummyObj.position.set(0, -50, 0);
      dummyObj.scale.setScalar(0.001);
      dummyObj.updateMatrix();
      sparkMesh.setMatrixAt(i, dummyObj.matrix);
      sparkMesh.setColorAt(i, tmpColor.setHex(0xfacc15));
    }
    sparkMesh.instanceMatrix.needsUpdate = true;
    if (sparkMesh.instanceColor) sparkMesh.instanceColor.needsUpdate = true;

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      env.dispose();
      sportsCar.dispose();
      pursuerPolice.dispose();
      showcaseCones.forEach((c) => c.dispose());
      boxPool.dispose();
      interceptors.forEach((ic) => ic.rig.dispose());
      roadCones.forEach((rc) => rc.dispose());
      sparkGeo.dispose();
      sparkMat.dispose();
      envTex.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [controllerRef]);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 w-full h-full bg-gradient-to-b from-sky-400 via-sky-200 to-slate-700"
      aria-label="Arena Balap 3D Polisi vs Netizen"
    />
  );
};
