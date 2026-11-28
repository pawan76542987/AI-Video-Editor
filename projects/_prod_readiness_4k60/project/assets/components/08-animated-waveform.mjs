/**
 * Component 08 — Animated 3D Audio Waveform
 * Supports "linear" bar array, "twin-flank" vertical columns, and "radial" ring equalizer.
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { HEX, MATERIAL_PRESETS, resolveColorHex } from "./core.mjs";

export function createAnimatedAudioWaveform(opts = {}) {
  const {
    layout = "linear", // "linear" | "twin-flank" | "radial"
    barCount = 16,
    width = 2.4,
    barWidth = 0.085,
    maxHeight = 0.72,
    radius = 1.25,
    primaryColor = "#22D3EE",
    secondaryColor = "#6366F1",
    freqSpeed = 8.5,
    revealWindow = [0.0, 0.6],
    envelope = null, // optional array of samples [0..1]
  } = opts;

  const c1 = resolveColorHex(primaryColor, HEX.signal);
  const c2 = resolveColorHex(secondaryColor, HEX.primary);
  const group = new THREE.Group();
  const barGeo = new RoundedBoxGeometry(barWidth, 0.25, barWidth, 2, 0.02);
  const bars = [];

  for (let i = 0; i < barCount; i++) {
    const col = i % 2 === 0 ? c1 : c2;
    const mat = MATERIAL_PRESETS.glowEmissive(col, 0.65, 0.88);
    const bar = new THREE.Mesh(barGeo, mat);

    if (layout === "radial") {
      const ang = (i / barCount) * Math.PI * 2;
      bar.position.set(Math.cos(ang) * radius, 0, Math.sin(ang) * radius);
      bar.rotation.y = -ang;
    } else if (layout === "twin-flank") {
      const half = Math.ceil(barCount / 2);
      const side = i < half ? -1 : 1;
      const k = i % half;
      bar.position.set(side * (radius + k * (barWidth * 1.65)), 0, -k * 0.2);
    } else {
      const step = barCount > 1 ? width / (barCount - 1) : 0;
      bar.position.set(-width * 0.5 + i * step, 0, 0);
    }

    group.add(bar);
    bars.push({ bar, idx: i });
  }

  function update(t) {
    const enter = easeOutExpo(smoothstep(revealWindow[0], revealWindow[1], t));
    bars.forEach(({ bar, idx }) => {
      let amp;
      if (Array.isArray(envelope) && envelope.length > 0) {
        const sIdx = Math.floor(((t * 15 + idx) % envelope.length));
        amp = Math.max(0.15, Math.min(1.0, envelope[sIdx]));
      } else {
        amp = 0.24 + 0.76 * (0.5 + 0.5 * Math.sin(t * freqSpeed + idx * 0.68));
      }
      const scaleY = Math.max(0.05, amp * (maxHeight / 0.25) * enter);
      bar.scale.y = scaleY;
    });
  }

  return { group, bars, update };
}
