/**
 * Component 13 — Orbital Energy Rings
 * Multi-axis concentric glowing torus rings, HUD circular dial ring, and orbiting tracer beads.
 */
import { THREE } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { HEX, MATERIAL_PRESETS, resolveColorHex } from "./core.mjs";

export function createOrbitalEnergyRings(opts = {}) {
  const {
    ringCount = 3,
    baseRadius = 1.38,
    radiusStep = 0.28,
    tubeRadius = 0.018,
    colors = ["#22D3EE", "#818CF8", "#22D3EE"],
    speeds = [0.95, -0.75, 0.55],
    tilts = [
      [0.38, -0.24],
      [-0.45, 0.32],
      [0.22, 0.46],
    ],
    withTracerBeads = true,
    revealWindow = [0.0, 0.8],
  } = opts;

  const group = new THREE.Group();
  const rings = [];
  const beads = [];
  const beadGeo = new THREE.SphereGeometry(tubeRadius * 2.8, 12, 12);

  for (let i = 0; i < ringCount; i++) {
    const r = baseRadius + i * radiusStep;
    const col = resolveColorHex(colors[i % colors.length], HEX.signal);
    const spd = speeds[i % speeds.length];
    const [tx, tz] = tilts[i % tilts.length];

    const ringGroup = new THREE.Group();
    const mat = MATERIAL_PRESETS.glowEmissive(col, 0.92, 0.88);
    const torus = new THREE.Mesh(
      new THREE.TorusGeometry(r, tubeRadius * (1 - i * 0.12), 12, 96),
      mat,
    );
    ringGroup.add(torus);
    ringGroup.rotation.set(tx, 0, tz);
    group.add(ringGroup);

    let bead = null;
    if (withTracerBeads) {
      bead = new THREE.Mesh(beadGeo, new THREE.MeshBasicMaterial({ color: col }));
      bead.position.set(r, 0, 0);
      ringGroup.add(bead);
    }

    rings.push({ ringGroup, mat, r, spd, tx, tz, idx: i });
    if (bead) beads.push({ bead, idx: i });
  }

  function update(t) {
    const enter = easeOutExpo(smoothstep(revealWindow[0], revealWindow[1], t));
    rings.forEach(({ ringGroup, mat, spd, tx, idx }) => {
      ringGroup.rotation.y = t * spd;
      ringGroup.rotation.x = tx + Math.sin(t * 1.2 + idx) * 0.08;
      ringGroup.scale.setScalar(0.75 + 0.25 * enter);
      mat.opacity = 0.88 * enter;
    });
  }

  return { group, rings, beads, update };
}
