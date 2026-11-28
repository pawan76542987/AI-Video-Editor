/**
 * Component 14 — Animated 3D Network Nodes
 * Seeded 3D sphere/octahedron constellation with distance-linked edges
 * and live signal packets traversing active graph connections.
 */
import { THREE } from "../vendor/three-kit.mjs";
import { mulberry32, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { HEX, MATERIAL_PRESETS, resolveColorHex } from "./core.mjs";

export function createAnimatedNetworkNodes(opts = {}) {
  const {
    seed = 909,
    nodeCount = 18,
    spread = [4.6, 4.6, 2.4],
    maxDist = 2.65,
    nodeColor = "#22D3EE",
    edgeColor = "#6366F1",
    packetColor = "#F4F4F5",
    edgeOpacity = 0.24,
    packetCount = 10,
    driftSpeed = 0.08,
    revealWindow = [0.0, 0.65],
  } = opts;

  const nCol = resolveColorHex(nodeColor, HEX.signal);
  const eCol = resolveColorHex(edgeColor, HEX.primary);
  const pCol = resolveColorHex(packetColor, HEX.textPrimary);

  const rng = mulberry32(seed);
  const group = new THREE.Group();
  const [sx, sy, sz] = spread;

  const pts = [];
  const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
  const nodeMat = MATERIAL_PRESETS.glowEmissive(nCol, 0.9, 0.85);
  const nodeMeshes = [];

  for (let i = 0; i < nodeCount; i++) {
    const p = new THREE.Vector3(
      (rng() * 2 - 1) * sx,
      (rng() * 2 - 1) * sy,
      (rng() * 2 - 1) * sz,
    );
    pts.push(p);
    const m = new THREE.Mesh(nodeGeo, nodeMat);
    m.position.copy(p);
    group.add(m);
    nodeMeshes.push(m);
  }

  const edges = [];
  const lineVerts = [];
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      if (pts[i].distanceTo(pts[j]) <= maxDist) {
        lineVerts.push(pts[i].x, pts[i].y, pts[i].z, pts[j].x, pts[j].y, pts[j].z);
        edges.push([pts[i], pts[j]]);
      }
    }
  }

  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(lineVerts, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: eCol,
    transparent: true,
    opacity: edgeOpacity,
  });
  group.add(new THREE.LineSegments(lineGeo, lineMat));

  const pktGeo = new THREE.SphereGeometry(0.045, 10, 10);
  const pktMat = new THREE.MeshBasicMaterial({ color: pCol, transparent: true, opacity: 0.9 });
  const packets = [];
  if (edges.length > 0) {
    for (let k = 0; k < packetCount; k++) {
      const m = new THREE.Mesh(pktGeo, pktMat);
      group.add(m);
      packets.push({
        mesh: m,
        edgeIdx: k % edges.length,
        speed: 0.45 + rng() * 0.65,
        phase: rng(),
      });
    }
  }

  function update(t) {
    const vis = smoothstep(revealWindow[0], revealWindow[1], t);
    group.rotation.y = t * driftSpeed;
    nodeMat.opacity = 0.85 * vis;
    lineMat.opacity = edgeOpacity * vis;
    pktMat.opacity = 0.9 * vis;

    nodeMeshes.forEach((m, idx) => {
      m.scale.setScalar((0.8 + 0.35 * Math.sin(t * 3.5 + idx)) * vis);
    });

    packets.forEach((pk) => {
      const [a, b] = edges[pk.edgeIdx];
      const u = (t * pk.speed + pk.phase) % 1;
      pk.mesh.position.lerpVectors(a, b, u);
      pk.mesh.visible = vis > 0.05;
    });
  }

  return { group, nodeMeshes, edges, packets, update };
}
