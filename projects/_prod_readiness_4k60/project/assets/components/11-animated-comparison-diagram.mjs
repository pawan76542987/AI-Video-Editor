/**
 * Component 11 — Animated Comparison Diagram
 * Includes:
 *  - create3DComparisonMorph: double-sided 3D deck + peripheral clutter slabs swept by cyan laser beam
 *    into a single unified outcome with halo ring (from approved Scene 2 ditch-old-3d architecture).
 *  - createAnimatedComparisonDiagram: responsive 3D comparison cards (left/right in 16:9, stacked in 9:16).
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeInOutCubic, easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { createCanvasTexture, HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makeCompFaceTex({ tag, title, metricLabel, accent, bullets }) {
  return createCanvasTexture(640, 420, (g, W, H) => {
    g.fillStyle = "#121218";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = accent;
    g.lineWidth = 6;
    roundRectPath(g, 5, 5, W - 10, H - 10, 22);
    g.stroke();

    g.fillStyle = accent;
    g.font = '700 22px "JetBrains Mono", monospace';
    g.fillText(tag, 32, 54);

    g.fillStyle = "#F4F4F5";
    g.font = '700 42px "Space Grotesk", sans-serif';
    g.fillText(title, 32, 114);

    g.fillStyle = accent;
    g.font = '700 32px "JetBrains Mono", monospace';
    g.fillText(metricLabel, 32, 166);

    bullets.forEach((b, idx) => {
      const y = 212 + idx * 62;
      roundRectPath(g, 32, y, W - 64, 48, 10);
      g.fillStyle = "#09090B";
      g.fill();
      g.strokeStyle = "#27272A";
      g.stroke();
      g.fillStyle = "#D4D4D8";
      g.font = '600 22px "JetBrains Mono", monospace';
      g.fillText(b, 50, y + 32);
    });
  }).tex;
}

export function createAnimatedComparisonDiagram(opts = {}) {
  const {
    isPortrait = true,
    beforeSpec = {
      tag: "BEFORE // MANUAL",
      title: "Complex Workflow",
      metricLabel: "4.5 HRS · 6 TRACKS",
      accent: "#F43F5E",
      bullets: ["142 MANUAL KEYFRAMES", "RENDER QUEUE STALLS", "$59 / MO SUBSCRIPTION"],
    },
    afterSpec = {
      tag: "AFTER // AI ENGINE",
      title: "Unified Pipeline",
      metricLabel: "1-PASS · 4K @ 60 FPS",
      accent: "#22D3EE",
      bullets: ["AUTO WORD TIMESTAMPS", "DETERMINISTIC THREE.JS", "$0 · LOCAL MASTERING"],
    },
    morphWindow = [1.5, 2.45],
  } = opts;

  const group = new THREE.Group();
  const bodyMat = MATERIAL_PRESETS.obsidianChassis();
  const cw = isPortrait ? 2.45 : 2.35;
  const ch = isPortrait ? 1.56 : 1.55;
  const geo = new RoundedBoxGeometry(cw, ch, 0.1, 4, 0.05);

  const bTex = makeCompFaceTex(beforeSpec);
  const aTex = makeCompFaceTex(afterSpec);
  const bColor = resolveColorHex(beforeSpec.accent || "#F43F5E", HEX.error);
  const aColor = resolveColorHex(afterSpec.accent || "#22D3EE", HEX.signal);

  const beforeCard = new THREE.Mesh(geo, [
    bodyMat,
    bodyMat,
    bodyMat,
    bodyMat,
    MATERIAL_PRESETS.screenFace(bTex, bColor, 0.08),
    bodyMat,
  ]);
  const afterCard = new THREE.Mesh(geo, [
    bodyMat,
    bodyMat,
    bodyMat,
    bodyMat,
    MATERIAL_PRESETS.screenFace(aTex, aColor, 0.1),
    bodyMat,
  ]);

  if (isPortrait) {
    beforeCard.position.set(0, 0.92, -0.1);
    afterCard.position.set(0, -0.92, 0.15);
  } else {
    beforeCard.position.set(-1.5, 0, -0.1);
    beforeCard.rotation.y = 0.22;
    afterCard.position.set(1.5, 0, 0.15);
    afterCard.rotation.y = -0.22;
  }

  group.add(beforeCard, afterCard);

  const scanPlane = new THREE.Mesh(
    new RoundedBoxGeometry(isPortrait ? 2.9 : 2.1, 0.05, 0.34, 2, 0.02),
    new THREE.MeshBasicMaterial({ color: HEX.signal, transparent: true, opacity: 0 }),
  );
  group.add(scanPlane);

  function update(t) {
    const e1 = easeOutExpo(smoothstep(0.0, 0.55, t));
    const morph = easeInOutCubic(smoothstep(morphWindow[0], morphWindow[1], t));
    beforeCard.scale.setScalar((0.85 + 0.15 * e1) * (1 - morph * 0.08));
    afterCard.scale.setScalar(0.82 + 0.18 * morph + 0.08 * e1);

    const w = t >= morphWindow[0] - 0.1 && t <= morphWindow[1] + 0.1
      ? Math.sin(smoothstep(morphWindow[0] - 0.1, morphWindow[1] + 0.1, t) * Math.PI)
      : 0;
    scanPlane.visible = w > 0.02;
    scanPlane.material.opacity = w * 0.85;
    if (isPortrait) {
      scanPlane.position.set(0, 1.5 - morph * 3.0, 0.32);
    } else {
      scanPlane.position.set(-2.4 + morph * 4.8, 0, 0.35);
      scanPlane.rotation.z = Math.PI / 2;
    }
  }

  return { group, beforeCard, afterCard, scanPlane, update };
}

export function create3DComparisonMorph(opts = {}) {
  const {
    beforeSpec = {
      tag: "BEFORE // MANUAL NLE",
      title: "Fragmented Timeline",
      metricLabel: "4.5 HRS · $59/MO",
      accent: "#F43F5E",
      bullets: ["142 MANUAL CLIPS", "UNSYNCED AUDIO KEYFRAMES", "SLOW EXPORT QUEUE"],
    },
    afterSpec = {
      tag: "AFTER // HYPERFRAMES",
      title: "1-Pass AI Render",
      metricLabel: "NATIVE 4K60 · $0",
      accent: "#22D3EE",
      bullets: ["THREE.JS + SHADERS", "WORD-LOCKED CAPTIONS", "-14.0 LUFS MASTER"],
    },
    morphWindow = [1.65, 2.55],
  } = opts;

  const group = new THREE.Group();
  const bodyMat = MATERIAL_PRESETS.obsidianChassis();
  const frontTex = makeCompFaceTex(beforeSpec);
  const backTex = makeCompFaceTex(afterSpec);
  const bCol = resolveColorHex(beforeSpec.accent || "#F43F5E", HEX.error);
  const aCol = resolveColorHex(afterSpec.accent || "#22D3EE", HEX.signal);

  const deck = new THREE.Mesh(
    new RoundedBoxGeometry(2.65, 1.66, 0.12, 4, 0.06),
    [
      bodyMat,
      bodyMat,
      bodyMat,
      bodyMat,
      MATERIAL_PRESETS.screenFace(frontTex, bCol, 0.06),
      MATERIAL_PRESETS.screenFace(backTex, aCol, 0.12),
    ],
  );
  group.add(deck);

  const glassMat = createFresnelGlassMaterial(THREE, { baseColor: 0x111114, rimColor: bCol, signalColor: aCol, opacity: 0.35 });
  const collar = new THREE.Mesh(new RoundedBoxGeometry(2.76, 1.77, 0.06, 3, 0.07), glassMat);
  group.add(collar);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.9, 0.02, 12, 96),
    MATERIAL_PRESETS.glowEmissive(aCol, 0.9, 0),
  );
  group.add(ring);

  function update(t) {
    const morph = easeInOutCubic(smoothstep(morphWindow[0], morphWindow[1], t));
    deck.rotation.y = morph * Math.PI;
    collar.rotation.y = morph * Math.PI;
    glassMat.uniforms.uTime.value = t;
    glassMat.uniforms.uHighlight.value = 0.15 + morph * 0.8;
    glassMat.uniforms.uRimColor.value.setHex(morph > 0.5 ? aCol : bCol);

    ring.material.opacity = morph * 0.72;
    ring.rotation.x = 0.55 + Math.sin(t * 1.2) * 0.08;
    ring.rotation.y = t * 0.75;
    ring.scale.setScalar(0.72 + 0.28 * morph);
  }

  return { group, deck, collar, ring, glassMat, update };
}
