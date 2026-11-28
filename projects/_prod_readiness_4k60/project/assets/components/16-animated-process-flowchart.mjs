/**
 * Component 16 — Animated Process Flowchart (DAG / Diamond Branching)
 * Provides BOTH:
 *  1. create3DFlowchartStage (Three.js branching DAG nodes including rotated Decision Diamond & shader edges)
 *  2. mountAnimatedProcessFlowchart (GSAP MotionPath + SVG stroke-dashoffset + Lottie branching diagram helper)
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createDataFlowShaderMaterial } from "../vendor/hf-shaders.mjs";
import { createCanvasTexture, HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makeFlowNodeTex(node) {
  return createCanvasTexture(384, 224, (g, W, H) => {
    g.fillStyle = "#13131A";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = node.accent || "#6366F1";
    g.lineWidth = 5;
    roundRectPath(g, 5, 5, W - 10, H - 10, 20);
    g.stroke();

    g.fillStyle = node.accent || "#22D3EE";
    g.font = '700 22px "JetBrains Mono", monospace';
    g.fillText(node.tag || "NODE", 24, 48);

    g.fillStyle = "#F4F4F5";
    g.font = '700 32px "Space Grotesk", sans-serif';
    g.fillText(node.title || "Process", 24, 108);

    g.fillStyle = "#A1A1AA";
    g.font = '500 22px "Inter", sans-serif';
    g.fillText(node.sub || "Branch active", 24, 154);
  }).tex;
}

export function create3DFlowchartStage(opts = {}) {
  const {
    isPortrait = true,
    nodes = [
      { id: "ingest", tag: "01 IN", title: "Source Input", sub: "Audio + Script", accent: "#22D3EE", posP: [0, 1.35, 0], posL: [-2.7, 0, 0] },
      { id: "gate", kind: "diamond", tag: "CHECK", title: "3D Check", sub: "Branch gate", accent: "#F59E0B", posP: [0, 0.35, 0.12], posL: [-0.9, 0, 0.15] },
      { id: "branchA", tag: "02A 3D", title: "Three.js Scene", sub: "GLSL + Bloom", accent: "#6366F1", posP: [-1.05, -0.58, 0], posL: [0.95, 0.85, 0] },
      { id: "branchB", tag: "02B SYNC", title: "Word Captions", sub: "Cyan highlight", accent: "#22D3EE", posP: [1.05, -0.58, 0], posL: [0.95, -0.85, 0] },
      { id: "out", tag: "03 DONE", title: "4K60 Master", sub: "-14.0 LUFS", accent: "#10B981", posP: [0, -1.5, 0], posL: [2.75, 0, 0] },
    ],
    edges = [
      ["ingest", "gate", "#22D3EE"],
      ["gate", "branchA", "#6366F1"],
      ["gate", "branchB", "#22D3EE"],
      ["branchA", "out", "#10B981"],
      ["branchB", "out", "#10B981"],
    ],
    revealStep = 0.24,
  } = opts;

  const group = new THREE.Group();
  const bodyMat = MATERIAL_PRESETS.obsidianChassis();
  const rectGeo = new RoundedBoxGeometry(1.36, 0.78, 0.08, 3, 0.04);
  const diamondGeo = new RoundedBoxGeometry(0.76, 0.76, 0.1, 3, 0.04);

  const posMap = new Map();
  const nodeItems = nodes.map((nd, idx) => {
    const posArr = isPortrait ? (nd.posP || [0, 0, 0]) : (nd.posL || [0, 0, 0]);
    const pos = new THREE.Vector3(...posArr);
    posMap.set(nd.id, pos);

    const col = resolveColorHex(nd.accent || "#22D3EE");
    let mesh;
    if (nd.kind === "diamond") {
      mesh = new THREE.Mesh(diamondGeo, MATERIAL_PRESETS.glowEmissive(col, 0.55, 0.92));
      mesh.rotation.z = Math.PI / 4;
    } else {
      const tex = makeFlowNodeTex(nd);
      const fMat = MATERIAL_PRESETS.screenFace(tex, col, 0.08);
      mesh = new THREE.Mesh(rectGeo, [bodyMat, bodyMat, bodyMat, bodyMat, fMat, bodyMat]);
    }
    mesh.position.copy(pos);
    group.add(mesh);
    return { mesh, pos, idx, isDiamond: nd.kind === "diamond" };
  });

  const pktGeo = new THREE.SphereGeometry(0.055, 10, 10);
  const edgeItems = edges.map(([fromId, toId, colStr], idx) => {
    const pA = posMap.get(fromId);
    const pB = posMap.get(toId);
    if (!pA || !pB) return null;
    const mid = pA.clone().lerp(pB, 0.5).add(new THREE.Vector3(0, 0, -0.2));
    const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);
    const col = resolveColorHex(colStr || "#22D3EE");
    const mat = createDataFlowShaderMaterial(THREE, {
      pulseColor: col,
      accentColor: HEX.primary,
      speed: 1.0,
      pulseCount: 2.0,
      baseOpacity: 0.25,
      glowIntensity: 1.8,
      phaseOffset: idx * 0.2,
    });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.018, 8, false), mat);
    group.add(tube);
    const pkt = new THREE.Mesh(pktGeo, new THREE.MeshBasicMaterial({ color: col }));
    group.add(pkt);
    return { curve, mat, tube, pkt, idx };
  }).filter(Boolean);

  function update(t) {
    nodeItems.forEach(({ mesh, pos, idx, isDiamond }) => {
      const enter = easeOutExpo(smoothstep(idx * revealStep, idx * revealStep + 0.4, t));
      mesh.scale.setScalar(Math.max(0.001, enter));
      mesh.position.y = pos.y + Math.sin(t * 2.0 + idx) * 0.025 * enter;
      if (isDiamond) mesh.rotation.y = Math.sin(t * 1.4) * 0.18;
    });

    edgeItems.forEach(({ curve, mat, tube, pkt, idx }) => {
      const on = smoothstep(0.2 + idx * revealStep * 0.8, 0.65 + idx * revealStep * 0.8, t);
      tube.visible = on > 0.02;
      pkt.visible = on > 0.08;
      mat.uniforms.uTime.value = t;
      mat.uniforms.uGlow.value = 1.8 * on;
      const u = (t * 0.75 + idx * 0.22) % 1;
      pkt.position.copy(curve.getPointAt(u));
    });
  }

  return { group, nodeItems, edgeItems, update };
}

export function mountAnimatedProcessFlowchart({ timeline, branches = [] }) {
  if (typeof window !== "undefined" && window.gsap && window.MotionPathPlugin) {
    window.gsap.registerPlugin(window.MotionPathPlugin);
  }
  for (const br of branches) {
    const pathEl = document.querySelector(br.path);
    if (!pathEl) continue;
    const len = pathEl.getTotalLength();
    if (br.base) timeline.fromTo(br.base, { opacity: 0 }, { opacity: 1, duration: 0.18 }, br.start);
    timeline.fromTo(pathEl, { strokeDasharray: String(len), strokeDashoffset: len, opacity: 0.3 }, { strokeDashoffset: 0, opacity: 1, duration: br.dur, ease: "power2.inOut" }, br.start);
    if (br.pkt) {
      timeline.fromTo(br.pkt, { opacity: 0 }, { opacity: 1, duration: 0.06 }, br.start);
      timeline.to(br.pkt, { motionPath: { path: br.path, align: br.path, alignOrigin: [0.5, 0.5] }, duration: br.dur, ease: "power2.inOut" }, br.start);
      timeline.to(br.pkt, { opacity: 0, duration: 0.1 }, br.start + br.dur - 0.04);
    }
    if (br.node) {
      timeline.fromTo(br.node, { opacity: 0, y: 18, borderColor: "#27272A" }, { opacity: 1, y: 0, borderColor: br.color || "#22D3EE", duration: 0.35, ease: "power4.out" }, br.start + br.dur * 0.45);
    }
  }
}
