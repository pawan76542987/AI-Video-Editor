/**
 * Component 01 — 3D AI Processor Core
 * PCB substrate with high-DPI circuit traces, perimeter I/O pins, Fresnel glass die,
 * rotating tensor wireframe shell, pulsing octahedral nucleus, and optional energy rings.
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { createCanvasTexture, HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makeProcessorBoardTexture({ chipLabel, primaryHex, signalHex, traceDensity }) {
  return createCanvasTexture(768, 768, (g, W, H) => {
    g.fillStyle = "#111116";
    g.fillRect(0, 0, W, H);

    const step = Math.max(40, Math.round(768 / Math.max(6, traceDensity)));
    g.strokeStyle = "rgba(99, 102, 241, 0.24)";
    g.lineWidth = 2;
    for (let k = step; k < W - 40; k += step) {
      g.beginPath();
      g.moveTo(k, 40);
      g.lineTo(k, H - 40);
      g.stroke();
      g.beginPath();
      g.moveTo(40, k);
      g.lineTo(W - 40, k);
      g.stroke();
    }

    g.strokeStyle = signalHex;
    g.globalAlpha = 0.48;
    g.lineWidth = 3;
    for (let i = -3; i <= 3; i++) {
      const off = i * 54;
      g.beginPath();
      g.moveTo(W / 2 + off, 70);
      g.lineTo(W / 2 + off, H - 70);
      g.stroke();
      g.beginPath();
      g.moveTo(70, H / 2 + off);
      g.lineTo(W - 70, H / 2 + off);
      g.stroke();
    }
    g.globalAlpha = 1;

    g.strokeStyle = signalHex;
    g.lineWidth = 6;
    roundRectPath(g, 42, 42, W - 84, H - 84, 34);
    g.stroke();

    g.fillStyle = "#09090B";
    roundRectPath(g, 190, 190, W - 380, H - 380, 28);
    g.fill();
    g.strokeStyle = primaryHex;
    g.lineWidth = 4;
    g.stroke();

    g.fillStyle = signalHex;
    g.font = '700 32px "JetBrains Mono", monospace';
    g.textAlign = "center";
    g.fillText(chipLabel, W / 2, 650);
  }).tex;
}

export function createAIProcessorCore(opts = {}) {
  const {
    chipLabel = "AI-NPU // CORE",
    size = 2.55,
    pinCountPerSide = 7,
    traceDensity = 12,
    primaryColor = "#818CF8",
    signalColor = "#22D3EE",
    wireframeDetail = 1,
    wireframeSpeed = 1.15,
    pulseFreq = 4.5,
    revealWindow = [0.0, 1.4],
  } = opts;

  const pHex = resolveColorHex(primaryColor, HEX.primaryLight);
  const sHex = resolveColorHex(signalColor, HEX.signal);

  const group = new THREE.Group();
  const pcbTex = makeProcessorBoardTexture({
    chipLabel,
    primaryHex: primaryColor,
    signalHex: signalColor,
    traceDensity,
  });

  const pcbSideMat = MATERIAL_PRESETS.obsidianChassis();
  const pcbTopMat = MATERIAL_PRESETS.screenFace(pcbTex, sHex, 0.09);
  const pcb = new THREE.Mesh(
    new RoundedBoxGeometry(size, 0.18, size, 4, 0.05),
    [pcbSideMat, pcbSideMat, pcbTopMat, pcbSideMat, pcbSideMat, pcbSideMat],
  );
  pcb.position.y = -0.38;
  group.add(pcb);

  // Perimeter glowing I/O pins
  const pinGeo = new THREE.BoxGeometry(0.09, 0.11, 0.16);
  const pinMatSignal = MATERIAL_PRESETS.glowEmissive(sHex, 0.75);
  const pinMatPrimary = MATERIAL_PRESETS.glowEmissive(pHex, 0.65);
  const pins = [];
  const half = Math.floor(pinCountPerSide / 2);
  const span = size * 0.42;
  const stepDist = half > 0 ? span / half : 0;
  const edgeOffset = size * 0.515;

  for (let i = -half; i <= half; i++) {
    const off = i * stepDist;
    for (const side of [-1, 1]) {
      const p1 = new THREE.Mesh(pinGeo, i % 2 === 0 ? pinMatSignal : pinMatPrimary);
      p1.position.set(off, -0.35, side * edgeOffset);
      group.add(p1);
      pins.push(p1);

      const p2 = new THREE.Mesh(pinGeo, i % 2 === 0 ? pinMatPrimary : pinMatSignal);
      p2.rotation.y = Math.PI / 2;
      p2.position.set(side * edgeOffset, -0.35, off);
      group.add(p2);
      pins.push(p2);
    }
  }

  // Fresnel glass die housing
  const dieGlassMat = createFresnelGlassMaterial(THREE, {
    baseColor: 0x111118,
    rimColor: pHex,
    signalColor: sHex,
    opacity: 0.56,
    rimPower: 2.1,
    sheenSpeed: 0.65,
  });
  const dieCube = new THREE.Mesh(
    new RoundedBoxGeometry(size * 0.48, size * 0.36, size * 0.48, 4, 0.12),
    dieGlassMat,
  );
  dieCube.position.y = 0.16;
  group.add(dieCube);

  const wireCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(size * 0.165, wireframeDetail),
    MATERIAL_PRESETS.wireframeSignal(sHex, 0.85),
  );
  wireCore.position.y = 0.16;
  group.add(wireCore);

  const nucleus = new THREE.Mesh(
    new THREE.OctahedronGeometry(size * 0.085, 0),
    MATERIAL_PRESETS.glowEmissive(pHex, 1.35),
  );
  nucleus.position.y = 0.16;
  group.add(nucleus);

  function update(t, emphasis = 0.6) {
    const enter = easeOutExpo(smoothstep(revealWindow[0], revealWindow[1], t));
    group.scale.setScalar(0.82 + 0.18 * enter);
    dieGlassMat.uniforms.uTime.value = t;
    dieGlassMat.uniforms.uHighlight.value = 0.25 + 0.65 * Math.max(enter, emphasis);
    wireCore.rotation.y = t * wireframeSpeed;
    wireCore.rotation.x = t * (wireframeSpeed * 0.48);
    nucleus.rotation.y = -t * (wireframeSpeed * 1.45);
    nucleus.scale.setScalar(0.9 + 0.18 * Math.sin(t * pulseFreq));
  }

  return { group, pcb, pins, dieCube, wireCore, nucleus, dieGlassMat, update };
}
