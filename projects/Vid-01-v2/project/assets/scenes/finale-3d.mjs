/**
 * Scene 6 — Grand 3D Component Assembly & Final Reveal (26.05s - 29.50s, dur = 3.45s)
 * "Yahi hai AI powered video editing."
 * All animated 3D components (AI Core, Timeline Tracks, Exploded Glass Frame, Feature Chips,
 * Audio Waveform) fly in and assemble into a complete floating 9:16 video frame, followed by
 * a cinematic camera arc and final title lock.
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
  createCanvasTexture,
  createSeededParticleField,
  roundRectPath,
} from "./scene-utils.mjs";

function makeAssembledScreenTexture() {
  const W = 540;
  const H = 960;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  function draw(t, assembleAmt) {
    g.fillStyle = "#0F0F16";
    g.fillRect(0, 0, W, H);

    // Subtle header bar
    const grad = g.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "rgba(99, 102, 241, 0.28)");
    grad.addColorStop(1, "rgba(34, 211, 238, 0.22)");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, 94);

    g.fillStyle = "#22D3EE";
    g.font = '700 22px "JetBrains Mono", monospace';
    g.fillText("VID-01 // V2 MASTER", 28, 56);

    // Inner preview viewport
    roundRectPath(g, 28, 122, W - 56, 360, 22);
    g.fillStyle = "#09090B";
    g.fill();
    g.strokeStyle = "#6366F1";
    g.lineWidth = 3;
    g.stroke();

    g.fillStyle = "#F4F4F5";
    g.font = '700 44px "Space Grotesk", sans-serif';
    g.fillText("1080 × 1920", 62, 240);

    g.fillStyle = "#22D3EE";
    g.font = '600 24px "JetBrains Mono", monospace';
    g.fillText("30 FPS · -14.0 LUFS", 62, 290);

    // Live animated waveform inside preview viewport
    for (let i = 0; i < 16; i++) {
      const h = 16 + Math.round(52 * (0.5 + 0.5 * Math.sin(t * 7.5 + i * 0.6)));
      g.fillStyle = i % 2 === 0 ? "#22D3EE" : "#818CF8";
      roundRectPath(g, 62 + i * 26, 434 - h, 16, h, 6);
      g.fill();
    }

    // Assembled timeline tracks inside the frame
    const tracks = [
      ["3D CORE", "#6366F1", 0.92],
      ["PIPELINE", "#22D3EE", 0.85],
      ["CAPTIONS", "#10B981", 0.95],
      ["SFX + BGM", "#818CF8", 0.88],
    ];
    tracks.forEach(([lbl, col, wPct], i) => {
      const ty = 524 + i * 76;
      roundRectPath(g, 28, ty, W - 56, 56, 14);
      g.fillStyle = "#18181B";
      g.fill();

      roundRectPath(g, 34, ty + 6, Math.round((W - 68) * wPct * (0.3 + 0.7 * assembleAmt)), 44, 10);
      g.fillStyle = col;
      g.globalAlpha = 0.28;
      g.fill();
      g.globalAlpha = 1;
      g.strokeStyle = col;
      g.lineWidth = 2;
      g.stroke();

      g.fillStyle = "#F4F4F5";
      g.font = '700 20px "JetBrains Mono", monospace';
      g.fillText(lbl, 52, ty + 35);
    });

    // Bottom Ready CTA pill
    roundRectPath(g, 28, 844, W - 56, 78, 18);
    g.fillStyle = "rgba(16, 185, 129, 0.20)";
    g.fill();
    g.strokeStyle = "#10B981";
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = "#6EE7B7";
    g.font = '700 24px "JetBrains Mono", monospace';
    g.fillText("AI POWERED EDIT READY", 92, 892);

    g.strokeStyle = "#22D3EE";
    g.lineWidth = 5;
    roundRectPath(g, 4, 4, W - 8, H - 8, 28);
    g.stroke();

    tex.needsUpdate = true;
  }

  draw(0, 0);
  return { tex, draw };
}

function makeModuleChipTexture(label, col) {
  return createCanvasTexture(256, 128, (g, W, H) => {
    g.fillStyle = "#14141C";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = col;
    g.lineWidth = 6;
    roundRectPath(g, 5, 5, W - 10, H - 10, 22);
    g.stroke();
    g.fillStyle = "#F4F4F5";
    g.font = '700 34px "JetBrains Mono", monospace';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, W / 2, H / 2);
  }).tex;
}

export function mountFinale3D({ canvas, timeline, duration = 3.45 }) {
  const camera = new THREE.PerspectiveCamera(34, 1080 / 1920, 0.1, 100);
  camera.position.set(-2.8, 2.8, 14.4);
  camera.lookAt(0, -0.44, 0);

  return createThreeStage(
    THREE,
    { EffectComposer, RenderPass, UnrealBloomPass, OutputPass },
    {
      canvas,
      width: 1080,
      height: 1920,
      readyKey: "finale_3d",
      clearColor: 0x09090b,
      exposure: 1.04,
      bloom: { strength: 0.3, radius: 0.28, threshold: 0.8 },
      camera,
      seed: 7077,
      duration,
      timeline,
      buildScene: ({ scene }) => {
        addPrecisionLighting(scene);

        const gridMat = createTechGridShaderMaterial(THREE, {
          gridScale: 1.05,
          fadeRadius: 16.0,
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), gridMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -3.2, 0);
        scene.add(floor);

        const stage = new THREE.Group();
        stage.position.set(0, -0.46, 0);
        stage.scale.setScalar(0.8);
        scene.add(stage);

        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x16161c,
          metalness: 0.45,
          roughness: 0.54,
        });

        // 1. Main Floating 9:16 Master Video Frame
        const screenAnim = makeAssembledScreenTexture();
        const frameFaceMat = new THREE.MeshStandardMaterial({
          map: screenAnim.tex,
          metalness: 0.08,
          roughness: 0.5,
          emissive: 0x22d3ee,
          emissiveIntensity: 0.07,
        });
        const phoneChassis = new THREE.Mesh(
          new RoundedBoxGeometry(1.52, 2.7, 0.12, 4, 0.08),
          [bodyMat, bodyMat, bodyMat, bodyMat, frameFaceMat, bodyMat],
        );
        stage.add(phoneChassis);

        const bezelGlassMat = createFresnelGlassMaterial(THREE, {
          baseColor: 0x101016,
          rimColor: 0x6366f1,
          signalColor: 0x22d3ee,
          opacity: 0.34,
          rimPower: 2.1,
        });
        const bezelFrame = new THREE.Mesh(
          new RoundedBoxGeometry(1.62, 2.8, 0.07, 4, 0.09),
          bezelGlassMat,
        );
        bezelFrame.position.z = -0.05;
        stage.add(bezelFrame);

        // 2. Assembling 3D Component Modules that fly in from outer space and dock onto the Frame!
        const moduleSpecs = [
          {
            label: "AI CORE",
            col: "#22D3EE",
            start: new THREE.Vector3(-2.6, 2.1, 2.2),
            end: new THREE.Vector3(-0.92, 0.85, 0.18),
            rotStart: new THREE.Vector3(0.8, -1.2, 0.4),
          },
          {
            label: "3D MESH",
            col: "#818CF8",
            start: new THREE.Vector3(2.8, 1.8, 1.8),
            end: new THREE.Vector3(0.92, 0.55, 0.16),
            rotStart: new THREE.Vector3(-0.6, 1.1, -0.5),
          },
          {
            label: "SYNC CC",
            col: "#22D3EE",
            start: new THREE.Vector3(-2.4, -1.7, 2.4),
            end: new THREE.Vector3(-0.92, -0.55, 0.18),
            rotStart: new THREE.Vector3(0.5, -0.9, -0.6),
          },
          {
            label: "-14 LUFS",
            col: "#10B981",
            start: new THREE.Vector3(2.5, -1.9, 2.1),
            end: new THREE.Vector3(0.92, -0.82, 0.16),
            rotStart: new THREE.Vector3(-0.7, 1.0, 0.5),
          },
        ];

        const chipGeo = new RoundedBoxGeometry(0.68, 0.34, 0.07, 3, 0.04);
        const modules = moduleSpecs.map((ms, idx) => {
          const tex = makeModuleChipTexture(ms.label, ms.col);
          const chip = new THREE.Mesh(chipGeo, [
            bodyMat,
            bodyMat,
            bodyMat,
            bodyMat,
            new THREE.MeshStandardMaterial({
              map: tex,
              roughness: 0.48,
              emissive: new THREE.Color(ms.col),
              emissiveIntensity: 0.14,
            }),
            bodyMat,
          ]);
          stage.add(chip);

          // Glowing trajectory stream feeding into dock position
          const curve = new THREE.CatmullRomCurve3([
            ms.start,
            ms.start.clone().lerp(ms.end, 0.5).add(new THREE.Vector3(0, 0.4, 0.6)),
            ms.end,
          ]);
          const flowMat = createDataFlowShaderMaterial(THREE, {
            pulseColor: new THREE.Color(ms.col).getHex(),
            accentColor: 0x6366f1,
            speed: 1.1,
            pulseCount: 2.0,
            baseOpacity: 0.2,
            glowIntensity: 1.8,
            phaseOffset: idx * 0.22,
          });
          const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.016, 8, false), flowMat);
          stage.add(tube);

          return { chip, ms, flowMat, tube, idx };
        });

        // Miniature 3D Processor Core docking right in front of the top screen viewport
        const miniCore = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.28, 1),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true }),
        );
        stage.add(miniCore);

        // Orbital Halo Ring locking around assembled frame
        const haloRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.48, 0.018, 12, 96),
          new THREE.MeshStandardMaterial({
            color: 0x6366f1,
            emissive: 0x22d3ee,
            emissiveIntensity: 0.85,
            transparent: true,
            opacity: 0,
            roughness: 0.45,
          }),
        );
        stage.add(haloRing);

        const particles = createSeededParticleField(140, {
          seed: 7788,
          radiusX: 4.2,
          radiusY: 4.2,
          radiusZ: 4.0,
          size: 0.05,
          opacity: 0.72,
        });
        stage.add(particles.points);

        return function poseAt(t) {
          gridMat.uniforms.uTime.value = t;
          particles.update(t);

          const assemble = easeOutExpo(smoothstep(0.0, 1.35, t));
          const cinematic = easeInOutCubic(smoothstep(1.25, duration, t));

          // Cinematic camera sweep: starts angled left during assembly, sweeps smoothly into hero 3/4 push-in
          const camAz = -0.38 + cinematic * 0.62;
          const camDist = 14.4 - cinematic * 1.9;
          camera.position.set(
            Math.sin(camAz) * camDist,
            2.7 - cinematic * 0.6,
            Math.cos(camAz) * camDist,
          );
          camera.lookAt(0, -0.44, 0);

          // Main video frame expands from exploded parts and settles cleanly
          const frameScale = 0.72 + 0.28 * assemble;
          phoneChassis.scale.setScalar(frameScale);
          bezelFrame.scale.setScalar(frameScale);
          phoneChassis.rotation.y = (1 - assemble) * -0.45 + Math.sin(t * 1.1) * 0.04;
          bezelFrame.rotation.y = phoneChassis.rotation.y;

          screenAnim.draw(t, assemble);
          bezelGlassMat.uniforms.uTime.value = t;
          bezelGlassMat.uniforms.uHighlight.value = 0.3 + 0.65 * assemble;

          // Mini 3D processor docks cleanly into center-top viewport of the frame
          miniCore.position.set(
            0.35 * (1 - assemble) + 0.42 * assemble,
            1.6 * (1 - assemble) + 0.56 * assemble,
            2.2 * (1 - assemble) + 0.24 * assemble,
          );
          miniCore.rotation.y = t * 1.6;
          miniCore.rotation.x = t * 0.8;
          miniCore.scale.setScalar(0.65 + 0.35 * assemble);

          // Docking chips fly along arcs onto the frame rails
          modules.forEach(({ chip, ms, flowMat, tube, idx }) => {
            const p = easeOutExpo(smoothstep(0.05 + idx * 0.08, 1.15 + idx * 0.08, t));
            chip.position.lerpVectors(ms.start, ms.end, p);
            chip.position.y += Math.sin(t * 2.0 + idx) * 0.03 * p;
            chip.rotation.set(
              ms.rotStart.x * (1 - p),
              ms.rotStart.y * (1 - p),
              ms.rotStart.z * (1 - p),
            );
            chip.scale.setScalar(0.65 + 0.35 * p);

            flowMat.uniforms.uTime.value = t;
            tube.visible = p < 0.96;
            flowMat.uniforms.uGlow.value = 1.8 * (1 - p * 0.7);
          });

          haloRing.position.set(0, 0.16, -0.42);
          haloRing.material.opacity = smoothstep(0.85, 1.55, t) * 0.58;
          haloRing.rotation.set(
            1.18 + Math.sin(t * 1.1) * 0.06,
            -0.32 + Math.sin(t * 0.85) * 0.2,
            t * 0.45,
          );
        };
      },
    },
  );
}
