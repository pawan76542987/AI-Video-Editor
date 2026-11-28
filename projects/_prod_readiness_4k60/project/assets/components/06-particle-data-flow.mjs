/**
 * Component 06 — Deterministic 3D Particle Data Flow
 * Supports "ambient-drift", "vortex-stream", and "conduit-swarm" modes using mulberry32 PRNG.
 */
import { THREE } from "../vendor/three-kit.mjs";
import { mulberry32 } from "../vendor/hf-motion-kit.mjs";
import { HEX, resolveColorHex } from "./core.mjs";

export function createParticleDataFlow(opts = {}) {
  const {
    count = 140,
    seed = 777,
    mode = "ambient-drift", // "ambient-drift" | "vortex-stream" | "conduit-swarm"
    bounds = [4.5, 4.0, 4.5],
    center = [0, 0, 0],
    size = 0.055,
    colorA = "#22D3EE",
    colorB = "#6366F1",
    opacity = 0.76,
    speed = 1.0,
    conduitCurves = null,
  } = opts;

  const rng = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const cA = new THREE.Color(resolveColorHex(colorA, HEX.signal));
  const cB = new THREE.Color(resolveColorHex(colorB, HEX.primary));
  const [rx, ry, rz] = bounds;
  const [cx, cy, cz] = center;

  const meta = [];
  for (let i = 0; i < count; i++) {
    const x = cx + (rng() * 2 - 1) * rx;
    const y = cy + (rng() * 2 - 1) * ry;
    const z = cz + (rng() * 2 - 1) * rz;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const c = cA.clone().lerp(cB, rng());
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    meta.push({
      x,
      y,
      z,
      radius: 0.7 + rng() * Math.min(rx, rz) * 0.75,
      angle: rng() * Math.PI * 2,
      yOff: (rng() * 2 - 1) * ry * 0.6,
      spd: (0.4 + rng() * 0.85) * speed,
      amp: 0.08 + rng() * 0.16,
      phase: rng() * Math.PI * 2,
      curveIdx: i,
    });
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geo, mat);

  function update(t) {
    const attr = geo.getAttribute("position");
    const arr = attr.array;
    const hasCurves = mode === "conduit-swarm" && Array.isArray(conduitCurves) && conduitCurves.length > 0;

    for (let i = 0; i < count; i++) {
      const m = meta[i];
      if (hasCurves) {
        const crv = conduitCurves[m.curveIdx % conduitCurves.length];
        const u = (t * m.spd * 0.35 + m.phase / (Math.PI * 2)) % 1;
        const pt = crv.getPointAt(u < 0 ? u + 1 : u);
        arr[i * 3] = pt.x + Math.sin(t * 4 + m.phase) * 0.05;
        arr[i * 3 + 1] = pt.y + Math.cos(t * 4 + m.phase) * 0.05;
        arr[i * 3 + 2] = pt.z + Math.sin(t * 3 - m.phase) * 0.05;
      } else if (mode === "vortex-stream") {
        const ang = m.angle + t * m.spd;
        const r = m.radius * (0.85 + 0.15 * Math.sin(t * 1.4 + m.phase));
        arr[i * 3] = cx + Math.cos(ang) * r;
        arr[i * 3 + 1] = cy + ((m.yOff + t * m.spd * 0.8 + ry) % (ry * 2)) - ry;
        arr[i * 3 + 2] = cz + Math.sin(ang) * r;
      } else {
        arr[i * 3] = m.x + Math.sin(t * m.spd + m.phase) * m.amp;
        arr[i * 3 + 1] = m.y + Math.cos(t * m.spd * 0.85 + m.phase) * m.amp;
        arr[i * 3 + 2] = m.z + Math.sin(t * m.spd * 0.65 - m.phase) * m.amp;
      }
    }
    attr.needsUpdate = true;
  }

  return { group: points, points, mat, update };
}
