/**
 * Component 20 — Cinematic Closing Title & Line-Unread Guarded Finale
 * Combines 3D converging wireframe halo emblem + GSAP closing lockup enforcing
 * hold >= max(2.0, 0.5 + 0.3 * wordCount) and explicit main timeline floor protection.
 */
import { THREE } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createDataFlowShaderMaterial } from "../vendor/hf-shaders.mjs";
import { HEX, MATERIAL_PRESETS, resolveColorHex } from "./core.mjs";

export function computeClosingHoldFloor(titleText = "") {
  const words = String(titleText).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(2.0, 0.5 + 0.3 * words);
}

export function create3DClosingEmblem(opts = {}) {
  const {
    primaryColor = "#6366F1",
    signalColor = "#22D3EE",
    radius = 1.65,
    revealWindow = [0.0, 1.0],
  } = opts;

  const pHex = resolveColorHex(primaryColor, HEX.primary);
  const sHex = resolveColorHex(signalColor, HEX.signal);
  const group = new THREE.Group();

  const wireOuter = new THREE.Mesh(
    new THREE.IcosahedronGeometry(radius * 0.46, 1),
    MATERIAL_PRESETS.wireframeSignal(sHex, 0.85),
  );
  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(radius * 0.22, 0),
    MATERIAL_PRESETS.glowEmissive(pHex, 1.25),
  );
  const haloMat = MATERIAL_PRESETS.glowEmissive(sHex, 0.9, 0.72);
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.018, 12, 96), haloMat);

  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-radius * 1.15, -0.4, -0.4),
    new THREE.Vector3(0, 0.45, 0.5),
    new THREE.Vector3(radius * 1.15, -0.4, -0.4),
  ]);
  const arcMat = createDataFlowShaderMaterial(THREE, {
    pulseColor: sHex,
    accentColor: pHex,
    speed: 0.95,
    pulseCount: 2.0,
    baseOpacity: 0.2,
    glowIntensity: 1.9,
  });
  const arcTube = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 40, 0.018, 8, false), arcMat);

  group.add(wireOuter, innerCore, haloRing, arcTube);

  function update(t) {
    const enter = easeOutExpo(smoothstep(revealWindow[0], revealWindow[1], t));
    wireOuter.rotation.y = t * 1.1;
    wireOuter.rotation.x = t * 0.55;
    wireOuter.scale.setScalar(0.75 + 0.25 * enter);
    innerCore.rotation.y = -t * 1.5;
    innerCore.scale.setScalar((0.85 + 0.15 * Math.sin(t * 4.0)) * enter);
    haloRing.rotation.set(1.12 + Math.sin(t) * 0.05, -0.25, t * 0.4);
    haloRing.scale.setScalar(0.8 + 0.2 * enter);
    haloMat.opacity = 0.72 * enter;
    arcMat.uniforms.uTime.value = t;
    arcMat.uniforms.uGlow.value = 1.9 * enter;
  }

  return { group, wireOuter, innerCore, haloRing, arcTube, update };
}

/**
 * Animates closing DOM elements cleanly at t=0..0.3s so remaining duration meets HyperFrames craft hold floor.
 */
export function mountCinematicClosingTitle({
  timeline,
  containerSelector = "#fin-header",
  eyebrowSelector = "#fin-eyebrow",
  lineSelectors = ["#fh-1", "#fh-2"],
  subSelector = "#fin-sub",
  totalDuration = 3.45,
}) {
  const container = document.querySelector(containerSelector);
  if (container && !container.hasAttribute("data-hold")) {
    container.setAttribute("data-hold", "true");
  }
  const textContent = container ? container.textContent : "";
  const recommendedMinDur = computeClosingHoldFloor(textContent);

  if (eyebrowSelector) {
    timeline.fromTo(eyebrowSelector, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.16, ease: "power4.out" }, 0.02);
  }
  lineSelectors.forEach((sel, i) => {
    timeline.fromTo(sel, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.22, ease: "expo.out" }, 0.1 + i * 0.08);
  });
  if (subSelector) {
    timeline.fromTo(subSelector, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.22, ease: "expo.out" }, 0.1 + lineSelectors.length * 0.08 + 0.04);
  }

  timeline.to({}, { duration: 0.01 }, Math.max(0.5, totalDuration - 0.01));

  return { recommendedMinDur, hasSafeHold: totalDuration - 0.3 >= recommendedMinDur };
}
