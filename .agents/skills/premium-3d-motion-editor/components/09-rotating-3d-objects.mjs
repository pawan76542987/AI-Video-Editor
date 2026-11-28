/**
 * Component 09 — Rotating 3D Geometric Objects
 * Procedural kinetic meshes: "tensor-icosa", "quantum-octa", "gyro-gimbal", "poly-cluster".
 */
import { THREE } from "../vendor/three-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { HEX, MATERIAL_PRESETS, resolveColorHex } from "./core.mjs";

export function createRotating3DObjects(opts = {}) {
  const {
    kind = "tensor-icosa", // "tensor-icosa" | "quantum-octa" | "gyro-gimbal" | "poly-cluster"
    scale = 1.0,
    colorPrimary = "#6366F1",
    colorSignal = "#22D3EE",
    speed = 1.2,
    fresnelShell = true,
  } = opts;

  const pHex = resolveColorHex(colorPrimary, HEX.primary);
  const sHex = resolveColorHex(colorSignal, HEX.signal);
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  let outer = null;
  let inner = null;
  let shellMat = null;

  if (kind === "quantum-octa") {
    outer = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 1),
      MATERIAL_PRESETS.wireframeSignal(sHex, 0.85),
    );
    inner = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      MATERIAL_PRESETS.glowEmissive(pHex, 1.25),
    );
    group.add(outer, inner);
  } else if (kind === "gyro-gimbal") {
    outer = new THREE.Group();
    const g1 = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.03, 12, 64), MATERIAL_PRESETS.glowEmissive(sHex, 0.9));
    const g2 = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.026, 12, 64), MATERIAL_PRESETS.glowEmissive(pHex, 0.9));
    g2.rotation.x = Math.PI / 2;
    outer.add(g1, g2);
    inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), MATERIAL_PRESETS.wireframeSignal(sHex, 0.95));
    group.add(outer, inner);
  } else if (kind === "poly-cluster") {
    outer = new THREE.Group();
    const geoms = [new THREE.BoxGeometry(0.26, 0.26, 0.26), new THREE.TetrahedronGeometry(0.24), new THREE.OctahedronGeometry(0.22)];
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const m = new THREE.Mesh(geoms[i % geoms.length], i % 2 === 0 ? MATERIAL_PRESETS.glowEmissive(sHex, 0.8) : MATERIAL_PRESETS.wireframeSignal(pHex, 0.9));
      m.position.set(Math.cos(ang) * 0.56, Math.sin(ang * 2) * 0.22, Math.sin(ang) * 0.56);
      outer.add(m);
    }
    inner = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), MATERIAL_PRESETS.glowEmissive(pHex, 1.1));
    group.add(outer, inner);
  } else {
    outer = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.58, 1),
      MATERIAL_PRESETS.wireframeSignal(sHex, 0.9),
    );
    inner = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.28, 0),
      MATERIAL_PRESETS.glowEmissive(pHex, 1.15),
    );
    group.add(outer, inner);
  }

  if (fresnelShell) {
    shellMat = createFresnelGlassMaterial(THREE, {
      baseColor: 0x111116,
      rimColor: pHex,
      signalColor: sHex,
      opacity: 0.3,
      rimPower: 2.0,
    });
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 1), shellMat);
    group.add(shell);
  }

  function update(t) {
    if (outer) {
      outer.rotation.y = t * speed;
      outer.rotation.x = t * (speed * 0.45);
    }
    if (inner) {
      inner.rotation.y = -t * (speed * 1.4);
      inner.rotation.z = t * (speed * 0.7);
      inner.scale.setScalar(0.92 + 0.14 * Math.sin(t * 4.2));
    }
    if (shellMat) {
      shellMat.uniforms.uTime.value = t;
      shellMat.uniforms.uHighlight.value = 0.4 + 0.3 * Math.sin(t * 2.5);
    }
  }

  return { group, outer, inner, shellMat, update };
}
