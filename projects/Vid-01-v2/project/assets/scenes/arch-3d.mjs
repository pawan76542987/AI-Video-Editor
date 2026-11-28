/**
 * Scene 3 — Antigravity & HyperFrames Exploded-View Architecture (7.68s - 10.75s, dur = 3.07s)
 * Inspired directly by Reference 1: animated isometric multi-tier exploded stack,
 * physical 3D server racks, floating glass UI windows, circuit buses, glowing vertical
 * data beams, and rising luminous data particles.
 */
import {
  THREE,
  RoundedBoxGeometry,
  EffectComposer,
  RenderPass,
  UnrealBloomPass,
  OutputPass,
} from "../vendor/three-kit.mjs";
import {
  createThreeStage,
  easeInOutCubic,
  easeOutExpo,
  smoothstep,
} from "../vendor/hf-motion-kit.mjs";
import {
  createDataFlowShaderMaterial,
  createFresnelGlassMaterial,
  createTechGridShaderMaterial,
} from "../vendor/hf-shaders.mjs";
import {
  addPrecisionLighting,
  createBlueprintPlanes,
  createCanvasTexture,
  createSeededParticleField,
  createWireframeConstellation,
  roundRectPath,
} from "./scene-utils.mjs";

function makeTierTexture(title, sub, hexColor) {
  return createCanvasTexture(768, 768, (g, W, H) => {
    g.fillStyle = "#101015";
    g.fillRect(0, 0, W, H);

    // Precision circuit trace pattern
    g.strokeStyle = "rgba(99, 102, 241, 0.22)";
    g.lineWidth = 2;
    for (let k = 64; k < W; k += 64) {
      g.beginPath();
      g.moveTo(k, 28);
      g.lineTo(k, H - 28);
      g.stroke();
      g.beginPath();
      g.moveTo(28, k);
      g.lineTo(W - 28, k);
      g.stroke();
    }

    // Diagonal corner traces
    g.strokeStyle = hexColor;
    g.lineWidth = 5;
    roundRectPath(g, 30, 30, W - 60, H - 60, 28);
    g.stroke();

    // Inner glowing socket pad
    g.strokeStyle = "rgba(244, 244, 245, 0.16)";
    g.lineWidth = 3;
    roundRectPath(g, 196, 196, W - 392, H - 392, 24);
    g.stroke();

    // Glowing corner beacons
    g.fillStyle = hexColor;
    for (const [cx, cy] of [
      [58, 58],
      [W - 58, 58],
      [58, H - 58],
      [W - 58, H - 58],
    ]) {
      g.beginPath();
      g.arc(cx, cy, 10, 0, Math.PI * 2);
      g.fill();
    }

    g.fillStyle = "#F4F4F5";
    g.font = '700 54px "Space Grotesk", sans-serif';
    g.fillText(title, 66, 614);

    g.fillStyle = hexColor;
    g.font = '700 30px "JetBrains Mono", monospace';
    g.fillText(sub, 66, 664);
  }).tex;
}

function makeUiWindowTexture(tag, title, lines, hexColor) {
  return createCanvasTexture(512, 380, (g, W, H) => {
    g.fillStyle = "#121218";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(99, 102, 241, 0.20)";
    g.fillRect(0, 0, W, 68);

    g.strokeStyle = hexColor;
    g.lineWidth = 5;
    roundRectPath(g, 4, 4, W - 8, H - 8, 20);
    g.stroke();

    const dots = ["#F43F5E", "#F59E0B", "#10B981"];
    dots.forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(36 + i * 24, 34, 7, 0, Math.PI * 2);
      g.fill();
    });

    g.fillStyle = hexColor;
    g.font = '700 22px "JetBrains Mono", monospace';
    g.fillText(tag, 124, 42);

    g.fillStyle = "#F4F4F5";
    g.font = '700 34px "Space Grotesk", sans-serif';
    g.fillText(title, 28, 126);

    lines.forEach((ln, i) => {
      g.fillStyle = "rgba(34, 211, 238, 0.14)";
      roundRectPath(g, 28, 158 + i * 62, W - 56, 46, 10);
      g.fill();
      g.fillStyle = "#E4E4E7";
      g.font = '600 22px "JetBrains Mono", monospace';
      g.fillText(ln, 44, 188 + i * 62);
    });
  }).tex;
}

