/**
 * Component 19 — 3D Product Showcase
 * Multi-form-factor 3D chassis ("phone-9x16" | "display-16x9" | "tablet-4x3" | "saas-window")
 * with Fresnel bezel glass, live CanvasTexture UI renderer, orbital halo ring, and responsive framing.
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

const DIMENSIONS = {
  "phone-9x16": { w: 1.52, h: 2.7, d: 0.12, texW: 540, texH: 960, haloR: 1.48 },
  "display-16x9": { w: 3.1, h: 1.78, d: 0.12, texW: 960, texH: 540, haloR: 2.05 },
  "tablet-4x3": { w: 2.3, h: 1.75, d: 0.11, texW: 800, texH: 600, haloR: 1.72 },
  "saas-window": { w: 2.8, h: 1.8, d: 0.09, texW: 960, texH: 616, haloR: 1.9 },
};

function defaultDrawScreen({ title, subtitle, accent }) {
  return (g, t, assembleAmt, { W, H }) => {
    g.fillStyle = "#0F0F16";
    g.fillRect(0, 0, W, H);
    const grad = g.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "rgba(99, 102, 241, 0.28)");
    grad.addColorStop(1, "rgba(34, 211, 238, 0.22)");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, 90);

    g.fillStyle = accent;
    g.font = '700 22px "JetBrains Mono", monospace';
    g.fillText(subtitle, 28, 54);

    roundRectPath(g, 28, 118, W - 56, H - 230, 22);
    g.fillStyle = "#09090B";
    g.fill();
    g.strokeStyle = "#6366F1";
    g.lineWidth = 3;
    g.stroke();

    g.fillStyle = "#F4F4F5";
    g.font = '700 44px "Space Grotesk", sans-serif';
    g.fillText(title, 58, 198);

    const bars = 14;
    const bw = Math.floor((W - 140) / bars);
    for (let i = 0; i < bars; i++) {
      const h = 24 + Math.round(78 * (0.5 + 0.5 * Math.sin(t * 7.2 + i * 0.6)) * assembleAmt);
      g.fillStyle = i % 2 === 0 ? accent : "#818CF8";
      roundRectPath(g, 58 + i * (bw + 4), H - 150 - h, bw - 6, h, 6);
      g.fill();
    }

    g.strokeStyle = accent;
    g.lineWidth = 5;
    roundRectPath(g, 4, 4, W - 8, H - 8, 26);
    g.stroke();
  };
}

export function create3DProductShowcase(opts = {}) {
  const {
    formFactor = "phone-9x16",
    title = "4K @ 60 FPS",
    subtitle = "HYPERFRAMES // SHOWCASE",
    accent = "#22D3EE",
    drawScreen = null,
    withHaloRing = true,
    revealWindow = [0.0, 1.3],
  } = opts;

  const dims = DIMENSIONS[formFactor] || DIMENSIONS["phone-9x16"];
  const cHex = resolveColorHex(accent, HEX.signal);
  const group = new THREE.Group();

  const canvas = document.createElement("canvas");
  canvas.width = dims.texW;
  canvas.height = dims.texH;
  const ctx = canvas.getContext("2d");
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const renderScreen = typeof drawScreen === "function"
    ? drawScreen
    : defaultDrawScreen({ title, subtitle, accent });

  const bodyMat = MATERIAL_PRESETS.obsidianChassis();
  const faceMat = MATERIAL_PRESETS.screenFace(tex, cHex, 0.08);
  const chassis = new THREE.Mesh(
    new RoundedBoxGeometry(dims.w, dims.h, dims.d, 4, 0.08),
    [bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat],
  );
  group.add(chassis);

  const bezelMat = createFresnelGlassMaterial(THREE, {
    baseColor: 0x101016,
    rimColor: HEX.primary,
    signalColor: cHex,
    opacity: 0.34,
    rimPower: 2.1,
  });
  const bezel = new THREE.Mesh(
    new RoundedBoxGeometry(dims.w + 0.1, dims.h + 0.1, dims.d * 0.6, 4, 0.09),
    bezelMat,
  );
  bezel.position.z = -0.04;
  group.add(bezel);

  let haloRing = null;
  if (withHaloRing) {
    haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(dims.haloR, 0.018, 12, 96),
      MATERIAL_PRESETS.glowEmissive(cHex, 0.85, 0),
    );
    haloRing.position.set(0, 0.12, -0.4);
    group.add(haloRing);
  }

  renderScreen(ctx, 0, 1, { W: dims.texW, H: dims.texH });
  tex.needsUpdate = true;

  function update(t) {
    const enter = easeOutExpo(smoothstep(revealWindow[0], revealWindow[1], t));
    const scale = 0.72 + 0.28 * enter;
    chassis.scale.setScalar(scale);
    bezel.scale.setScalar(scale);
    chassis.rotation.y = (1 - enter) * -0.42 + Math.sin(t * 1.1) * 0.045;
    bezel.rotation.y = chassis.rotation.y;

    renderScreen(ctx, t, enter, { W: dims.texW, H: dims.texH });
    tex.needsUpdate = true;
    bezelMat.uniforms.uTime.value = t;
    bezelMat.uniforms.uHighlight.value = 0.3 + 0.65 * enter;

    if (haloRing) {
      haloRing.material.opacity = smoothstep(revealWindow[1] * 0.6, revealWindow[1] * 1.2, t) * 0.58;
      haloRing.rotation.set(1.18 + Math.sin(t * 1.1) * 0.06, -0.32 + Math.sin(t * 0.85) * 0.2, t * 0.45);
    }
  }

  return { group, chassis, bezel, haloRing, canvas, tex, update };
}
