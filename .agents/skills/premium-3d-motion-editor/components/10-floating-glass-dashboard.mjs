/**
 * Component 10 — Floating Glass Dashboard
 * Curved spatial multi-panel glass telemetry HUD that adapts radius & layout cleanly
 * between vertical 9:16 portrait and 16:9 widescreen workspaces.
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makeDashPanelRenderer(spec) {
  return (g, t, W, H) => {
    g.fillStyle = "#121218";
    g.fillRect(0, 0, W, H);
    g.strokeStyle = spec.accent || "#22D3EE";
    g.lineWidth = 5;
    roundRectPath(g, 5, 5, W - 10, H - 10, 22);
    g.stroke();

    g.fillStyle = "rgba(99, 102, 241, 0.18)";
    g.fillRect(6, 6, W - 12, 74);

    g.fillStyle = spec.accent || "#22D3EE";
    g.font = '700 22px "JetBrains Mono", monospace';
    g.fillText(spec.tag || "SYS // TELEMETRY", 28, 52);

    g.fillStyle = "#F4F4F5";
    g.font = '700 38px "Space Grotesk", sans-serif';
    g.fillText(spec.title || "Telemetry", 28, 134);

    if (Array.isArray(spec.rows)) {
      spec.rows.forEach(([lbl, val, pct], idx) => {
        const y = 176 + idx * 78;
        g.fillStyle = "#A1A1AA";
        g.font = '600 22px "JetBrains Mono", monospace';
        g.fillText(lbl, 28, y);

        g.fillStyle = "#F4F4F5";
        g.textAlign = "right";
        g.fillText(val, W - 28, y);
        g.textAlign = "left";

        roundRectPath(g, 28, y + 14, W - 56, 16, 8);
        g.fillStyle = "#09090B";
        g.fill();

        const pulse = 0.92 + 0.08 * Math.sin(t * 3.0 + idx);
        roundRectPath(g, 28, y + 14, Math.round((W - 56) * Math.min(1, pct * pulse)), 16, 8);
        g.fillStyle = spec.accent || "#22D3EE";
        g.fill();
      });
    } else {
      g.fillStyle = spec.accent || "#22D3EE";
      g.font = '700 68px "Space Grotesk", sans-serif';
      g.fillText(spec.heroValue || "99.9%", 28, 250);
      g.fillStyle = "#A1A1AA";
      g.font = '500 24px "Inter", sans-serif';
      g.fillText(spec.subtitle || "Deterministic render lock active", 28, 304);
    }
  };
}

export function createFloatingGlassDashboard(opts = {}) {
  const {
    isPortrait = true,
    panels = [
      {
        tag: "01 // SYSTEM",
        title: "GPU Pipeline",
        accent: "#818CF8",
        rows: [
          ["WEBGL2 THREADS", "4 ACTIVE", 0.92],
          ["BLOOM PASS", "HALF-FLOAT", 0.85],
          ["FRAMES SYNC", "100%", 0.99],
        ],
      },
      {
        tag: "02 // MASTER KPI",
        title: "Render Output",
        accent: "#22D3EE",
        heroValue: "4K @ 60 FPS",
        subtitle: "Native deviceScaleFactor=2 WebGL2",
      },
      {
        tag: "03 // AUDIO DSP",
        title: "EBU R128 Lock",
        accent: "#10B981",
        rows: [
          ["LOUDNESS", "-14.0 LUFS", 0.9],
          ["TRUE PEAK", "-1.2 dBTP", 0.82],
          ["VOICE CLEAR", "VERIFIED", 0.96],
        ],
      },
    ],
    curvatureRadius = isPortrait ? 3.2 : 4.8,
    floatSpeed = 1.6,
  } = opts;

  const group = new THREE.Group();
  const bodyMat = MATERIAL_PRESETS.obsidianChassis();
  const pw = isPortrait ? 1.72 : 2.15;
  const ph = isPortrait ? 1.24 : 1.5;
  const pGeo = new RoundedBoxGeometry(pw, ph, 0.08, 3, 0.05);
  const bGeo = new RoundedBoxGeometry(pw + 0.08, ph + 0.08, 0.04, 3, 0.06);

  const panelObjects = panels.map((spec, idx) => {
    const grp = new THREE.Group();
    const W = 560;
    const H = 420;
    const cvs = document.createElement("canvas");
    cvs.width = W;
    cvs.height = H;
    const ctx = cvs.getContext("2d");
    const tex = new THREE.CanvasTexture(cvs);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    const drawFn = makeDashPanelRenderer(spec);
    drawFn(ctx, 0, W, H);
    tex.needsUpdate = true;

    const accentHex = resolveColorHex(spec.accent || "#22D3EE");
    const faceMat = MATERIAL_PRESETS.screenFace(tex, accentHex, 0.08);
    grp.add(new THREE.Mesh(pGeo, [bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat]));

    const glassMat = createFresnelGlassMaterial(THREE, {
      baseColor: 0x111116,
      rimColor: HEX.primary,
      signalColor: accentHex,
      opacity: 0.36,
    });
    const back = new THREE.Mesh(bGeo, glassMat);
    back.position.z = -0.05;
    grp.add(back);

    const n = panels.length;
    const rel = n > 1 ? idx / (n - 1) - 0.5 : 0;
    const basePos = isPortrait
      ? new THREE.Vector3(rel * 0.95, -rel * 2.1, -Math.abs(rel) * 0.6)
      : new THREE.Vector3(Math.sin(rel * 0.85) * curvatureRadius, Math.abs(rel) * 0.2, Math.cos(rel * 0.85) * curvatureRadius - curvatureRadius);

    grp.position.copy(basePos);
    grp.rotation.y = isPortrait ? -rel * 0.28 : -rel * 0.48;
    group.add(grp);

    return { grp, basePos, baseRotY: grp.rotation.y, ctx, tex, drawFn, glassMat, idx, W, H };
  });

  function update(t) {
    panelObjects.forEach(({ grp, basePos, baseRotY, ctx, tex, drawFn, glassMat, idx, W, H }) => {
      const enter = easeOutExpo(smoothstep(idx * 0.14, idx * 0.14 + 0.65, t));
      const bob = Math.sin(t * floatSpeed + idx * 1.3) * 0.06;
      grp.position.set(basePos.x, basePos.y + bob - (1 - enter) * 0.9, basePos.z);
      grp.rotation.y = baseRotY + Math.sin(t * 0.9 + idx) * 0.03;
      grp.scale.setScalar(Math.max(0.01, enter));
      drawFn(ctx, t, W, H);
      tex.needsUpdate = true;
      glassMat.uniforms.uTime.value = t;
      glassMat.uniforms.uHighlight.value = 0.25 + 0.5 * enter;
    });
  }

  return { group, panelObjects, update };
}
