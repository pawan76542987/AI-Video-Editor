/**
 * Component 04 — Animated Technical Data Pipeline
 * Provides BOTH:
 *  1. createAnimatedDataPipeline (Three.js 3D horizontal/vertical node-and-tube conveyor pipeline)
 *  2. mountAnimatedPipelineDiagram (Hybrid GSAP MotionPath + SVG stroke-dashoffset + Lottie DOM diagram)
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createDataFlowShaderMaterial, createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { createCanvasTexture, HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makeStageCardTex(st, idx) {
  return createCanvasTexture(384, 240, (g, W, H) => {
    g.fillStyle = "#13131A";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = st.accent || "#22D3EE";
    g.lineWidth = 5;
    roundRectPath(g, 5, 5, W - 10, H - 10, 20);
    g.stroke();

    g.fillStyle = st.accent || "#22D3EE";
    g.font = '700 22px "JetBrains Mono", monospace';
    g.fillText(st.step || `0${idx + 1} // STAGE`, 24, 48);

    g.fillStyle = "#F4F4F5";
    g.font = '700 34px "Space Grotesk", sans-serif';
    g.fillText(st.title || `Step ${idx + 1}`, 24, 108);

    g.fillStyle = "#A1A1AA";
    g.font = '500 22px "Inter", sans-serif';
    g.fillText(st.sub || "Streaming node", 24, 150);

    roundRectPath(g, 24, 184, W - 48, 20, 8);
    g.fillStyle = "#09090B";
    g.fill();
    roundRectPath(g, 24, 184, Math.round((W - 48) * 0.85), 20, 8);
    g.fillStyle = st.accent || "#22D3EE";
    g.fill();
  }).tex;
}

export function createAnimatedDataPipeline(opts = {}) {
  const {
    isPortrait = true,
    stages = [
      { step: "01 VOICE", title: "Recording", sub: "WAV 48kHz", accent: "#22D3EE" },
      { step: "02 AI", title: "Transcription", sub: "Whisper small", accent: "#818CF8" },
      { step: "03 WORD", title: "Timestamps", sub: "JSON Sync", accent: "#22D3EE" },
      { step: "04 EDIT", title: "Timeline", sub: "3D Scenes", accent: "#6366F1" },
      { step: "05 VIDEO", title: "Rendering", sub: "4K60 WebGL", accent: "#818CF8" },
      { step: "06 FINAL", title: "Final MP4", sub: "-14 LUFS", accent: "#10B981" },
    ],
    stepStagger = 0.38,
    startAt = 0.1,
  } = opts;

  const group = new THREE.Group();
  const bodyMat = MATERIAL_PRESETS.obsidianChassis();
  const cardGeo = new RoundedBoxGeometry(isPortrait ? 1.48 : 1.55, 0.92, 0.08, 3, 0.045);

  const n = stages.length;
  const cols = isPortrait ? 2 : Math.min(n, 3);
  const rows = Math.ceil(n / cols);
  const dx = isPortrait ? 1.85 : 2.1;
  const dy = isPortrait ? 1.32 : 1.45;

  const nodes = stages.map((st, idx) => {
    const r = Math.floor(idx / cols);
    const cRaw = idx % cols;
    // Serpentine S-flow in portrait, left-to-right grid in landscape
    const c = isPortrait && r % 2 === 1 ? cols - 1 - cRaw : cRaw;
    const x = (c - (cols - 1) * 0.5) * dx;
    const y = ((rows - 1) * 0.5 - r) * dy;
    const z = Math.sin(idx * 0.9) * 0.14;

    const grp = new THREE.Group();
    const tex = makeStageCardTex(st, idx);
    const accentHex = resolveColorHex(st.accent || "#22D3EE");
    const faceMat = MATERIAL_PRESETS.screenFace(tex, accentHex, 0.08);
    grp.add(new THREE.Mesh(cardGeo, [bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat]));

    const rimMat = createFresnelGlassMaterial(THREE, {
      baseColor: 0x111116,
      rimColor: HEX.primary,
      signalColor: accentHex,
      opacity: 0.34,
    });
    const collar = new THREE.Mesh(new RoundedBoxGeometry((isPortrait ? 1.48 : 1.55) + 0.06, 0.98, 0.04, 3, 0.05), rimMat);
    collar.position.z = -0.05;
    grp.add(collar);

    grp.position.set(x, y, z);
    group.add(grp);

    return { grp, faceMat, rimMat, pos: new THREE.Vector3(x, y, z), idx, accentHex };
  });

  const pktGeo = new THREE.SphereGeometry(0.065, 12, 12);
  const links = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    const pA = nodes[i].pos;
    const pB = nodes[i + 1].pos;
    const mid = pA.clone().lerp(pB, 0.5).add(new THREE.Vector3(0, 0, -0.26));
    const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);
    const flowMat = createDataFlowShaderMaterial(THREE, {
      pulseColor: nodes[i + 1].accentHex,
      accentColor: HEX.primary,
      speed: 1.05,
      pulseCount: 2.0,
      baseOpacity: 0.25,
      glowIntensity: 1.85,
      phaseOffset: i * 0.22,
    });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.02, 8, false), flowMat);
    group.add(tube);
    const pkt = new THREE.Mesh(pktGeo, new THREE.MeshBasicMaterial({ color: nodes[i + 1].accentHex }));
    group.add(pkt);
    links.push({ curve, flowMat, pkt, tube, idx: i });
  }

  function update(t) {
    nodes.forEach(({ grp, faceMat, rimMat, pos, idx }) => {
      const enter = easeOutExpo(smoothstep(startAt + idx * stepStagger, startAt + idx * stepStagger + 0.4, t));
      grp.scale.setScalar(Math.max(0.001, enter));
      grp.position.set(pos.x, pos.y + Math.sin(t * 2.0 + idx) * 0.03 * enter, pos.z);
      faceMat.emissiveIntensity = 0.06 + 0.14 * enter;
      rimMat.uniforms.uTime.value = t;
      rimMat.uniforms.uHighlight.value = enter;
    });

    links.forEach(({ curve, flowMat, pkt, tube, idx }) => {
      const linkOn = smoothstep(startAt + idx * stepStagger + 0.15, startAt + idx * stepStagger + 0.5, t);
      tube.visible = linkOn > 0.02;
      pkt.visible = linkOn > 0.05;
      flowMat.uniforms.uTime.value = t;
      flowMat.uniforms.uGlow.value = 1.85 * linkOn;
      const u = (t * 0.8 + idx * 0.2) % 1;
      pkt.position.copy(curve.getPointAt(u));
    });
  }

  return { group, nodes, links, update };
}

/**
 * Deterministic SVG/MotionPath pipeline diagram controller for DOM sub-compositions.
 * Expects static SVG elements (#pb-i, #pa-i, #pp-i) & nodes (#sn-i, #sf-i) per HyperFrames contract.
 */
