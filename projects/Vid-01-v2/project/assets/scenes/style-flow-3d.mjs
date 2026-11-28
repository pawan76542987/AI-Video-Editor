/**
 * Scene 5B — Audio + Style Router 3D Engine (21.20s - 26.05s, dur = 4.85s)
 * "Aapko bas apni audio deni hai aur batana hai ki video kis style mein chahiye."
 * 3D audio equalizer module feeding live data particles into a rotating 3D style
 * carousel that locks onto the selected Dark Precision Tech preset.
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

function makeAudioCardTexture() {
  return createCanvasTexture(768, 320, (g, W, H) => {
    g.fillStyle = "#121218";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = "#22D3EE";
    g.lineWidth = 5;
    roundRectPath(g, 5, 5, W - 10, H - 10, 24);
    g.stroke();

    g.fillStyle = "#22D3EE";
    g.font = '700 28px "JetBrains Mono", monospace';
    g.fillText("01 // AUDIO INPUT", 34, 58);

    g.fillStyle = "#F4F4F5";
    g.font = '700 44px "Space Grotesk", sans-serif';
    g.fillText("voice.mp3", 34, 124);

    g.fillStyle = "rgba(16, 185, 129, 0.22)";
    roundRectPath(g, W - 210, 34, 174, 48, 12);
    g.fill();
    g.strokeStyle = "#10B981";
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = "#6EE7B7";
    g.font = '700 24px "JetBrains Mono", monospace';
    g.fillText("28.6s SYNC", W - 190, 67);

    g.fillStyle = "#A1A1AA";
    g.font = '500 24px "JetBrains Mono", monospace';
    g.fillText("79 WORDS · AUTO CADENCE DETECTED", 34, 272);
  }).tex;
}

function makeStyleOptionTexture(tag, title, sub, accentHex, selected) {
  return createCanvasTexture(560, 420, (g, W, H) => {
    g.fillStyle = selected ? "#141422" : "#111116";
    g.fillRect(0, 0, W, H);

    g.strokeStyle = accentHex;
    g.lineWidth = selected ? 7 : 4;
    roundRectPath(g, 6, 6, W - 12, H - 12, 24);
    g.stroke();

    g.fillStyle = accentHex;
    g.font = '700 24px "JetBrains Mono", monospace';
    g.fillText(tag, 32, 56);

    g.fillStyle = "#F4F4F5";
    g.font = '700 44px "Space Grotesk", sans-serif';
    g.fillText(title, 32, 134);

    g.fillStyle = "#A1A1AA";
    g.font = '500 24px "Inter", sans-serif';
    g.fillText(sub, 32, 180);

    // Spec pills inside card
    const pills = ["1080×1920", "30 FPS", "3D + SFX"];
    pills.forEach((p, i) => {
      roundRectPath(g, 32 + i * 166, 252, 152, 52, 12);
      g.fillStyle = selected ? "rgba(34, 211, 238, 0.20)" : "#09090B";
      g.fill();
      g.strokeStyle = selected ? "#22D3EE" : "#27272A";
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = selected ? "#A5F3FC" : "#A1A1AA";
      g.font = '700 21px "JetBrains Mono", monospace';
      g.fillText(p, 48 + i * 166, 286);
    });

    if (selected) {
      roundRectPath(g, 32, 336, W - 64, 52, 12);
      g.fillStyle = "rgba(16, 185, 129, 0.22)";
      g.fill();
      g.strokeStyle = "#10B981";
      g.stroke();
      g.fillStyle = "#6EE7B7";
      g.font = '700 24px "JetBrains Mono", monospace';
      g.fillText("SELECTED STYLE // ACTIVE", 92, 370);
    }
  }).tex;
}

export function mountStyleFlow3D({ canvas, timeline, duration = 4.85 }) {
  const camera = new THREE.PerspectiveCamera(35, 1080 / 1920, 0.1, 100);
  camera.position.set(1.8, 3.2, 14.4);
  camera.lookAt(0, -0.46, 0);

  return createThreeStage(
    THREE,
    { EffectComposer, RenderPass, UnrealBloomPass, OutputPass },
    {
      canvas,
      width: 1080,
      height: 1920,
      readyKey: "style_flow_3d",
      clearColor: 0x09090b,
      exposure: 1.04,
      bloom: { strength: 0.3, radius: 0.28, threshold: 0.8 },
      camera,
      seed: 6066,
      duration,
      timeline,
      buildScene: ({ scene }) => {
        addPrecisionLighting(scene);

        const gridMat = createTechGridShaderMaterial(THREE, {
          gridScale: 1.05,
          fadeRadius: 15.0,
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), gridMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -3.1, 0);
        scene.add(floor);

        const stage = new THREE.Group();
        stage.position.set(0, 0.22, 0);
        stage.scale.setScalar(0.82);
        scene.add(stage);

        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x18181b,
          metalness: 0.45,
          roughness: 0.55,
        });

        // 1. Upper 3D Audio Input Deck
        const audioGrp = new THREE.Group();
        audioGrp.position.set(0, 0.85, 0.15);
        stage.add(audioGrp);

        const audioTex = makeAudioCardTexture();
        const audioDeck = new THREE.Mesh(
          new RoundedBoxGeometry(2.7, 1.12, 0.1, 4, 0.05),
          [
            bodyMat,
            bodyMat,
            bodyMat,
            bodyMat,
            new THREE.MeshStandardMaterial({
              map: audioTex,
              roughness: 0.52,
              emissive: 0x22d3ee,
              emissiveIntensity: 0.08,
            }),
            bodyMat,
          ],
        );
        audioGrp.add(audioDeck);

        // 16 genuine 3D beveled waveform bars protruding inside open middle band of audio deck
        const waveBars = [];
        const barGeo = new RoundedBoxGeometry(0.085, 0.24, 0.085, 2, 0.02);
        for (let i = 0; i < 16; i++) {
          const mat = new THREE.MeshStandardMaterial({
            color: i % 2 === 0 ? 0x22d3ee : 0x818cf8,
            emissive: i % 2 === 0 ? 0x22d3ee : 0x6366f1,
            emissiveIntensity: 0.65,
            roughness: 0.46,
          });
          const b = new THREE.Mesh(barGeo, mat);
          b.position.set(-1.05 + i * 0.14, -0.06, 0.12);
          audioGrp.add(b);
          waveBars.push({ b, idx: i });
        }

        // 2. Curved 3D Data Conduits from Audio Deck down to Style Carousel
        const conduitXs = [-0.65, 0, 0.65];
        const pktGeo = new THREE.SphereGeometry(0.055, 12, 12);
        const pktMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
        const conduits = conduitXs.map((cx, idx) => {
          const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(cx, 0.25, 0.15),
            new THREE.Vector3(cx * 0.5, -0.15, 0.35),
            new THREE.Vector3(0, -0.55, 0.15),
          ]);
          const mat = createDataFlowShaderMaterial(THREE, {
            pulseColor: 0x22d3ee,
            accentColor: 0x6366f1,
            speed: 1.0 + idx * 0.12,
            pulseCount: 2.0,
            baseOpacity: 0.22,
            glowIntensity: 1.9,
            phaseOffset: idx * 0.3,
          });
          stage.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.02, 8, false), mat));
          const pkt = new THREE.Mesh(pktGeo, pktMat);
          stage.add(pkt);
          return { curve, mat, pkt, idx };
        });

        // 3. Lower 3D Morphing Style Selector Carousel (3 angled 3D cards)
        const carousel = new THREE.Group();
        carousel.position.set(0, -0.82, 0);
        stage.add(carousel);

        const styleSpecs = [
          {
            tag: "PRESET 01",
            title: "Minimal Reel",
            sub: "Clean kinetic type only",
            accent: "#818CF8",
            selected: false,
            angleOffset: -1.15,
          },
          {
            tag: "PRESET 02 // LOCKED",
            title: "Dark Tech 3D",
            sub: "Three.js + Isometric + Bloom",
            accent: "#22D3EE",
            selected: true,
            angleOffset: 0,
          },
          {
            tag: "PRESET 03",
            title: "Docu Explainer",
            sub: "Split screens + B-roll",
            accent: "#10B981",
            selected: false,
            angleOffset: 1.15,
          },
        ];

        const styleCardGeo = new RoundedBoxGeometry(2.1, 1.56, 0.09, 4, 0.05);
        const heroGlassMat = createFresnelGlassMaterial(THREE, {
          baseColor: 0x111116,
          rimColor: 0x6366f1,
          signalColor: 0x22d3ee,
          opacity: 0.38,
          rimPower: 2.0,
        });

        const styleMeshes = styleSpecs.map((ss, idx) => {
          const grp = new THREE.Group();
          const tex = makeStyleOptionTexture(ss.tag, ss.title, ss.sub, ss.accent, ss.selected);
          const mesh = new THREE.Mesh(styleCardGeo, [
            bodyMat,
            bodyMat,
            bodyMat,
            bodyMat,
            new THREE.MeshStandardMaterial({
              map: tex,
              roughness: 0.5,
              emissive: new THREE.Color(ss.accent),
              emissiveIntensity: ss.selected ? 0.12 : 0.04,
            }),
            bodyMat,
          ]);
          grp.add(mesh);

          if (ss.selected) {
            const rim = new THREE.Mesh(
              new RoundedBoxGeometry(2.22, 1.68, 0.05, 3, 0.06),
              heroGlassMat,
            );
            rim.position.z = -0.04;
            grp.add(rim);
          }

          carousel.add(grp);
          return { grp, ss, idx };
        });

        const particles = createSeededParticleField(120, {
          seed: 6699,
          radiusX: 4.0,
          radiusY: 3.6,
          radiusZ: 3.5,
          size: 0.05,
          opacity: 0.68,
        });
        stage.add(particles.points);

        return function poseAt(t) {
          gridMat.uniforms.uTime.value = t;
          particles.update(t);

          const enterAudio = easeOutExpo(smoothstep(0.0, 0.55, t));
          const stylePhase = easeInOutCubic(smoothstep(1.65, 3.1, t));
          const camPan = easeInOutCubic(smoothstep(0.0, duration, t));

          camera.position.set(
            1.6 - camPan * 3.0,
            3.1 - stylePhase * 0.45,
            14.4 - stylePhase * 1.1,
          );
          camera.lookAt(0, -0.42, 0);

          // Audio deck enters smoothly and pulses 3D waveform bars
          audioGrp.scale.setScalar(0.84 + 0.16 * enterAudio);
          audioGrp.rotation.x = 0.08 * Math.sin(t * 1.4);
          waveBars.forEach(({ b, idx }) => {
            const amp = 0.28 + 0.85 * (0.5 + 0.5 * Math.sin(t * 9.0 + idx * 0.65));
            b.scale.y = amp * enterAudio;
          });

          // Conduits stream particles downward once audio enters
          const flowVis = smoothstep(0.45, 1.15, t);
          conduits.forEach(({ curve, mat, pkt, idx }) => {
            mat.uniforms.uTime.value = t;
            mat.uniforms.uGlow.value = 1.9 * flowVis;
            pkt.visible = flowVis > 0.1;
            const u = (t * 0.65 + idx * 0.33) % 1;
            pkt.position.copy(curve.getPointAt(u));
          });

          // Style carousel rotates from cycling presets into locking Preset 02 (Dark Tech 3D) front-center
          const sweep = (1 - stylePhase) * 1.15;
          styleMeshes.forEach(({ grp, ss }) => {
            const ang = ss.angleOffset + sweep;
            const r = 1.85;
            const px = Math.sin(ang) * r;
            const pz = Math.cos(ang) * r - r + (ss.selected ? stylePhase * 0.48 : -0.35);
            grp.position.set(px, 0, pz);
            grp.rotation.y = ang * 0.42;
            const s = ss.selected
              ? 0.78 + 0.28 * stylePhase
              : Math.max(0.55, 0.85 - stylePhase * 0.25);
            grp.scale.setScalar(s * smoothstep(0.3, 1.0, t));
          });

          heroGlassMat.uniforms.uTime.value = t;
          heroGlassMat.uniforms.uHighlight.value = 0.25 + 0.75 * stylePhase;
        };
      },
    },
  );
}
