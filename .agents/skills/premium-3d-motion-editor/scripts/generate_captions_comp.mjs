#!/usr/bin/env node
/**
 * Deterministic HyperFrames word-level caption sub-composition generator.
 * Reads words_tight.json (or words.json) + brand/design.json and writes compositions/captions.html.
 *
 * Usage:
 *   node generate_captions_comp.mjs --words audio/words_tight.json --out project/compositions/captions.html \
 *     --width 1080 --height 1920 --duration 29.500 [--suppress 12.0:15.5,20.0:22.0]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..", "..", "..", "..");

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--") && i + 1 < argv.length) {
      out[argv[i].slice(2)] = argv[i + 1];
      i++;
    }
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
if (!args.words || !args.out || !args.duration) {
  console.error("Required: --words <path> --out <path> --duration <sec> [--width 1080 --height 1920 --suppress start:end,...]");
  process.exit(1);
}

const W = Number(args.width || 1080);
const H = Number(args.height || 1920);
const duration = Number(args.duration);
const isPortrait = W < H;
const suppressRanges = (args.suppress || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean)
  .map((r) => r.split(":").map(Number))
  .filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));

const designPath = path.join(REPO_ROOT, "brand", "design.json");
const design = fs.existsSync(designPath) ? JSON.parse(fs.readFileSync(designPath, "utf8")) : {};
const textPrimary = design.text || "#F4F4F5";
const textTrail = design.text_secondary || "#A1A1AA";
const highlightColor = design.caption_highlight || design.accent_2 || "#22D3EE";
const maxChars = isPortrait ? 22 : 34;
const maxWords = isPortrait ? 3 : 6;

const segments = JSON.parse(fs.readFileSync(path.resolve(args.words), "utf8"));
const rawWords = segments.flatMap((s) => s.words || []);
// Merge split compound tech tokens (e.g. "Three" + ".js" -> "Three.js", "Hyper" + "Frames" -> "HyperFrames")
const MERGE_PAIRS = {
  "three|.js": "Three.js",
  "three|js": "Three.js",
  "next|.js": "Next.js",
  "node|.js": "Node.js",
  "hyper|frames": "HyperFrames",
  "web|gl": "WebGL",
  "web|gl2": "WebGL2",
  "webgl|2": "WebGL2",
};
const allWords = [];
for (let i = 0; i < rawWords.length; i++) {
  const cur = rawWords[i];
  const nxt = rawWords[i + 1];
  if (nxt && nxt.s - cur.e <= 0.16 && !/[.,!?;:]$/.test(cur.w)) {
    const nClean = nxt.w.replace(/[.,!?;:]+$/, "");
    const nTrail = nxt.w.slice(nClean.length);
    const merged = MERGE_PAIRS[`${cur.w.toLowerCase()}|${nClean.toLowerCase()}`];
    if (merged) {
      allWords.push({ w: merged + nTrail, s: cur.s, e: nxt.e });
      i++;
      continue;
    }
  }
  allWords.push(cur);
}

const isSuppressed = (t) => suppressRanges.some(([a, b]) => t >= a && t <= b);

const groups = [];
let cur = [];
for (const w of allWords) {
  if (isSuppressed((w.s + w.e) * 0.5)) {
    if (cur.length) {
      groups.push(cur);
      cur = [];
    }
    continue;
  }
  const gap = cur.length ? w.s - cur[cur.length - 1].e : 0;
  const nextLen = (cur.map((x) => x.w).join(" ") + " " + w.w).trim().length;
  const lastCh = w.w.slice(-1);
  const shortEnd = ".?!,".includes(lastCh) && w.w.length <= 6 && cur.length <= maxWords && nextLen <= maxChars + 2;
  if (cur.length && !shortEnd && (cur.length >= maxWords || nextLen > maxChars || gap >= 0.24)) {
    groups.push(cur);
    cur = [];
  }
  cur.push(w);
  if (".?!,".includes(lastCh)) {
    groups.push(cur);
    cur = [];
  }
}
if (cur.length) groups.push(cur);

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const capDivs = [];
const capData = [];
for (let gi = 0; gi < groups.length; gi++) {
  const g = groups[gi];
  const gStart = Math.max(0.02, Number((g[0].s - 0.03).toFixed(3)));
  const nxtStart = gi + 1 < groups.length ? groups[gi + 1][0].s - 0.03 : g[g.length - 1].e + 0.45;
  let gEnd = Number(Math.min(duration - 0.02, nxtStart, g[g.length - 1].e + 0.28).toFixed(3));
  if (gEnd <= gStart + 0.16) gEnd = Number(Math.min(duration - 0.02, gStart + 0.18).toFixed(3));

  const spans = g.map((w, wi) => `<span id="cw-${gi}-${wi}" class="cw">${esc(w.w)}</span>`).join(" ");
  capDivs.push(`<div id="cg-${gi}" class="cap-group"><div class="cap-pill">${spans}</div></div>`);

  const wordsArr = g.map((w, wi) => {
    const ws = Math.max(gStart, Number(w.s.toFixed(3)));
    let we = Math.min(gEnd - 0.04, Number(w.e.toFixed(3)));
    if (we <= ws + 0.05) we = Number((ws + 0.055).toFixed(3));
    const inDur = Number(Math.min(0.045, (we - ws) * 0.45).toFixed(3));
    const outAt = Number(Math.max(ws + inDur + 0.005, we).toFixed(3));
    return [wi, ws, inDur, outAt];
  });
  const exitAt = Math.max(gStart + 0.08, Number((gEnd - 0.1).toFixed(3)));
  capData.push([gi, gStart, gEnd, exitAt, wordsArr]);
}

const fontsCssPath = path.join(REPO_ROOT, "assets", "fonts", "brand-fonts.css");
const fontsCss = fs.existsSync(fontsCssPath)
  ? fs.readFileSync(fontsCssPath, "utf8").replaceAll('url("', 'url("assets/fonts/')
  : "";

const stageStyle = isPortrait
  ? "left: 124px; width: 652px; top: 1110px; height: 136px;"
  : "left: 360px; width: 1200px; bottom: 88px; height: 118px;";

const fontSize = isPortrait ? 32 : 34;

const htmlOut = `<template id="captions-template">
  <style>
${fontsCss}
#root { position: absolute; inset: 0; overflow: hidden; background: transparent; pointer-events: none; }
.cap-stage {
  position: absolute;
  ${stageStyle}
  display: flex; align-items: center; justify-content: center; overflow: visible;
}
.cap-group {
  position: absolute; inset: 0;
  display: flex; align-items: center; justify-content: center;
  overflow: visible; opacity: 0; visibility: hidden;
}
.cap-pill {
  display: inline-flex; flex-wrap: wrap; justify-content: center;
  gap: 6px 12px; padding: 12px 22px; border-radius: 14px;
  background: rgba(24, 24, 27, 0.92); border: 1px solid #27272A;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55); overflow: visible;
}
.cw {
  display: inline-block; font-family: "Inter", sans-serif; font-weight: 600;
  font-size: ${fontSize}px; line-height: 1.24; color: ${textPrimary}; letter-spacing: -0.01em;
}
  </style>
  <div id="root" data-composition-id="captions" data-width="${W}" data-height="${H}" data-start="0" data-duration="${duration.toFixed(3)}">
    <div id="cap-stage" class="cap-stage clip" data-start="0" data-duration="${duration.toFixed(3)}" data-track-index="0">
      ${capDivs.join("\n      ")}
    </div>
  </div>
  <script>
    (function () {
      const CAP = ${JSON.stringify(capData)};
      const tl = gsap.timeline({ paused: true });
      for (const [gi, gs, ge, exitAt, words] of CAP) {
        tl.set("#cg-" + gi, { opacity: 0, visibility: "hidden" }, 0);
        tl.set("#cg-" + gi, { visibility: "visible" }, gs);
        tl.fromTo("#cg-" + gi, { opacity: 0 }, { opacity: 1, duration: 0.08, ease: "power2.out" }, gs);
        for (const [wi, ws, inDur, outAt] of words) {
          tl.to("#cw-" + gi + "-" + wi, { color: "${highlightColor}", scale: 1.04, duration: inDur, ease: "power2.out" }, ws);
          tl.to("#cw-" + gi + "-" + wi, { color: "${textTrail}", scale: 1.0, duration: 0.06, ease: "power2.out" }, outAt);
        }
        tl.to("#cg-" + gi, { opacity: 0, duration: 0.09, ease: "power2.in" }, exitAt);
        tl.set("#cg-" + gi, { opacity: 0, visibility: "hidden" }, ge);
      }
      window.__timelines = window.__timelines || {};
      window.__timelines["captions"] = tl;
    })();
  </script>
</template>
`;

fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true });
fs.writeFileSync(path.resolve(args.out), htmlOut, "utf8");
console.log(`Generated ${capData.length} word-synced caption chunks -> ${args.out}`);
