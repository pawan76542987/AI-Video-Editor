/**
 * Scene 2 — Traditional Editing Comparison (3.55s - 7.68s, dur = 4.13s)
 * Floating 3D multi-track NLE workstation + side software panels that visually
 * transform into a simplified, unified AI-powered workflow.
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

function makeManualNleTexture() {
  return createCanvasTexture(1024, 640, (g, W, H) => {
    g.fillStyle = "#111115";
    g.fillRect(0, 0, W, H);

    // Top NLE bar
    g.fillStyle = "#18181D";
    g.fillRect(0, 0, W, 76);
    g.fillStyle = "#27272A";
    g.fillRect(0, 76, W, 2);

    // Pr icon + title
    g.fillStyle = "#1E1B4B";
    roundRectPath(g, 24, 16, 44, 44, 10);
    g.fill();
    g.strokeStyle = "#818CF8";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#E0E7FF";
    g.font = '700 22px "Space Grotesk", sans-serif';
    g.fillText("Pr", 34, 46);

    g.fillStyle = "#F4F4F5";
    g.font = '700 26px "Space Grotesk", sans-serif';
    g.fillText("MANUAL NLE // 6 TRACKS", 86, 46);

    // Expensive warning pill
    g.fillStyle = "rgba(244, 63, 94, 0.22)";
    roundRectPath(g, W - 210, 18, 184, 40, 10);
    g.fill();
    g.strokeStyle = "#F43F5E";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#FDA4AF";
    g.font = '700 22px "JetBrains Mono", monospace';
    g.fillText("$59 / MO", W - 182, 46);

    // Upper split: Monitor + Scopes clutter
    g.fillStyle = "#09090B";
    roundRectPath(g, 24, 96, 540, 164, 12);
    g.fill();
    g.strokeStyle = "#27272A";
    g.stroke();
    g.fillStyle = "#71717A";
    g.font = '600 20px "JetBrains Mono", monospace';
    g.fillText("PROGRAM: UNSYNCED TIMECODE 00:04:18:22", 44, 134);

    // Keyframe clutter dots
    for (let k = 0; k < 14; k++) {
      g.fillStyle = k % 3 === 0 ? "#F43F5E" : "#F59E0B";
      g.beginPath();
      g.arc(54 + k * 34, 200 + ((k * 17) % 36), 5, 0, Math.PI * 2);
      g.fill();
    }

    // Audio meter & panel clutter on right
    g.fillStyle = "#09090B";
    roundRectPath(g, 584, 96, 416, 164, 12);
    g.fill();
    g.strokeStyle = "#27272A";
    g.stroke();
    g.fillStyle = "#FDA4AF";
    g.font = '600 20px "JetBrains Mono", monospace';
    g.fillText("MANUAL CUTS: 142 CLIPS", 608, 136);
    g.fillStyle = "#A1A1AA";
    g.fillText("AVG EDIT TIME: 4.5 HRS", 608, 174);
    g.fillStyle = "#F59E0B";
    g.fillText("! KEYFRAME DRIFT", 608, 214);

    // 6 cluttered multi-track timeline rows
    const tracks = ["V3", "V2", "V1", "A1", "A2", "A3"];
    const clipColors = ["#6366F1", "#3F3F46", "#F43F5E", "#F59E0B", "#22D3EE", "#52525B"];
    tracks.forEach((lbl, r) => {
      const y = 282 + r * 56;
      g.fillStyle = "#18181D";
      roundRectPath(g, 24, y, 76, 44, 8);
      g.fill();
      g.fillStyle = "#A1A1AA";
      g.font = '700 20px "JetBrains Mono", monospace';
      g.fillText(lbl, 46, y + 29);

      g.fillStyle = "#09090B";
      roundRectPath(g, 112, y, W - 136, 44, 8);
      g.fill();

      // Fragmented messy clips
      let cx = 120 + (r % 2) * 28;
      for (let b = 0; b < 6; b++) {
        const bw = 72 + ((r * 31 + b * 47) % 86);
        if (cx + bw > W - 36) break;
        g.fillStyle = clipColors[(r + b) % clipColors.length];
        roundRectPath(g, cx, y + 6, bw, 32, 6);
        g.fill();
        cx += bw + 10 + ((r + b) % 3) * 12;
      }
    });

    // Outer Rose Border glow
    g.strokeStyle = "rgba(244, 63, 94, 0.72)";
    g.lineWidth = 4;
    roundRectPath(g, 4, 4, W - 8, H - 8, 22);
    g.stroke();
  }).tex;
}

function makeSidePanelTexture(tag, title, lines, accentHex) {
  return createCanvasTexture(512, 420, (g, W, H) => {
    g.fillStyle = "#141418";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = accentHex;
    g.lineWidth = 5;
    roundRectPath(g, 5, 5, W - 10, H - 10, 20);
    g.stroke();

    g.fillStyle = accentHex;
    g.font = '700 24px "JetBrains Mono", monospace';
    g.fillText(tag, 28, 48);

    g.fillStyle = "#F4F4F5";
    g.font = '700 32px "Space Grotesk", sans-serif';
    g.fillText(title, 28, 94);

    lines.forEach(([lbl, pct], idx) => {
      const y = 136 + idx * 66;
      g.fillStyle = "#A1A1AA";
      g.font = '500 22px "JetBrains Mono", monospace';
      g.fillText(lbl, 28, y);

      roundRectPath(g, 28, y + 12, W - 56, 16, 8);
      g.fillStyle = "#09090B";
      g.fill();
      roundRectPath(g, 28, y + 12, Math.round((W - 56) * pct), 16, 8);
      g.fillStyle = accentHex;
      g.fill();
    });
  }).tex;
}

function makeAiUnifiedTexture() {
  return createCanvasTexture(1024, 640, (g, W, H) => {
    g.fillStyle = "#111116";
    g.fillRect(0, 0, W, H);

    const headGrad = g.createLinearGradient(0, 0, W, 0);
    headGrad.addColorStop(0, "rgba(99, 102, 241, 0.28)");
    headGrad.addColorStop(1, "rgba(34, 211, 238, 0.24)");
    g.fillStyle = headGrad;
    g.fillRect(0, 0, W, 86);

    g.fillStyle = "#22D3EE";
    g.font = '700 28px "JetBrains Mono", monospace';
    g.fillText("ANTIGRAVITY × HYPERFRAMES", 32, 52);

    g.fillStyle = "rgba(16, 185, 129, 0.22)";
    roundRectPath(g, W - 260, 20, 226, 46, 12);
    g.fill();
    g.strokeStyle = "#10B981";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#6EE7B7";
    g.font = '700 24px "JetBrains Mono", monospace';
    g.fillText("$0 · LOCAL AI", W - 234, 51);

    // Unified clean AI card body
    g.fillStyle = "#09090B";
    roundRectPath(g, 32, 114, W - 64, 332, 20);
    g.fill();
    g.strokeStyle = "rgba(99, 102, 241, 0.65)";
    g.lineWidth = 3;
    g.stroke();

    g.fillStyle = "#F4F4F5";
    g.font = '700 54px "Space Grotesk", sans-serif';
    g.fillText("1-PASS AI RENDER", 68, 206);

    g.fillStyle = "#22D3EE";
    g.font = '600 28px "JetBrains Mono", monospace';
    g.fillText("VOICE  →  3D SCENES  →  CAPTIONS  →  MP4", 68, 258);

    // Clean single synced waveform track
    const bars = 26;
    for (let i = 0; i < bars; i++) {
      const h = 30 + Math.round(Math.abs(Math.sin(i * 0.45)) * 78);
      const bx = 68 + i * 34;
      const barGrad = g.createLinearGradient(0, 412 - h, 0, 412);
      barGrad.addColorStop(0, "#22D3EE");
      barGrad.addColorStop(1, "#6366F1");
      g.fillStyle = barGrad;
      roundRectPath(g, bx, 412 - h, 22, h, 8);
      g.fill();
    }

    // Bottom single track pill
    g.fillStyle = "rgba(34, 211, 238, 0.14)";
    roundRectPath(g, 32, 476, W - 64, 116, 18);
    g.fill();
    g.strokeStyle = "#22D3EE";
    g.lineWidth = 3;
    g.stroke();

    g.fillStyle = "#F4F4F5";
    g.font = '700 32px "JetBrains Mono", monospace';
    g.fillText("AUTO SYNC: 30 FPS · -14.0 LUFS", 68, 545);

    g.strokeStyle = "#22D3EE";
    g.lineWidth = 5;
    roundRectPath(g, 4, 4, W - 8, H - 8, 22);
    g.stroke();
  }).tex;
}

export function mountDitchOld3D({ canvas, timeline, duration = 4.13 }) {
  const camera = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.1, 100);
  camera.position.set(-2.6, 3.2, 13.8);
  camera.lookAt(0, -0.46, 0);

  return createThreeStage(
    THREE,
    { EffectComposer, RenderPass, UnrealBloomPass, OutputPass },
    {
      canvas,
      width: 1080,
      height: 1920,
      readyKey: "ditch_old_3d",
      clearColor: 0x09090b,
      exposure: 1.04,
      bloom: { strength: 0.30, radius: 0.28, threshold: 0.80 },
      camera,
      seed: 2022,
      duration,
      timeline,
      buildScene: ({ scene }) => {
        addPrecisionLighting(scene);

        const gridMat = createTechGridShaderMaterial(THREE, {
          gridScale: 1.1,
          fadeRadius: 15.0,
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), gridMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -3.1, 0);
        scene.add(floor);

        const stage = new THREE.Group();
        stage.position.set(0, -0.34, 0);
        scene.add(stage);

        // Main double-sided NLE / AI deck (front = Complex NLE, back = Unified AI Engine!)
        const nleTex = makeManualNleTexture();
        const aiTex = makeAiUnifiedTexture();
        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x18181b,
          metalness: 0.45,
          roughness: 0.55,
        });
        const nleMat = new THREE.MeshStandardMaterial({
          map: nleTex,
          metalness: 0.08,
          roughness: 0.54,
          emissive: new THREE.Color(0xf43f5e),
          emissiveIntensity: 0.06,
        });
        const aiMat = new THREE.MeshStandardMaterial({
          map: aiTex,
          metalness: 0.08,
          roughness: 0.52,
          emissive: new THREE.Color(0x22d3ee),
          emissiveIntensity: 0.1,
        });

        const deckGeo = new RoundedBoxGeometry(2.65, 1.66, 0.11, 4, 0.06);
        const mainDeck = new THREE.Mesh(deckGeo, [
          bodyMat,
          bodyMat,
          bodyMat,
          bodyMat,
          nleMat,
          aiMat,
        ]);
        stage.add(mainDeck);

        const deckGlass = createFresnelGlassMaterial(THREE, {
          baseColor: 0x111114,
          rimColor: 0xf43f5e,
          signalColor: 0x22d3ee,
          opacity: 0.34,
          rimPower: 2.2,
        });
        const deckCollar = new THREE.Mesh(
          new RoundedBoxGeometry(2.76, 1.77, 0.06, 3, 0.07),
          deckGlass,
        );
        stage.add(deckCollar);

        // 3D Playhead scrubbing across the NLE timeline
        const playhead = new THREE.Mesh(
          new RoundedBoxGeometry(0.032, 0.98, 0.16, 2, 0.01),
          new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
        );
        playhead.position.set(-0.78, -0.28, 0.08);
        stage.add(playhead);

        // Side floating NLE panels (3D layered clutter that collapses into AI core)
        const leftPanelTex = makeSidePanelTexture(
          "PANEL // EFFECTS",
          "Lumetri & LUTs",
          [
            ["EXPOSURE", 0.72],
            ["CONTRAST", 0.55],
            ["KEYFRAMES", 0.88],
          ],
          "#F59E0B",
        );
        const rightPanelTex = makeSidePanelTexture(
          "PANEL // MIXER",
          "Audio Tracks",
          [
            ["COMPRESSOR", 0.65],
            ["NOISE GATE", 0.42],
            ["DUCKING", 0.82],
          ],
          "#F43F5E",
        );
        const topPanelTex = makeSidePanelTexture(
          "TIMELINE // GRAPH",
          "Bezier Curves",
          [
            ["SPEED RAMP", 0.91],
            ["MOTION BLUR", 0.48],
            ["RENDER QUEUE", 0.77],
          ],
          "#818CF8",
        );

        const sideSpecs = [
          { tex: leftPanelTex, x: -1.42, y: 0.55, z: 0.68, ry: 0.38 },
          { tex: rightPanelTex, x: 1.42, y: -0.45, z: 0.65, ry: -0.36 },
          { tex: topPanelTex, x: 0.75, y: 1.08, z: -0.48, ry: -0.22 },
        ];
        const sideGeo = new RoundedBoxGeometry(1.18, 0.94, 0.07, 3, 0.04);
        const sidePanels = sideSpecs.map((sp) => {
          const m = new THREE.Mesh(sideGeo, [
            bodyMat,
            bodyMat,
            bodyMat,
            bodyMat,
            new THREE.MeshStandardMaterial({
              map: sp.tex,
              roughness: 0.54,
              metalness: 0.1,
            }),
            bodyMat,
          ]);
          m.position.set(sp.x, sp.y, sp.z);
          m.rotation.y = sp.ry;
          stage.add(m);

          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(sp.x, sp.y, sp.z),
            new THREE.Vector3(sp.x * 0.45, sp.y * 0.45, sp.z * 0.45),
            new THREE.Vector3(0, 0, 0),
          ]);
          const flowMat = createDataFlowShaderMaterial(THREE, {
            pulseColor: 0x22d3ee,
            accentColor: 0xf43f5e,
            speed: 1.1,
            pulseCount: 2.0,
            baseOpacity: 0.2,
            glowIntensity: 1.8,
          });
          const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.016, 8, false), flowMat);
          stage.add(tube);

          return { m, sp, flowMat, tube };
        });

        // Transformation Laser Scanner Plane
        const scanBar = new THREE.Mesh(
          new RoundedBoxGeometry(3.5, 0.055, 0.38, 2, 0.02),
          new THREE.MeshBasicMaterial({
            color: 0x22d3ee,
            transparent: true,
            opacity: 0,
          }),
        );
        stage.add(scanBar);

        // AI Orbit Ring that activates after transformation
        const aiRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.92, 0.02, 12, 96),
          new THREE.MeshStandardMaterial({
            color: 0x22d3ee,
            emissive: 0x22d3ee,
            emissiveIntensity: 0.9,
            transparent: true,
            opacity: 0,
            roughness: 0.45,
          }),
        );
        stage.add(aiRing);

        const particles = createSeededParticleField(120, {
          seed: 2299,
          radiusX: 4.0,
          radiusY: 3.2,
          radiusZ: 3.5,
          size: 0.05,
          opacity: 0.65,
        });
        stage.add(particles.points);

        return function poseAt(t) {
          gridMat.uniforms.uTime.value = t;
          particles.update(t);

          const enter = easeOutExpo(smoothstep(0.0, 0.55, t));
          const morph = easeInOutCubic(smoothstep(1.65, 2.55, t));
          const settle = easeInOutCubic(smoothstep(2.55, duration, t));

          // Camera shifts from angled cluttered NLE look to clean AI hero angle
          const camX = -2.4 + morph * 3.6 - settle * 0.8;
          const camZ = 13.8 - morph * 1.4 - settle * 0.6;
          camera.position.set(camX, 3.1 - morph * 0.5, camZ);
          camera.lookAt(0, -0.46, 0);

          // Main deck flips 180° cleanly during transformation (Front NLE -> Back AI Unified!)
          mainDeck.rotation.y = morph * Math.PI;
          deckCollar.rotation.y = morph * Math.PI;
          const deckScale = 0.92 + 0.08 * enter + 0.06 * morph;
          mainDeck.scale.setScalar(deckScale);
          deckCollar.scale.setScalar(deckScale);

          deckGlass.uniforms.uTime.value = t;
          deckGlass.uniforms.uHighlight.value = 0.15 + morph * 0.75;
          deckGlass.uniforms.uRimColor.value.setHex(morph > 0.5 ? 0x6366f1 : 0xf43f5e);

          // Playhead scrubs across NLE then fades out during flip
          playhead.visible = morph < 0.45;
          playhead.position.x = -0.78 + smoothstep(0.05, 1.65, t) * 1.56;

          // Side NLE panels float in Phase 1, then collapse inward into the AI deck during morph
          sidePanels.forEach(({ m, sp, flowMat, tube }, idx) => {
            const collapse = smoothstep(1.45 + idx * 0.08, 2.2 + idx * 0.08, t);
            const inv = 1 - collapse;
            m.visible = inv > 0.02;
            tube.visible = inv > 0.02;

            const bob = Math.sin(t * 2.2 + idx * 1.5) * 0.06;
            m.position.set(
              sp.x * inv,
              (sp.y + bob) * inv,
              sp.z * inv,
            );
            m.rotation.y = sp.ry * inv + collapse * 0.8;
            m.scale.setScalar(Math.max(0.001, enter * inv));
            flowMat.uniforms.uTime.value = t;
            flowMat.uniforms.uGlow.value = 1.8 * inv;
          });

          // Scanner sweep beam peaks mid-transform and hides cleanly once done
          const scanWindow = t >= 1.55 && t <= 2.45 ? Math.sin(smoothstep(1.55, 2.45, t) * Math.PI) : 0;
          scanBar.visible = scanWindow > 0.02;
          scanBar.material.opacity = scanWindow * 0.85;
          scanBar.position.set(0, 1.15 - smoothstep(1.55, 2.45, t) * 2.3, 0.25);

          // Orbital AI ring illuminates after transform
          aiRing.material.opacity = morph * 0.72;
          aiRing.rotation.x = 0.55 + Math.sin(t * 1.2) * 0.08;
          aiRing.rotation.y = t * 0.75;
          aiRing.scale.setScalar(0.7 + 0.3 * morph);
        };
      },
    },
  );
}
