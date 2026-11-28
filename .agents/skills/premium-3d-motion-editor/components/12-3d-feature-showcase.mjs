/**
 * Component 12 — 3D Feature Showcase Carousel
 * Rotating 3D semicircular preset selector locking onto the chosen feature card front-center.
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeInOutCubic, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { createCanvasTexture, HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makeFeatureOptionTex(opt, selected) {
  return createCanvasTexture(560, 420, (g, W, H) => {
    g.fillStyle = selected ? "#141422" : "#111116";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = opt.accent || "#22D3EE";
    g.lineWidth = selected ? 7 : 4;
    roundRectPath(g, 6, 6, W - 12, H - 12, 24);
    g.stroke();

    g.fillStyle = opt.accent || "#22D3EE";
    g.font = '700 24px "JetBrains Mono", monospace';
    g.fillText(opt.tag || "FEATURE", 32, 56);

    g.fillStyle = "#F4F4F5";
    g.font = '700 44px "Space Grotesk", sans-serif';
    g.fillText(opt.title || "Preset", 32, 134);

    g.fillStyle = "#A1A1AA";
    g.font = '500 24px "Inter", sans-serif';
    g.fillText(opt.subtitle || "GPU accelerated module", 32, 180);

    const pills = opt.badges || ["4K UHD", "60 FPS", "3D + SFX"];
    pills.slice(0, 3).forEach((p, i) => {
      roundRectPath(g, 32 + i * 166, 252, 152, 52, 12);
      g.fillStyle = selected ? "rgba(34, 211, 238, 0.20)" : "#09090B";
      g.fill();
      g.strokeStyle = selected ? "#22D3EE" : "#27272A";
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = selected ? "#A5F3FC" : "#A1A1AA";
      g.font = '700 20px "JetBrains Mono", monospace';
      g.fillText(p, 46 + i * 166, 286);
    });

    if (selected) {
      roundRectPath(g, 32, 336, W - 64, 52, 12);
      g.fillStyle = "rgba(16, 185, 129, 0.22)";
      g.fill();
      g.strokeStyle = "#10B981";
      g.stroke();
      g.fillStyle = "#6EE7B7";
      g.font = '700 22px "JetBrains Mono", monospace';
      g.fillText("ACTIVE FEATURE // SELECTED", 96, 369);
    }
  }).tex;
}

export function create3DFeatureShowcase(opts = {}) {
  const {
    features = [
      { tag: "PRESET 01", title: "Minimal Reel", subtitle: "Clean kinetic type only", accent: "#818CF8", badges: ["1080p", "30 FPS", "FAST"] },
      { tag: "PRESET 02", title: "Dark Tech 3D", subtitle: "Three.js + Isometric + Bloom", accent: "#22D3EE", badges: ["4K UHD", "60 FPS", "WEBGL2"], selected: true },
      { tag: "PRESET 03", title: "Docu Explainer", subtitle: "Split screens + Technical DAG", accent: "#10B981", badges: ["16:9", "60 FPS", "LUFS"] },
    ],
    radius = 1.9,
    lockWindow = [1.2, 2.8],
  } = opts;

  const group = new THREE.Group();
  const bodyMat = MATERIAL_PRESETS.obsidianChassis();
  const cardGeo = new RoundedBoxGeometry(2.1, 1.56, 0.09, 4, 0.05);
  const heroGlassMat = createFresnelGlassMaterial(THREE, { baseColor: 0x111116, rimColor: HEX.primary, signalColor: HEX.signal, opacity: 0.38 });

  const selectedIdx = Math.max(0, features.findIndex((f) => f.selected));
  const stepAng = 1.15;

  const items = features.map((f, idx) => {
    const grp = new THREE.Group();
    const isSel = idx === selectedIdx;
    const tex = makeFeatureOptionTex(f, isSel);
    const col = resolveColorHex(f.accent || "#22D3EE");
    const faceMat = MATERIAL_PRESETS.screenFace(tex, col, isSel ? 0.12 : 0.04);
    grp.add(new THREE.Mesh(cardGeo, [bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat]));

    if (isSel) {
      const rim = new THREE.Mesh(new RoundedBoxGeometry(2.22, 1.68, 0.05, 3, 0.06), heroGlassMat);
      rim.position.z = -0.04;
      grp.add(rim);
    }

    group.add(grp);
    return { grp, isSel, angleOffset: (idx - selectedIdx) * stepAng, idx };
  });

  function update(t) {
    const phase = easeInOutCubic(smoothstep(lockWindow[0], lockWindow[1], t));
    const sweep = (1 - phase) * stepAng;
    const enter = smoothstep(0.0, 0.65, t);

    items.forEach(({ grp, isSel, angleOffset }) => {
      const ang = angleOffset + sweep;
      const px = Math.sin(ang) * radius;
      const pz = Math.cos(ang) * radius - radius + (isSel ? phase * 0.5 : -0.35);
      grp.position.set(px, 0, pz);
      grp.rotation.y = ang * 0.42;
      const sc = isSel ? 0.8 + 0.26 * phase : Math.max(0.56, 0.86 - phase * 0.25);
      grp.scale.setScalar(sc * enter);
    });

    heroGlassMat.uniforms.uTime.value = t;
    heroGlassMat.uniforms.uHighlight.value = 0.25 + 0.75 * phase;
  }

  return { group, items, update };
}
