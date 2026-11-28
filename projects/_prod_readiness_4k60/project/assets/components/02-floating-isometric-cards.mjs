/**
 * Component 02 — Floating Isometric 3D UI Cards
 * True orthographic or perspective 35.26 deg floating glass cards with protruding
 * 3D pill tabs, dynamic animated CanvasTexture telemetry, and responsive 9:16 / 16:9 layout.
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { computeCameraBasis, HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makePillTexture(label, bgHex, fgHex) {
  const c = document.createElement("canvas");
  c.width = 280;
  c.height = 84;
  const g = c.getContext("2d");
  g.fillStyle = bgHex;
  roundRectPath(g, 4, 4, 272, 76, 36);
  g.fill();
  g.fillStyle = fgHex;
  g.font = '700 30px "JetBrains Mono", monospace';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(label, 140, 44);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function defaultCardRenderer(spec, hasPillTab = true) {
  return (g, t, highlight, W, H) => {
    g.fillStyle = "#13131A";
    g.fillRect(0, 0, W, H);

    const grad = g.createLinearGradient(0, 0, W, 0);
    grad.addColorStop(0, "rgba(99, 102, 241, 0.24)");
    grad.addColorStop(1, "rgba(34, 211, 238, 0.16)");
    g.fillStyle = grad;
    g.fillRect(0, 0, W, 84);

    g.fillStyle = "#27272A";
    g.fillRect(0, 84, W, 2);

    g.strokeStyle = highlight > 0.35 ? spec.accent : "rgba(129, 140, 248, 0.45)";
    g.lineWidth = highlight > 0.35 ? 6 : 4;
    roundRectPath(g, 5, 5, W - 10, H - 10, 24);
    g.stroke();

    ["#F43F5E", "#F59E0B", "#10B981"].forEach((col, i) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(W - 88 + i * 24, 42, 7, 0, Math.PI * 2);
      g.fill();
    });

    g.fillStyle = spec.accent;
    g.font = '700 21px "JetBrains Mono", monospace';
    g.fillText(spec.tag || "01 // MODULE", hasPillTab ? 328 : 34, 50);

    g.fillStyle = "#F4F4F5";
    g.font = '700 38px "Space Grotesk", sans-serif';
    g.fillText(spec.title || "Telemetry", 34, 142);

    if (typeof spec.drawContent === "function") {
      spec.drawContent(g, t, highlight, { W, H, top: 170, left: 34, width: W - 68, height: H - 200 });
    } else if (spec.mode === "code") {
      roundRectPath(g, 34, 174, W - 68, 200, 14);
      g.fillStyle = "#09090B";
      g.fill();
      g.strokeStyle = "#27272A";
      g.stroke();
      const lines = spec.lines || [
        "const stage = createThreeStage({",
        "  bloom: { strength: 0.32 },",
        "  deterministic: true",
        "});",
      ];
      lines.forEach((ln, idx) => {
        g.fillStyle = idx === 1 ? "#22D3EE" : "#D4D4D8";
        g.font = '600 20px "JetBrains Mono", monospace';
        g.fillText(ln, 54, 218 + idx * 40);
      });
    } else if (spec.mode === "captions") {
      const words = spec.words || ["AUTO", "WORD", "SYNC", "ACTIVE"];
      const activeIdx = Math.floor((t * 2.2) % words.length);
      let wx = 34;
      words.forEach((w, idx) => {
        const isOn = idx === activeIdx;
        const padW = Math.min(130, w.length * 18 + 28);
        roundRectPath(g, wx, 184, padW, 54, 12);
        g.fillStyle = isOn ? "rgba(34, 211, 238, 0.28)" : "#09090B";
        g.fill();
        g.strokeStyle = isOn ? "#22D3EE" : "#27272A";
        g.stroke();
        g.fillStyle = isOn ? "#22D3EE" : "#D4D4D8";
        g.font = '700 22px "Inter", sans-serif';
        g.fillText(w, wx + 14, 219);
        wx += padW + 10;
      });
    } else if (spec.mode === "eq") {
      roundRectPath(g, 34, 174, W - 68, 198, 16);
      g.fillStyle = "#09090B";
      g.fill();
      for (let i = 0; i < 14; i++) {
        const amp = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 7.5 + i * 0.75));
        const bh = Math.round(amp * 140);
        g.fillStyle = i % 3 === 0 ? "#22D3EE" : i % 2 === 0 ? "#6366F1" : "#10B981";
        roundRectPath(g, 54 + i * 38, 352 - bh, 24, bh, 6);
        g.fill();
      }
    } else {
      // Metrics bars default
      g.fillStyle = spec.accent;
      g.font = '700 54px "Space Grotesk", sans-serif';
      g.fillText(spec.metric || "60 FPS · 4K", 34, 224);

      const vals = [0.42, 0.65, 0.54, 0.82, 0.76, 0.94, 0.88, 1.0];
      vals.forEach((v, idx) => {
        const wave = 0.85 + 0.15 * Math.sin(t * 3.5 + idx);
        const bh = Math.round(v * wave * 110);
        g.fillStyle = idx >= 6 ? spec.accent : "#6366F1";
        roundRectPath(g, 34 + idx * 72, 376 - bh, 52, bh, 8);
        g.fill();
      });
    }
  };
}

export function createFloatingIsometricCards(opts = {}) {
  const {
    isPortrait = true,
    cameraPos = isPortrait ? new THREE.Vector3(11.5, 9.6, 11.5) : new THREE.Vector3(12.2, 10.0, 12.2),
    lookTarget = isPortrait ? new THREE.Vector3(0, -0.66, 0) : new THREE.Vector3(0, -0.25, 0),
    cardWidth = isPortrait ? 2.22 : 3.25,
    cardHeight = isPortrait ? 1.44 : 2.05,
    withPillTabs = true,
    bobAmplitude = 0.08,
    cards = [
      { tag: "01 // SYNC", title: "Word Captions", pill: "CC // SYNC", accent: "#22D3EE", mode: "captions", winStart: 0.0, winEnd: 1.5 },
      { tag: "02 // RUNTIME", title: "Seek Engine", pill: "3D // GLSL", accent: "#818CF8", mode: "code", winStart: 1.5, winEnd: 3.0 },
      { tag: "03 // METRICS", title: "Native 4K60", pill: "4K // UHD", accent: "#22D3EE", mode: "metrics", winStart: 3.0, winEnd: 4.5 },
      { tag: "04 // AUDIO", title: "DSP Master", pill: "FX // -14L", accent: "#10B981", mode: "eq", winStart: 4.5, winEnd: 6.0 },
    ],
  } = opts;

  const { forward, right, up } = computeCameraBasis(cameraPos, lookTarget);
  const group = new THREE.Group();

  const cardGeo = new RoundedBoxGeometry(cardWidth, cardHeight, 0.09, 4, 0.06);
  const backGeo = new RoundedBoxGeometry(cardWidth + 0.1, cardHeight + 0.1, 0.05, 4, 0.07);
  const pillGeo = new RoundedBoxGeometry(cardWidth * 0.39, cardHeight * 0.18, 0.06, 3, 0.1);
  const bodyMat = MATERIAL_PRESETS.obsidianChassis();

  const portraitAnchors = [
    { sx: -1.16, sy: 0.96, depth: 0.35 },
    { sx: 1.18, sy: 0.68, depth: -0.2 },
    { sx: -1.16, sy: -0.74, depth: 0.1 },
    { sx: 1.18, sy: -1.0, depth: 0.5 },
  ];
  const landscapeAnchors = [
    { sx: -3.2, sy: 0.85, depth: 0.4 },
    { sx: 0.2, sy: 1.15, depth: -0.6 },
    { sx: 3.35, sy: 0.1, depth: 0.15 },
    { sx: -1.35, sy: -1.25, depth: 0.85 },
  ];
  const anchors = isPortrait ? portraitAnchors : landscapeAnchors;

  const items = cards.map((spec, idx) => {
    const grp = new THREE.Group();
    const W = 640;
    const H = 416;
    const cvs = document.createElement("canvas");
    cvs.width = W;
    cvs.height = H;
    const ctx = cvs.getContext("2d");
    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const renderFn = defaultCardRenderer(spec, Boolean(withPillTabs && spec.pill));

    const accentHex = resolveColorHex(spec.accent || "#22D3EE");
    const faceMat = MATERIAL_PRESETS.screenFace(tex, accentHex, 0.06);
    const mesh = new THREE.Mesh(cardGeo, [bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat]);
    grp.add(mesh);

    const glassMat = createFresnelGlassMaterial(THREE, {
      baseColor: 0x111116,
      rimColor: HEX.primary,
      signalColor: accentHex,
      opacity: 0.36,
      rimPower: 2.1,
    });
    const back = new THREE.Mesh(backGeo, glassMat);
    back.position.z = -0.07;
    grp.add(back);

    if (withPillTabs && spec.pill) {
      const pillTex = makePillTexture(spec.pill, spec.pillBg || spec.accent || "#22D3EE", spec.pillFg || "#09090B");
      const pillMesh = new THREE.Mesh(pillGeo, [
        bodyMat,
        bodyMat,
        bodyMat,
        bodyMat,
        MATERIAL_PRESETS.screenFace(pillTex, accentHex, 0.18),
        bodyMat,
      ]);
      pillMesh.position.set(-cardWidth * 0.28, cardHeight * 0.5, 0.12);
      grp.add(pillMesh);
    }

    grp.rotation.order = "YXZ";
    grp.rotation.y = Math.PI / 4;
    grp.rotation.x = -0.2;

    const a = spec.anchor || anchors[idx % anchors.length];
    const baseWorld = right
      .clone()
      .multiplyScalar(a.sx)
      .add(up.clone().multiplyScalar(a.sy))
      .add(forward.clone().multiplyScalar(-a.depth));
    grp.position.copy(baseWorld);
    group.add(grp);

    renderFn(ctx, 0, 0, W, H);
    tex.needsUpdate = true;

    return { grp, baseWorld, ctx, tex, renderFn, glassMat, faceMat, spec, idx, W, H };
  });

  function update(t, groupGlowAt = 999) {
    const allGlow = smoothstep(groupGlowAt, groupGlowAt + 0.65, t);
    items.forEach(({ grp, baseWorld, ctx, tex, renderFn, glassMat, faceMat, spec, idx, W, H }) => {
      const enter = easeOutExpo(smoothstep(idx * 0.14, 0.65 + idx * 0.14, t));
      let spotlight = allGlow * 0.85;
      if (typeof spec.winStart === "number" && typeof spec.winEnd === "number") {
        const sIn = smoothstep(spec.winStart - 0.15, spec.winStart + 0.18, t);
        const sOut = 1 - smoothstep(spec.winEnd - 0.15, spec.winEnd + 0.2, t);
        spotlight = Math.max(sIn * sOut, spotlight);
      }

      const floatVec = up.clone().multiplyScalar(Math.sin(t * 2.0 + idx * 1.4) * bobAmplitude);
      const liftVec = forward.clone().multiplyScalar(-0.55 * spotlight);
      const enterSlide = up.clone().multiplyScalar(-(1 - enter) * 1.35);

      grp.position.copy(baseWorld).add(floatVec).add(liftVec).add(enterSlide);
      grp.scale.setScalar((0.78 + 0.22 * enter) * (0.96 + 0.1 * spotlight));
      grp.rotation.y = Math.PI / 4 + Math.sin(t * 1.1 + idx) * 0.03;

      renderFn(ctx, t, spotlight, W, H);
      tex.needsUpdate = true;
      glassMat.uniforms.uTime.value = t;
      glassMat.uniforms.uHighlight.value = 0.2 + 0.8 * spotlight;
      faceMat.emissiveIntensity = 0.04 + 0.12 * spotlight;
    });
  }

  return { group, cards: items, cameraPos, lookTarget, right, up, forward, update };
}