export function mountAnimatedPipelineDiagram({ timeline, edges, startNodeSelector = "#sn-1", startFillSelector = "#sf-1", startColor = "#22D3EE" }) {
  if (typeof window !== "undefined" && window.gsap && window.MotionPathPlugin) {
    window.gsap.registerPlugin(window.MotionPathPlugin);
  }
  timeline.fromTo(startNodeSelector, { opacity: 0, y: 14, borderColor: "#27272A" }, { opacity: 1, y: 0, borderColor: startColor, duration: 0.28, ease: "power4.out" }, 0.04);
  if (startFillSelector) {
    timeline.fromTo(startFillSelector, { scaleX: 0 }, { scaleX: 1, duration: 0.34, ease: "power2.out" }, 0.08);
  }

  for (const e of edges) {
    const pEl = document.querySelector(e.path);
    if (!pEl) continue;
    const len = pEl.getTotalLength();
    if (e.base) timeline.fromTo(e.base, { opacity: 0 }, { opacity: 1, duration: 0.1 }, e.start);
    timeline.fromTo(pEl, { strokeDasharray: String(len), strokeDashoffset: len, opacity: 0.4 }, { strokeDashoffset: 0, opacity: 1, duration: e.dur, ease: "power2.inOut" }, e.start);
    if (e.pkt) {
      timeline.fromTo(e.pkt, { opacity: 0 }, { opacity: 1, duration: 0.05 }, e.start);
      timeline.to(e.pkt, { motionPath: { path: e.path, align: e.path, alignOrigin: [0.5, 0.5] }, duration: e.dur, ease: "power2.inOut" }, e.start);
      timeline.to(e.pkt, { opacity: 0, duration: 0.08 }, e.start + e.dur - 0.04);
    }
    if (e.node) {
      timeline.fromTo(e.node, { opacity: 0, y: 12, borderColor: "#27272A" }, { opacity: 1, y: 0, borderColor: e.col || "#22D3EE", duration: 0.26, ease: "power4.out" }, e.start + e.dur * 0.42);
    }
    if (e.fill) {
      timeline.fromTo(e.fill, { scaleX: 0 }, { scaleX: 1, duration: 0.36, ease: "power2.out" }, e.start + e.dur * 0.55);
    }
  }
}