export function mountArch3D({ canvas, timeline, duration = 3.07 }) {
  const camera = new THREE.PerspectiveCamera(27, 1080 / 1920, 0.1, 100);
  camera.position.set(8.2, 5.4, 12.2);
  camera.lookAt(0.18, -0.42, 0);

  return createThreeStage(
    THREE,
    { EffectComposer, RenderPass, UnrealBloomPass, OutputPass },
    {
      canvas,
      width: 1080,
      height: 1920,
      readyKey: "arch_3d",
      clearColor: 0x09090b,
      exposure: 1.02,
      bloom: { strength: 0.24, radius: 0.25, threshold: 0.84 },
      camera,
      seed: 3033,
      duration,
      timeline,
      buildScene: ({ scene }) => {
        addPrecisionLighting(scene);

        // Precision GLSL floor grid below Tier 1
        const gridMat = createTechGridShaderMaterial(THREE, {
          gridScale: 1.1,
          fadeRadius: 14.0,
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), gridMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -2.65, 0);
        scene.add(floor);

        // Peripheral blueprint sheets + wireframe constellation (Ref 1 ambiance)
        const blueprints = createBlueprintPlanes(3031);
        scene.add(blueprints);

        const constellation = createWireframeConstellation({
          seed: 3032,
          nodeCount: 20,
          spreadX: 4.8,
          spreadY: 5.5,
          spreadZ: 2.0,
          lineOpacity: 0.16,
        });
        constellation.position.set(0, 0.4, -5.2);
        scene.add(constellation);

        const stack = new THREE.Group();
        stack.position.set(-0.26, 0.16, 0);
        stack.scale.setScalar(0.8);
        scene.add(stack);

        // 4 Vertical Exploded Layers (cleanly bounded in y: 495..1060)
        const TIERS = [
          {
            title: "INFRA BASE",
            sub: "01 // GPU + AUDIO",
            color: 0x10b981,
            accent: 0x22d3ee,
            size: 2.45,
            yStart: -0.75,
            yEnd: -1.16,
          },
          {
            title: "HYPERFRAMES",
            sub: "02 // RENDER ENGINE",
            color: 0x6366f1,
            accent: 0x22d3ee,
            size: 2.1,
            yStart: -0.35,
            yEnd: -0.38,
          },
          {
            title: "ANTIGRAVITY",
            sub: "03 // AI AGENT CORE",
            color: 0x818cf8,
            accent: 0x22d3ee,
            size: 1.78,
            yStart: 0.05,
            yEnd: 0.42,
          },
          {
            title: "UI + OUTPUT",
            sub: "04 // 1080×1920 MP4",
            color: 0x22d3ee,
            accent: 0x6366f1,
            size: 1.44,
            yStart: 0.42,
            yEnd: 1.14,
          },
        ];

        const sideMat = new THREE.MeshStandardMaterial({
          color: 0x18181b,
          metalness: 0.48,
          roughness: 0.52,
        });

        const tierGroups = TIERS.map((cfg, idx) => {
          const grp = new THREE.Group();
          const hexStr = "#" + cfg.color.toString(16).padStart(6, "0");
          const topTex = makeTierTexture(cfg.title, cfg.sub, hexStr);
          const topMat = new THREE.MeshStandardMaterial({
            map: topTex,
            metalness: 0.16,
            roughness: 0.52,
            emissive: new THREE.Color(cfg.color),
            emissiveIntensity: 0.08,
          });
          const slab = new THREE.Mesh(
            new RoundedBoxGeometry(cfg.size, 0.15, cfg.size, 4, 0.045),
            [sideMat, sideMat, topMat, sideMat, sideMat, sideMat],
          );
          grp.add(slab);

          const glassMat = createFresnelGlassMaterial(THREE, {
            baseColor: 0x111116,
            rimColor: cfg.accent,
            signalColor: cfg.color,
            opacity: 0.36,
            rimPower: 2.2,
          });
          const collar = new THREE.Mesh(
            new RoundedBoxGeometry(cfg.size + 0.06, 0.055, cfg.size + 0.06, 3, 0.04),
            glassMat,
          );
          collar.position.y = 0.015;
          grp.add(collar);

          // Physical 3D components mounted ON each tier (Ref 1 detail!)
          if (idx === 0) {
            // 4 Server Rack Towers sitting on Tier 1 corners
            const rackGeo = new RoundedBoxGeometry(0.28, 0.56, 0.38, 2, 0.03);
            const ledGeo = new THREE.BoxGeometry(0.18, 0.025, 0.02);
            const ledMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
            for (const [rx, rz] of [
              [-0.86, -0.78],
              [0.86, -0.78],
              [-0.86, 0.78],
              [0.86, 0.78],
            ]) {
              const rack = new THREE.Mesh(rackGeo, sideMat);
              rack.position.set(rx, 0.34, rz);
              grp.add(rack);
              for (let l = 0; l < 4; l++) {
                const led = new THREE.Mesh(ledGeo, ledMat);
                led.position.set(rx, 0.18 + l * 0.1, rz + 0.195);
                grp.add(led);
              }
            }
          } else if (idx === 1) {
            // Microservices wireframe cube cluster + container block on Tier 2
            const microCube = new THREE.Mesh(
              new THREE.BoxGeometry(0.32, 0.32, 0.32),
              new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true }),
            );
            microCube.position.set(-0.52, 0.28, 0.42);
            grp.add(microCube);

            const container = new THREE.Mesh(
              new RoundedBoxGeometry(0.46, 0.28, 0.32, 2, 0.03),
              new THREE.MeshStandardMaterial({
                color: 0x22222b,
                emissive: 0x6366f1,
                emissiveIntensity: 0.25,
                roughness: 0.48,
              }),
            );
            container.position.set(0.46, 0.24, 0.42);
            grp.add(container);

            const dbCyl = new THREE.Mesh(
              new THREE.CylinderGeometry(0.2, 0.2, 0.32, 18),
              new THREE.MeshStandardMaterial({
                color: 0x1b2432,
                emissive: 0x22d3ee,
                emissiveIntensity: 0.22,
                roughness: 0.48,
              }),
            );
            dbCyl.position.set(0.48, 0.24, -0.48);
            grp.add(dbCyl);
          } else if (idx === 2) {
            // Neural Router Disc + glowing rings on Tier 3
            const disc = new THREE.Mesh(
              new THREE.CylinderGeometry(0.34, 0.34, 0.12, 24),
              new THREE.MeshStandardMaterial({
                color: 0x1f1f2b,
                emissive: 0x818cf8,
                emissiveIntensity: 0.35,
                roughness: 0.45,
              }),
            );
            disc.position.set(0, 0.14, 0);
            grp.add(disc);
          } else if (idx === 3) {
            // Holographic Vertical Core Column + Geodesic Sphere + 2 Floating Glass UI Panels
            const holoCol = new THREE.Mesh(
              new THREE.BoxGeometry(0.52, 0.72, 0.52),
              createFresnelGlassMaterial(THREE, {
                baseColor: 0x0b2538,
                rimColor: 0x22d3ee,
                signalColor: 0x22d3ee,
                opacity: 0.48,
                rimPower: 1.7,
              }),
            );
            holoCol.position.set(0, 0.44, 0);
            grp.add(holoCol);

            const holoSphere = new THREE.Mesh(
              new THREE.IcosahedronGeometry(0.24, 1),
              new THREE.MeshBasicMaterial({
                color: 0x22d3ee,
                wireframe: true,
                transparent: true,
                opacity: 0.9,
              }),
            );
            holoSphere.position.set(0, 0.48, 0);
            holoSphere.name = "holoSphere";
            grp.add(holoSphere);

            const uiSpecs = [
              { tag: "AGENT // PLAN", title: "Antigravity", lines: ["01. SCRIPT SYNC", "02. SCENE PLAN"], x: -1.06, y: 0.34, z: 0.25, ry: 0.52, hex: "#818CF8" },
              { tag: "3D // WEBGL2", title: "HyperFrames", lines: ["01. 30 FPS SEEK", "02. GLSL + MP4"], x: 1.06, y: 0.32, z: -0.22, ry: -0.55, hex: "#22D3EE" },
            ];
            uiSpecs.forEach((us) => {
              const tex = makeUiWindowTexture(us.tag, us.title, us.lines, us.hex);
              const win = new THREE.Mesh(
                new RoundedBoxGeometry(0.86, 0.62, 0.04, 2, 0.03),
                [
                  sideMat,
                  sideMat,
                  sideMat,
                  sideMat,
                  new THREE.MeshStandardMaterial({
                    map: tex,
                    roughness: 0.5,
                    emissive: new THREE.Color(us.hex),
                    emissiveIntensity: 0.12,
                  }),
                  sideMat,
                ],
              );
              win.position.set(us.x, us.y, us.z);
              win.rotation.y = us.ry;
              grp.add(win);
            });
          }

          grp.position.y = cfg.yStart;
          stack.add(grp);
          return { grp, glassMat, cfg };
        });

        // Glowing Vertical Energy Beams & Data Flow Tubes piercing through all 4 tiers (Ref 1!)
        const beamCoords = [
          { x: 0, z: 0, rad: 0.048, col: 0x22d3ee, speed: 1.2 },
          { x: -0.62, z: -0.62, rad: 0.028, col: 0x6366f1, speed: 0.95 },
          { x: 0.62, z: -0.62, rad: 0.028, col: 0x22d3ee, speed: 1.05 },
          { x: -0.62, z: 0.62, rad: 0.028, col: 0x22d3ee, speed: 0.88 },
          { x: 0.62, z: 0.62, rad: 0.028, col: 0x10b981, speed: 1.12 },
        ];
        const beams = beamCoords.map((bc, idx) => {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(bc.x, -1.18, bc.z),
            new THREE.Vector3(bc.x, -0.38, bc.z),
            new THREE.Vector3(bc.x, 0.42, bc.z),
            new THREE.Vector3(bc.x, 1.18, bc.z),
          ]);
          const mat = createDataFlowShaderMaterial(THREE, {
            pulseColor: bc.col,
            accentColor: 0x6366f1,
            speed: bc.speed,
            pulseCount: 3.5,
            pulseWidth: 0.14,
            baseOpacity: 0.22,
            glowIntensity: 1.45,
            phaseOffset: idx * 0.2,
          });
          const mesh = new THREE.Mesh(
            new THREE.TubeGeometry(curve, 48, bc.rad, 10, false),
            mat,
          );
          stack.add(mesh);
          return { mesh, mat, curve };
        });

        // Rising luminous data packets traveling vertically along the beams
        const pktGeo = new THREE.SphereGeometry(0.065, 12, 12);
        const pktMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
        const packets = [];
        beams.forEach((b, bi) => {
          for (let k = 0; k < 2; k++) {
            const m = new THREE.Mesh(pktGeo, pktMat);
            stack.add(m);
            packets.push({ mesh: m, curve: b.curve, speed: 0.45 + bi * 0.07, offset: bi * 0.19 + k * 0.5 });
          }
        });

        // Floor outward circuit bus channels (Ref 1 base traces)
        const busDirs = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];
        const busMats = busDirs.map(([dx, dz], idx) => {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(dx * 1.25, -1.42, dz * 1.25),
            new THREE.Vector3(dx * 2.25, -1.9, dz * 2.25),
            new THREE.Vector3(dx * 3.1, -2.1, dz * 3.1),
          ]);
          const mat = createDataFlowShaderMaterial(THREE, {
            pulseColor: 0x22d3ee,
            accentColor: 0x6366f1,
            speed: 0.9,
            pulseCount: 2.0,
            baseOpacity: 0.24,
            glowIntensity: 2.0,
            phaseOffset: idx * 0.25,
          });
          stack.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.025, 8, false), mat));
          return mat;
        });

        const particles = createSeededParticleField(120, {
          seed: 3344,
          radiusX: 3.6,
          radiusY: 3.4,
          radiusZ: 3.6,
          size: 0.048,
          opacity: 0.7,
        });
        stack.add(particles.points);

        return function poseAt(t) {
          gridMat.uniforms.uTime.value = t;
          particles.update(t);

          const explode = easeOutExpo(smoothstep(0.05, 1.05, t));
          const camOrbit = easeInOutCubic(smoothstep(0.0, duration, t));

          // Smooth isometric-perspective arc looking slightly downward onto the exploded tiers
          const angle = 0.62 - camOrbit * 0.36;
          const dist = 14.8 - camOrbit * 0.6;
          camera.position.set(
            Math.sin(angle) * dist,
            5.25 + Math.sin(camOrbit * Math.PI) * 0.4,
            Math.cos(angle) * dist,
          );
          camera.lookAt(0.18, -0.46, 0);

          tierGroups.forEach(({ grp, glassMat, cfg }, idx) => {
            const tierExp = easeOutExpo(smoothstep(0.02 + idx * 0.08, 0.92 + idx * 0.08, t));
            const floatY = Math.sin(t * 2.1 + idx * 1.1) * 0.03 * explode;
            grp.position.y = cfg.yStart + (cfg.yEnd - cfg.yStart) * tierExp + floatY;
            grp.rotation.y = Math.sin(t * 0.8 + idx * 0.4) * 0.04;
            glassMat.uniforms.uTime.value = t;
            glassMat.uniforms.uHighlight.value = 0.3 + 0.5 * explode;

            const holo = grp.getObjectByName("holoSphere");
            if (holo) {
              holo.rotation.y = t * 1.4;
              holo.rotation.x = t * 0.7;
            }
          });

          const beamReveal = smoothstep(0.08, 0.65, t);
          beams.forEach(({ mesh, mat }) => {
            mesh.scale.y = 0.45 + 0.55 * explode;
            mat.uniforms.uTime.value = t;
            mat.uniforms.uGlow.value = 1.45 * beamReveal;
          });

          busMats.forEach((m) => {
            m.uniforms.uTime.value = t;
          });

          packets.forEach((p) => {
            const u = (t * p.speed + p.offset) % 1;
            const pt = p.curve.getPointAt(u);
            p.mesh.position.set(pt.x, pt.y * (0.45 + 0.55 * explode), pt.z);
            p.mesh.scale.setScalar(0.75 + 0.35 * Math.sin(t * 8 + p.offset * 12));
          });

          constellation.rotation.y = t * 0.05;
        };
      },
    },
  );
}
