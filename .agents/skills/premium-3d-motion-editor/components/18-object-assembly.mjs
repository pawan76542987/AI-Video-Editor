/**
 * Component 18 — Object Assembly Animation
 * Flies distributed 3D sub-components along curved Bezier trajectories with disappearing
 * data-flow beam trails into crisp docked positions on a hero core/frame.
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createDataFlowShaderMaterial } from "../vendor/hf-shaders.mjs";
import { createCanvasTexture, HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makeChipTexture(label, col) {
  return createCanvasTexture(256, 128, (g, W, H) => {
    g.fillStyle = "#14141C";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = col;
    g.lineWidth = 6;
    roundRectPath(g, 5, 5, W - 10, H - 10, 22);
    g.stroke();
    g.fillStyle = "#F4F4F5";
    g.font = '700 32px "JetBrains Mono", monospace';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(label, W / 2, H / 2);
  }).tex;
}

export function createObjectAssemblyAnimation(opts = {}) {
  const {
    parts = [
      { label: "AI CORE", color: "#22D3EE", start: [-2.6, 2.1, 2.2], end: [-0.95, 0.82, 0.18], rotStart: [0.8, -1.2, 0.4] },
      { label: "3D MESH", color: "#818CF8", start: [2.8, 1.8, 1.8], end: [0.95, 0.55, 0.16], rotStart: [-0.6, 1.1, -0.5] },
      { label: "SYNC CC", color: "#22D3EE", start: [-2.4, -1.7, 2.4], end: [-0.95, -0.55, 0.18], rotStart: [0.5, -0.9, -0.6] },
      { label: "-14 LUFS", color: "#10B981", start: [2.5, -1.9, 2.1], end: [0.95, -0.82, 0.16], rotStart: [-0.7, 1.0, 0.5] },
    ],
    assembleStart = 0.05,
    assembleDuration = 1.15,
    stagger = 0.08,
    showTrajectoryBeams = true,
  } = opts;

  const group = new THREE.Group();
  const bodyMat = MATERIAL_PRESETS.obsidianChassis();
  const chipGeo = new RoundedBoxGeometry(0.68, 0.34, 0.07, 3, 0.04);

  const items = parts.map((ps, idx) => {
    const startVec = new THREE.Vector3(...ps.start);
    const endVec = new THREE.Vector3(...ps.end);
    const rotVec = new THREE.Vector3(...(ps.rotStart || [0.6, 0.8, 0.4]));
    const colHex = resolveColorHex(ps.color || "#22D3EE", HEX.signal);

    let mesh;
    if (ps.mesh) {
      mesh = ps.mesh;
    } else {
      const tex = makeChipTexture(ps.label || `M0${idx + 1}`, ps.color || "#22D3EE");
      mesh = new THREE.Mesh(chipGeo, [
        bodyMat,
        bodyMat,
        bodyMat,
        bodyMat,
        MATERIAL_PRESETS.screenFace(tex, colHex, 0.14),
        bodyMat,
      ]);
    }
    mesh.position.copy(startVec);
    group.add(mesh);

    let flowMat = null;
    let tube = null;
    if (showTrajectoryBeams) {
      const curve = new THREE.CatmullRomCurve3([
        startVec,
        startVec.clone().lerp(endVec, 0.5).add(new THREE.Vector3(0, 0.4, 0.55)),
        endVec,
      ]);
      flowMat = createDataFlowShaderMaterial(THREE, {
        pulseColor: colHex,
        accentColor: HEX.primary,
        speed: 1.1,
        pulseCount: 2.0,
        baseOpacity: 0.2,
        glowIntensity: 1.8,
        phaseOffset: idx * 0.22,
      });
      tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 26, 0.016, 8, false), flowMat);
      group.add(tube);
    }

    return { mesh, startVec, endVec, rotVec, flowMat, tube, idx };
  });

  function update(t) {
    items.forEach(({ mesh, startVec, endVec, rotVec, flowMat, tube, idx }) => {
      const t0 = assembleStart + idx * stagger;
      const p = easeOutExpo(smoothstep(t0, t0 + assembleDuration, t));
      mesh.position.lerpVectors(startVec, endVec, p);
      mesh.position.y += Math.sin(t * 2.0 + idx) * 0.025 * p;
      mesh.rotation.set(rotVec.x * (1 - p), rotVec.y * (1 - p), rotVec.z * (1 - p));
      mesh.scale.setScalar(0.65 + 0.35 * p);

      if (flowMat && tube) {
        flowMat.uniforms.uTime.value = t;
        tube.visible = p < 0.96;
        flowMat.uniforms.uGlow.value = 1.8 * (1 - p * 0.7);
      }
    });
  }

  return { group, items, update };
}
