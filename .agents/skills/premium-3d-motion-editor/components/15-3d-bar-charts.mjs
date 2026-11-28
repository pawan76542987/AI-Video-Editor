/**
 * Component 15 — 3D Extruded Bar Charts
 * Calibrated obsidian baseplate, beveled RoundedBoxGeometry bars, staggered easeOutExpo
 * growth, and floating top value label plates (strictly driven by real input data).
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { createCanvasTexture, HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makeCapLabelTex(labelText, valueText, accentStr) {
  return createCanvasTexture(256, 128, (g, W, H) => {
    g.fillStyle = "#14141C";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = accentStr;
    g.lineWidth = 5;
    roundRectPath(g, 5, 5, W - 10, H - 10, 18);
    g.stroke();

    g.fillStyle = accentStr;
    g.font = '700 34px "JetBrains Mono", monospace';
    g.textAlign = "center";
    g.fillText(valueText, W / 2, 54);

    g.fillStyle = "#D4D4D8";
    g.font = '600 22px "Inter", sans-serif';
    g.fillText(labelText, W / 2, 98);
  }).tex;
}

export function create3DBarCharts(opts = {}) {
  const {
    isPortrait = true,
    bars = [
      { label: "STEP 1", value: 35, valueLabel: "35%", color: "#818CF8" },
      { label: "STEP 2", value: 62, valueLabel: "62%", color: "#6366F1" },
      { label: "STEP 3", value: 88, valueLabel: "88%", color: "#22D3EE" },
      { label: "FINAL", value: 100, valueLabel: "100%", color: "#10B981" },
    ],
    maxHeight = 2.1,
    totalWidth = isPortrait ? 2.45 : 3.6,
    barDepth = 0.42,
    staggerDelay = 0.14,
    growDuration = 0.85,
  } = opts;

  const group = new THREE.Group();
  const baseW = totalWidth + 0.55;
  const sideMat = MATERIAL_PRESETS.obsidianChassis();

  const baseSlab = new THREE.Mesh(
    new RoundedBoxGeometry(baseW, 0.14, 1.35, 3, 0.04),
    sideMat,
  );
  baseSlab.position.y = -0.07;
  group.add(baseSlab);

  const rimMat = createFresnelGlassMaterial(THREE, {
    baseColor: 0x111116,
    rimColor: HEX.primary,
    signalColor: HEX.signal,
    opacity: 0.36,
  });
  const baseCollar = new THREE.Mesh(
    new RoundedBoxGeometry(baseW + 0.08, 0.05, 1.43, 3, 0.045),
    rimMat,
  );
  baseCollar.position.y = -0.05;
  group.add(baseCollar);

  const maxVal = Math.max(1e-6, ...bars.map((b) => Number(b.value) || 0));
  const n = bars.length;
  const spacing = n > 1 ? totalWidth / (n - 1) : 0;
  const barW = Math.min(0.56, (totalWidth / Math.max(1, n)) * 0.65);

  const capGeo = new RoundedBoxGeometry(Math.max(0.58, barW * 1.15), 0.3, 0.05, 2, 0.03);
  const unitBarGeo = new RoundedBoxGeometry(barW, 1.0, barDepth, 3, 0.04);

  const items = bars.map((b, idx) => {
    const x = n > 1 ? -totalWidth * 0.5 + idx * spacing : 0;
    const hTarget = Math.max(0.14, (Number(b.value) / maxVal) * maxHeight);
    const accentStr = b.color || "#22D3EE";
    const cHex = resolveColorHex(accentStr, HEX.signal);

    const barMat = MATERIAL_PRESETS.glowEmissive(cHex, 0.42, 0.94);
    const barMesh = new THREE.Mesh(unitBarGeo, barMat);
    barMesh.position.set(x, hTarget * 0.5, 0);
    group.add(barMesh);

    const capTex = makeCapLabelTex(b.label || `B${idx + 1}`, b.valueLabel ?? String(b.value), accentStr);
    const capMesh = new THREE.Mesh(capGeo, [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      MATERIAL_PRESETS.screenFace(capTex, cHex, 0.14),
      sideMat,
    ]);
    capMesh.position.set(x, hTarget + 0.28, 0.04);
    group.add(capMesh);

    return { barMesh, capMesh, hTarget, idx };
  });

  function update(t) {
    rimMat.uniforms.uTime.value = t;
    items.forEach(({ barMesh, capMesh, hTarget, idx }) => {
      const start = 0.08 + idx * staggerDelay;
      const g = easeOutExpo(smoothstep(start, start + growDuration, t));
      const h = Math.max(0.02, hTarget * g);
      barMesh.scale.y = h;
      barMesh.position.y = h * 0.5;

      const capVis = smoothstep(start + 0.2, start + 0.6, t);
      capMesh.position.y = h + 0.26 + Math.sin(t * 2.1 + idx) * 0.03 * capVis;
      capMesh.scale.setScalar(Math.max(0.001, capVis));
    });
  }

  return { group, baseSlab, items, update };
}
