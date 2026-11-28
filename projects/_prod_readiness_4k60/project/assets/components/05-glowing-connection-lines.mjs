/**
 * Component 05 — Glowing Connection Lines
 * Reusable animated shader conduit curves linking arbitrary 3D world coordinates
 * with moving optical energy packets.
 */
import { THREE } from "../vendor/three-kit.mjs";
import { smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createDataFlowShaderMaterial } from "../vendor/hf-shaders.mjs";
import { HEX, resolveColorHex } from "./core.mjs";

export function createGlowingConnectionLines(opts = {}) {
  const {
    connections = [
      { from: [-2, 0.5, 0], to: [2, -0.5, 0], arcHeight: 0.8, color: "#22D3EE" },
      { from: [0, -1.5, -0.5], to: [0, 1.5, 0.5], arcHeight: 0.5, color: "#6366F1" },
    ],
    tubeRadius = 0.02,
    pulseCount = 2.5,
    baseSpeed = 0.9,
    glowIntensity = 2.0,
    withPackets = true,
    revealWindow = [0.0, 0.7],
  } = opts;

  const group = new THREE.Group();
  const pktGeo = new THREE.SphereGeometry(tubeRadius * 2.8, 12, 12);

  const links = connections.map((conn, idx) => {
    const pA = new THREE.Vector3(...conn.from);
    const pB = new THREE.Vector3(...conn.to);
    const arcY = conn.arcHeight ?? 0.55;
    const arcZ = conn.arcDepth ?? 0.35;
    const mid = pA.clone().lerp(pB, 0.5).add(new THREE.Vector3(0, arcY, arcZ));
    const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);

    const pCol = resolveColorHex(conn.color || "#22D3EE", HEX.signal);
    const mat = createDataFlowShaderMaterial(THREE, {
      pulseColor: pCol,
      accentColor: resolveColorHex(conn.accent || "#6366F1", HEX.primary),
      speed: conn.speed ?? baseSpeed + idx * 0.1,
      pulseCount,
      pulseWidth: conn.pulseWidth ?? 0.15,
      baseOpacity: 0.22,
      glowIntensity,
      phaseOffset: idx * 0.23,
    });

    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 36, conn.radius ?? tubeRadius, 8, false), mat);
    group.add(tube);

    let pkt = null;
    if (withPackets) {
      pkt = new THREE.Mesh(pktGeo, new THREE.MeshBasicMaterial({ color: pCol }));
      group.add(pkt);
    }

    return { curve, mat, tube, pkt, speed: conn.packetSpeed ?? 0.55 + idx * 0.08, idx };
  });

  function update(t) {
    const vis = smoothstep(revealWindow[0], revealWindow[1], t);
    links.forEach(({ curve, mat, tube, pkt, speed, idx }) => {
      tube.visible = vis > 0.02;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uGlow.value = glowIntensity * vis;
      mat.uniforms.uBaseOpacity.value = 0.22 * vis;
      if (pkt) {
        pkt.visible = vis > 0.1;
        const u = (t * speed + idx * 0.2) % 1;
        pkt.position.copy(curve.getPointAt(u));
        pkt.scale.setScalar(0.8 + 0.35 * Math.sin(t * 7.0 + idx));
      }
    });
  }

  return { group, links, update };
}
