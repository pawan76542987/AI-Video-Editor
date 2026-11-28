/**
 * Scene 5 — Editing Features Isometric 3D UI Cards (14.42s - 21.20s, dur = 6.78s)
 * Inspired directly by Reference 2: crisp isometric 35.26° orthographic floating glass UI
 * cards with elevated 3D pill tabs, diagonal isometric speed streaks, orbital HUD rings,
 * and LIVE animated visual demos for Captions, Transitions, 3D Motion, and Sound Effects.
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
  clamp01,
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
  createSeededParticleField,
  roundRectPath,
} from "./scene-utils.mjs";

function makeAnimatedCardSurface(spec) {
  const W = 640;
  const H = 416;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  function draw(t, activeAmt) {
    // Base dark precision obsidian glass surface (Dark Precision Tech palette)
    g.fillStyle = "#13131A";
    g.fillRect(0, 0, W, H);

    // Subtle top header wash
    const grad = g.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "rgba(99, 102, 241, 0.24)");
    grad.addColorStop(1, "rgba(34, 211, 238, 0.16)");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, 84);

    g.fillStyle = "#27272A";
    g.fillRect(0, 84, W, 2);

    // Outer card border
    g.strokeStyle = activeAmt > 0.35 ? spec.accent : "rgba(129, 140, 248, 0.45)";
    g.lineWidth = activeAmt > 0.35 ? 6 : 4;
    roundRectPath(g, 5, 5, W - 10, H - 10, 24);
    g.stroke();

    // Window dots on right so top-left 3D pill tab never covers tag
    ["#F43F5E", "#F59E0B", "#10B981"].forEach((col, i) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(W - 88 + i * 24, 42, 7, 0, Math.PI * 2);
      g.fill();
    });

    g.fillStyle = spec.accent;
    g.font = '700 21px "JetBrains Mono", monospace';
    g.fillText(spec.tag, 252, 50);

    // Title
    g.fillStyle = "#F4F4F5";
    g.font = '700 38px "Space Grotesk", sans-serif';
    g.fillText(spec.title, 34, 142);

    // Card-specific LIVE animation
    if (spec.kind === "captions") {
      // Animated word-by-word caption highlight sweep
      const words = ["KYA", "AI", "POORI", "VIDEO", "EDIT?"];
      const activeIdx = Math.floor((t * 2.2) % words.length);
      let wx = 34;
      words.forEach((w, idx) => {
        const isOn = idx === activeIdx;
        const padW = w.length * 19 + 28;
        roundRectPath(g, wx, 184, padW, 56, 12);
        g.fillStyle = isOn ? "rgba(34, 211, 238, 0.28)" : "#09090B";
        g.fill();
        g.strokeStyle = isOn ? "#22D3EE" : "#27272A";
        g.lineWidth = isOn ? 3 : 2;
        g.stroke();

        g.fillStyle = isOn ? "#22D3EE" : "#D4D4D8";
        g.font = '700 24px "Inter", sans-serif';
        g.fillText(w, wx + 14, 221);
        wx += padW + 10;
      });

      // Live caption timeline sync track
      roundRectPath(g, 34, 278, W - 68, 92, 16);
      g.fillStyle = "#09090B";
      g.fill();
      g.strokeStyle = "#27272A";
      g.stroke();

      for (let i = 0; i < 6; i++) {
        const active = i === activeIdx % 6;
        roundRectPath(g, 52 + i * 92, 304, 80, 40, 10);
        g.fillStyle = active ? "#22D3EE" : "#6366F1";
        g.globalAlpha = active ? 0.95 : 0.4;
        g.fill();
      }
      g.globalAlpha = 1;
    } else if (spec.kind === "transitions") {
      // Animated split wipe + cubic-bezier ease curve with moving dot
      const prog = 0.5 - 0.5 * Math.cos(t * 2.6);
      const easeProg = 1 - Math.pow(1 - prog, 3);

      // Left box: animated frame wipe preview
      roundRectPath(g, 34, 174, 268, 200, 16);
      g.fillStyle = "#09090B";
      g.fill();
      g.strokeStyle = "#27272A";
      g.stroke();

      const splitX = 34 + Math.round(easeProg * 268);
      g.save();
      roundRectPath(g, 34, 174, 268, 200, 16);
      g.clip();
      g.fillStyle = "rgba(99, 102, 241, 0.32)";
      g.fillRect(34, 174, splitX - 34, 200);
      g.fillStyle = "#22D3EE";
      g.fillRect(splitX - 3, 174, 6, 200);
      g.restore();

      g.fillStyle = "#F4F4F5";
      g.font = '700 22px "JetBrains Mono", monospace';
      g.fillText("WIPE", 62, 282);

      // Right box: cubic-bezier easing curve + animated dot
      roundRectPath(g, 326, 174, 280, 200, 16);
      g.fillStyle = "#09090B";
      g.fill();
      g.strokeStyle = "#27272A";
      g.stroke();

      g.strokeStyle = "#6366F1";
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(356, 344);
      g.bezierCurveTo(390, 210, 470, 204, 576, 204);
      g.stroke();

      const dx = 356 + easeProg * 220;
      const dy = 344 - (1 - Math.pow(1 - easeProg, 3)) * 140;
      g.fillStyle = "#22D3EE";
      g.beginPath();
      g.arc(dx, dy, 10, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = "#A1A1AA";
      g.font = '600 18px "JetBrains Mono", monospace';
      g.fillText("EXPO.OUT", 356, 356);
    } else if (spec.kind === "motion") {
      // Motion Graphics Card (paired with real 3D wireframe mesh hovering in front!)
      roundRectPath(g, 34, 174, W - 68, 200, 16);
      g.fillStyle = "#09090B";
      g.fill();
      g.strokeStyle = "#27272A";
      g.stroke();

      // Right side telemetry readout (left side clears space for the floating 3D mesh!)
      g.fillStyle = "#22D3EE";
      g.font = '700 24px "JetBrains Mono", monospace';
      g.fillText("WEBGL2 // 3D", 320, 224);

      g.fillStyle = "#E4E4E7";
      g.font = '600 22px "JetBrains Mono", monospace';
      g.fillText("GSAP + GLSL", 320, 268);

      const pulseW = Math.round((0.4 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.4))) * 240);
      roundRectPath(g, 320, 304, 248, 22, 8);
      g.fillStyle = "#18181B";
      g.fill();
      roundRectPath(g, 320, 304, pulseW, 22, 8);
      g.fillStyle = "#818CF8";
      g.fill();
    } else {
      // Sound Effects: 14 live EQ bars + active SFX pills
      roundRectPath(g, 34, 174, W - 68, 134, 16);
      g.fillStyle = "#09090B";
      g.fill();
      g.strokeStyle = "#27272A";
      g.stroke();

      for (let i = 0; i < 14; i++) {
        const amp = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 8.0 + i * 0.75));
        const bh = Math.round(amp * 94);
        const bx = 56 + i * 38;
        g.fillStyle = i % 3 === 0 ? "#22D3EE" : i % 2 === 0 ? "#6366F1" : "#10B981";
        roundRectPath(g, bx, 294 - bh, 24, bh, 6);
        g.fill();
      }

      const tags = ["WHOOSH", "POP", "CLICK", "-14 LUFS"];
      const activeTag = Math.floor((t * 1.8) % 3);
      tags.forEach((lbl, idx) => {
        const isOn = idx === activeTag || idx === 3;
        roundRectPath(g, 34 + idx * 144, 326, 134, 48, 10);
        g.fillStyle = isOn ? "rgba(16, 185, 129, 0.22)" : "#18181B";
        g.fill();
        g.strokeStyle = isOn ? "#10B981" : "#27272A";
        g.stroke();
        g.fillStyle = isOn ? "#6EE7B7" : "#A1A1AA";
        g.font = '700 18px "JetBrains Mono", monospace';
        g.fillText(lbl, 46 + idx * 144, 357);
      });
    }

    tex.needsUpdate = true;
  }

  draw(0, 0);
  return { tex, draw };
}

function makePillTabTexture(label, bgHex, fgHex) {
  const c = document.createElement("canvas");
  c.width = 280;
  c.height = 84;
  const g = c.getContext("2d");
  g.fillStyle = bgHex;
  roundRectPath(g, 4, 4, 272, 76, 36);
  g.fill();
  g.fillStyle = fgHex;
  g.font = '700 32px "JetBrains Mono", monospace';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(label, 140, 44);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function mountFeatures3D({ canvas, timeline, duration = 6.78 }) {
  const frustum = 5.75;
  const aspect = 1080 / 1920;
  const camera = new THREE.OrthographicCamera(
    -frustum * aspect,
    frustum * aspect,
    frustum,
    -frustum,
    0.1,
    100,
  );
  // True 35.26° isometric camera position; lookAt(0, -0.66, 0) puts cards cleanly in y: 495..1050
  const camPos = new THREE.Vector3(11.5, 9.6, 11.5);
  const lookTarget = new THREE.Vector3(0, -0.66, 0);
  camera.position.copy(camPos);
  camera.lookAt(lookTarget);

  // Compute exact orthonormal camera basis so we place isometric cards cleanly in screen space!
  const forward = lookTarget.clone().sub(camPos).normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();

  return createThreeStage(
    THREE,
    { EffectComposer, RenderPass, UnrealBloomPass, OutputPass },
    {
      canvas,
      width: 1080,
      height: 1920,
      readyKey: "features_3d",
      clearColor: 0x09090b,
      exposure: 1.04,
      bloom: { strength: 0.32, radius: 0.3, threshold: 0.8 },
      camera,
      seed: 5055,
      duration,
      timeline,
      buildScene: ({ scene }) => {
        addPrecisionLighting(scene);

        const gridMat = createTechGridShaderMaterial(THREE, {
          gridScale: 1.0,
          fadeRadius: 16.0,
        });
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), gridMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -3.5, 0);
        scene.add(floor);

        const stage = new THREE.Group();
        scene.add(stage);

        // Reference 2 signature diagonal isometric streak bars & orbital HUD rings
        const streakSpecs = [
          { sx: -2.0, sy: 1.35, d: -3.2, len: 2.0, col: 0x22d3ee, speed: 0.7 },
          { sx: 1.9, sy: 1.25, d: -3.4, len: 1.7, col: 0x6366f1, speed: 0.9 },
          { sx: -2.15, sy: -0.1, d: -3.0, len: 2.3, col: 0x818cf8, speed: 0.6 },
          { sx: 2.05, sy: -0.35, d: -3.2, len: 1.8, col: 0x22d3ee, speed: 0.8 },
          { sx: -1.75, sy: -1.55, d: -3.0, len: 2.1, col: 0x10b981, speed: 0.75 },
          { sx: 1.7, sy: -1.65, d: -2.9, len: 1.8, col: 0x22d3ee, speed: 0.85 },
        ];
        const streaks = streakSpecs.map((ss, idx) => {
          const mat = new THREE.MeshBasicMaterial({
            color: ss.col,
            transparent: true,
            opacity: 0.36,
          });
          const mesh = new THREE.Mesh(new RoundedBoxGeometry(ss.len, 0.045, 0.045, 2, 0.02), mat);
          mesh.rotation.y = Math.PI / 4;
          mesh.rotation.x = -0.22;
          stage.add(mesh);
          return { mesh, ss, idx };
        });

        // Subtle orbital HUD ring behind center (Ref 2 circular widget accent)
        const hudRing = new THREE.Mesh(
          new THREE.RingGeometry(1.1, 1.18, 64),
          new THREE.MeshBasicMaterial({
            color: 0x22d3ee,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.35,
          }),
        );
        hudRing.position.copy(
          right.clone().multiplyScalar(0).add(up.clone().multiplyScalar(0.1)).add(forward.clone().multiplyScalar(2.6)),
        );
        hudRing.lookAt(camPos);
        stage.add(hudRing);

        // 4 Isometric UI Cards in non-overlapping screen positions inside y: 480..1070
        // Note: camera-space visible X is [-3.03, +3.03], prime Y band is [-1.70, +1.70]
        const CARD_SPECS = [
          {
            kind: "captions",
            tag: "01 // AUTO CAPTIONS",
            title: "Word-Locked Sync",
            pill: "CC // SYNC",
            pillBg: "#22D3EE",
            pillFg: "#09090B",
            accent: "#22D3EE",
            sx: -1.16,
            sy: 0.96,
            depth: 0.4,
            winStart: 0.05,
            winEnd: 1.6,
          },
          {
            kind: "transitions",
            tag: "02 // SMOOTH EASE",
            title: "Precision Wipes",
            pill: "TR // EASE",
            pillBg: "#6366F1",
            pillFg: "#F4F4F5",
            accent: "#818CF8",
            sx: 1.18,
            sy: 0.68,
            depth: -0.2,
            winStart: 1.6,
            winEnd: 2.85,
          },
          {
            kind: "motion",
            tag: "03 // 3D GRAPHICS",
            title: "Three.js + GLSL",
            pill: "3D // MESH",
            pillBg: "#22D3EE",
            pillFg: "#09090B",
            accent: "#22D3EE",
            sx: -1.16,
            sy: -0.74,
            depth: 0.1,
            winStart: 2.85,
            winEnd: 4.15,
          },
          {
            kind: "sfx",
            tag: "04 // SOUND DESIGN",
            title: "EQ & Micro-SFX",
            pill: "FX // AUDIO",
            pillBg: "#10B981",
            pillFg: "#09090B",
            accent: "#10B981",
            sx: 1.18,
            sy: -1.0,
            depth: 0.55,
            winStart: 4.15,
            winEnd: 5.3,
          },
        ];

        const cardGeo = new RoundedBoxGeometry(2.22, 1.44, 0.09, 4, 0.06);
        const backGeo = new RoundedBoxGeometry(2.32, 1.54, 0.05, 4, 0.07);
        const pillGeo = new RoundedBoxGeometry(0.86, 0.26, 0.06, 3, 0.12);
        const bodyMat = new THREE.MeshStandardMaterial({
          color: 0x18181b,
          metalness: 0.4,
          roughness: 0.58,
        });

        let motionOrbMesh = null;
        let motionOrbRing = null;

        const cards = CARD_SPECS.map((spec, idx) => {
          const grp = new THREE.Group();
          const animTex = makeAnimatedCardSurface(spec);

          const faceMat = new THREE.MeshStandardMaterial({
            map: animTex.tex,
            metalness: 0.05,
            roughness: 0.58,
            emissive: new THREE.Color(spec.accent),
            emissiveIntensity: 0.06,
          });
          const cardMesh = new THREE.Mesh(cardGeo, [
            bodyMat,
            bodyMat,
            bodyMat,
            bodyMat,
            faceMat,
            bodyMat,
          ]);
          grp.add(cardMesh);

          const glassMat = createFresnelGlassMaterial(THREE, {
            baseColor: 0x111116,
            rimColor: 0x6366f1,
            signalColor: new THREE.Color(spec.accent).getHex(),
            opacity: 0.36,
            rimPower: 2.1,
            sheenSpeed: 0.45,
          });
          const backplate = new THREE.Mesh(backGeo, glassMat);
          backplate.position.z = -0.07;
          grp.add(backplate);

          // Protruding 3D Floating Pill Tab (Ref 2 signature!)
          const pillTex = makePillTabTexture(spec.pill, spec.pillBg, spec.pillFg);
          const pillMesh = new THREE.Mesh(pillGeo, [
            bodyMat,
            bodyMat,
            bodyMat,
            bodyMat,
            new THREE.MeshStandardMaterial({
              map: pillTex,
              roughness: 0.45,
              emissive: new THREE.Color(spec.pillBg),
              emissiveIntensity: 0.18,
            }),
            bodyMat,
          ]);
          pillMesh.position.set(-0.62, 0.72, 0.13);
          grp.add(pillMesh);

          // Add genuine miniature 3D geometry hovering in front of Card 3 (Motion Graphics)
          if (spec.kind === "motion") {
            motionOrbMesh = new THREE.Mesh(
              new THREE.IcosahedronGeometry(0.24, 0),
              new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true }),
            );
            motionOrbMesh.position.set(-0.56, -0.22, 0.28);
            grp.add(motionOrbMesh);

            motionOrbRing = new THREE.Mesh(
              new THREE.TorusGeometry(0.32, 0.018, 10, 48),
              new THREE.MeshBasicMaterial({ color: 0x818cf8 }),
            );
            motionOrbRing.position.set(-0.56, -0.22, 0.28);
            grp.add(motionOrbRing);
          }

          // Isometric orientation tilted crisply toward orthographic camera
          grp.rotation.order = "YXZ";
          grp.rotation.y = Math.PI / 4;
          grp.rotation.x = -0.2;

          const baseWorld = right
            .clone()
            .multiplyScalar(spec.sx)
            .add(up.clone().multiplyScalar(spec.sy))
            .add(forward.clone().multiplyScalar(-spec.depth));
          grp.position.copy(baseWorld);
          stage.add(grp);

          return { grp, baseWorld, animTex, glassMat, faceMat, spec, idx };
        });

        // Glowing 3D shader conduits linking the 4 cards in isometric space
        const linkPairs = [
          [0, 1],
          [1, 3],
          [0, 2],
          [2, 3],
        ];
        const linkMats = linkPairs.map(([a, b], idx) => {
          const pA = cards[a].baseWorld;
          const pB = cards[b].baseWorld;
          const mid = pA.clone().lerp(pB, 0.5).add(forward.clone().multiplyScalar(0.6));
          const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);
          const mat = createDataFlowShaderMaterial(THREE, {
            pulseColor: 0x22d3ee,
            accentColor: 0x6366f1,
            speed: 0.82 + idx * 0.12,
            pulseCount: 2.0,
            baseOpacity: 0.2,
            glowIntensity: 1.9,
            phaseOffset: idx * 0.25,
          });
          stage.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, 0.02, 8, false), mat));
          return mat;
        });

        const particles = createSeededParticleField(120, {
          seed: 5522,
          radiusX: 4.0,
          radiusY: 4.5,
          radiusZ: 4.0,
          size: 0.05,
          opacity: 0.72,
        });
        stage.add(particles.points);

        return function poseAt(t) {
          gridMat.uniforms.uTime.value = t;
          particles.update(t);

          const pan = easeInOutCubic(smoothstep(0.0, duration, t));
          const camOffset = right.clone().multiplyScalar((pan - 0.5) * 0.45);
          camera.position.copy(camPos).add(camOffset);
          camera.lookAt(lookTarget.clone().add(camOffset.multiplyScalar(0.4)));

          const allGlow = smoothstep(5.2, 5.85, t);

          cards.forEach(({ grp, baseWorld, animTex, glassMat, faceMat, spec, idx }) => {
            const enter = easeOutExpo(smoothstep(idx * 0.14, 0.65 + idx * 0.14, t));
            // Spotlight bump during this card's exact spoken phrase, plus group finale at 5.25s
            const spotIn = smoothstep(spec.winStart - 0.15, spec.winStart + 0.18, t);
            const spotOut = 1 - smoothstep(spec.winEnd - 0.15, spec.winEnd + 0.2, t);
            const spotlight = Math.max(spotIn * spotOut, allGlow * 0.85);

            const floatVec = up.clone().multiplyScalar(Math.sin(t * 2.0 + idx * 1.4) * 0.07);
            const liftVec = forward.clone().multiplyScalar(-0.65 * spotlight);
            const enterSlide = up.clone().multiplyScalar(-(1 - enter) * 1.4);

            grp.position.copy(baseWorld).add(floatVec).add(liftVec).add(enterSlide);
            grp.scale.setScalar((0.78 + 0.22 * enter) * (0.96 + 0.1 * spotlight));
            grp.rotation.y = Math.PI / 4 + Math.sin(t * 1.1 + idx) * 0.03;

            animTex.draw(t, spotlight);
            glassMat.uniforms.uTime.value = t;
            glassMat.uniforms.uHighlight.value = 0.2 + 0.8 * spotlight;
            faceMat.emissiveIntensity = 0.04 + 0.12 * spotlight;
          });

          if (motionOrbMesh && motionOrbRing) {
            motionOrbMesh.rotation.y = t * 1.8;
            motionOrbMesh.rotation.x = t * 0.9;
            motionOrbRing.rotation.x = 0.6 + t * 0.8;
            motionOrbRing.rotation.y = -t * 1.3;
          }

          hudRing.rotation.z = t * 0.6;
          streaks.forEach(({ mesh, ss, idx }) => {
            const driftAmt = ((t * ss.speed + idx * 0.4) % 3.0) - 1.5;
            const pos = right
              .clone()
              .multiplyScalar(ss.sx + driftAmt * 0.35)
              .add(up.clone().multiplyScalar(ss.sy - driftAmt * 0.25))
              .add(forward.clone().multiplyScalar(-ss.d));
            mesh.position.copy(pos);
          });

          const linkVis = smoothstep(0.4, 1.0, t);
          linkMats.forEach((m) => {
            m.uniforms.uTime.value = t;
            m.uniforms.uGlow.value = (1.6 + allGlow * 1.1) * linkVis;
          });
        };
      },
    },
  );
}
