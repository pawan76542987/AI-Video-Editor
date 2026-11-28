/**
 * Component 07 — 3D Video Editing Timeline Deck
 * Multi-track 3D workstation panel with animated playhead scrubber, track clips,
 * floating inspector panels, and optional clean AI backplate.
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import { easeOutExpo, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";
import { createCanvasTexture, HEX, MATERIAL_PRESETS, resolveColorHex, roundRectPath } from "./core.mjs";

function makeTimelineDeckTexture({ headerTitle, badgeText, badgeColor, accentBorder, tracks, metricsLine }) {
  return createCanvasTexture(1024, 640, (g, W, H) => {
    g.fillStyle = "#111115";
    g.fillRect(0, 0, W, H);

    g.fillStyle = "#18181D";
    g.fillRect(0, 0, W, 76);
    g.fillStyle = "#27272A";
    g.fillRect(0, 76, W, 2);

    g.fillStyle = "#F4F4F5";
    g.font = '700 26px "Space Grotesk", sans-serif';
    g.fillText(headerTitle, 30, 46);

    g.fillStyle = "rgba(34, 211, 238, 0.16)";
    roundRectPath(g, W - 230, 18, 200, 40, 10);
    g.fill();
    g.strokeStyle = badgeColor;
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = badgeColor;
    g.font = '700 20px "JetBrains Mono", monospace';
    g.fillText(badgeText, W - 210, 45);

    g.fillStyle = "#09090B";
    roundRectPath(g, 24, 96, W - 48, 128, 12);
    g.fill();
    g.strokeStyle = "#27272A";
    g.stroke();
    g.fillStyle = "#A1A1AA";
    g.font = '600 22px "JetBrains Mono", monospace';
    g.fillText(metricsLine, 46, 140);

    // Keyframe markers row
    for (let k = 0; k < 18; k++) {
      g.fillStyle = k % 3 === 0 ? badgeColor : "#6366F1";
      g.beginPath();
      g.arc(54 + k * 52, 188 + ((k * 13) % 18), 5, 0, Math.PI * 2);
      g.fill();
    }

    const palette = ["#6366F1", "#22D3EE", "#F59E0B", "#FB7185", "#10B981"];
    tracks.forEach((tr, r) => {
      const y = 248 + r * 62;
      g.fillStyle = "#18181D";
      roundRectPath(g, 24, y, 82, 48, 8);
      g.fill();
      g.fillStyle = "#A1A1AA";
      g.font = '700 20px "JetBrains Mono", monospace';
      g.fillText(tr.label, 44, y + 31);

      g.fillStyle = "#09090B";
      roundRectPath(g, 118, y, W - 142, 48, 8);
      g.fill();

      let cx = 128;
      const segs = tr.segments || [160, 110, 180, 140, 120];
      segs.forEach((bw, b) => {
        if (cx + bw > W - 36) return;
        g.fillStyle = tr.color || palette[(r + b) % palette.length];
        roundRectPath(g, cx, y + 8, bw, 32, 6);
        g.fill();
        cx += bw + 14;
      });
    });

    g.strokeStyle = accentBorder;
    g.lineWidth = 4;
    roundRectPath(g, 4, 4, W - 8, H - 8, 22);
    g.stroke();
  }).tex;
}

export function create3DVideoTimeline(opts = {}) {
  const {
    headerTitle = "3D NLE // MULTI-TRACK",
    badgeText = "6 TRACKS · 60 FPS",
    badgeColor = "#22D3EE",
    accentBorder = "#6366F1",
    metricsLine = "PLAYHEAD LOCKED · WORD TIMECODES SYNCED",
    tracks = [
      { label: "V3", segments: [190, 140, 210, 130], color: "#22D3EE" },
      { label: "V2", segments: [120, 260, 180, 190], color: "#818CF8" },
      { label: "V1", segments: [340, 220, 260], color: "#6366F1" },
      { label: "A1", segments: [780], color: "#10B981" },
      { label: "A2", segments: [180, 150, 240, 120], color: "#F59E0B" },
      { label: "CC", segments: [130, 110, 140, 160, 150], color: "#22D3EE" },
    ],
    deckWidth = 2.65,
    deckHeight = 1.66,
    scrubWindow = [0.05, 3.0],
    playheadColor = "#22D3EE",
  } = opts;

  const group = new THREE.Group();
  const frontTex = makeTimelineDeckTexture({
    headerTitle,
    badgeText,
    badgeColor,
    accentBorder,
    tracks,
    metricsLine,
  });

  const bodyMat = MATERIAL_PRESETS.obsidianChassis();
  const faceMat = MATERIAL_PRESETS.screenFace(frontTex, resolveColorHex(accentBorder), 0.08);
  const deck = new THREE.Mesh(
    new RoundedBoxGeometry(deckWidth, deckHeight, 0.11, 4, 0.06),
    [bodyMat, bodyMat, bodyMat, bodyMat, faceMat, bodyMat],
  );
  group.add(deck);

  const glassMat = createFresnelGlassMaterial(THREE, {
    baseColor: 0x111114,
    rimColor: resolveColorHex(accentBorder),
    signalColor: resolveColorHex(playheadColor),
    opacity: 0.34,
  });
  const collar = new THREE.Mesh(new RoundedBoxGeometry(deckWidth + 0.1, deckHeight + 0.1, 0.06, 3, 0.07), glassMat);
  group.add(collar);

  const playhead = new THREE.Mesh(
    new RoundedBoxGeometry(0.032, deckHeight * 0.62, 0.16, 2, 0.01),
    new THREE.MeshBasicMaterial({ color: resolveColorHex(playheadColor) }),
  );
  playhead.position.set(-deckWidth * 0.34, -deckHeight * 0.16, 0.08);
  group.add(playhead);

  function update(t) {
    const enter = easeOutExpo(smoothstep(0.0, 0.55, t));
    const scrub = smoothstep(scrubWindow[0], scrubWindow[1], t);
    group.scale.setScalar(0.86 + 0.14 * enter);
    playhead.position.x = -deckWidth * 0.34 + scrub * (deckWidth * 0.68);
    glassMat.uniforms.uTime.value = t;
    glassMat.uniforms.uHighlight.value = 0.25 + 0.45 * enter;
  }

  return { group, deck, collar, playhead, glassMat, update };
}
