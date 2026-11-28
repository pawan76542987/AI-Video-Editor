#!/usr/bin/env node
/**
 * Syncs local Three.js/GSAP/Lottie/GLSL vendor runtime, all 20+ reusable 3D components,
 * local brand fonts, and brand CSS tokens into a HyperFrames project's assets/ folder.
 *
 * Usage:
 *   node .agents/skills/premium-3d-motion-editor/scripts/sync_skill_project.mjs projects/<slug>/project
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(SKILL_DIR, "..", "..", "..");

const targetArg = process.argv[2];
if (!targetArg) {
  console.error("Usage: node sync_skill_project.mjs <project-dir>");
  process.exit(1);
}

const resolvedTarget = path.resolve(REPO_ROOT, targetArg);
const relTarget = path.relative(REPO_ROOT, resolvedTarget);
if (
  relTarget === "projects/Vid-01" ||
  relTarget.startsWith("projects/Vid-01/") ||
  relTarget === "projects/Vid-01-v2" ||
  relTarget.startsWith("projects/Vid-01-v2/")
) {
  throw new Error(`Refusing to modify protected baseline project ${relTarget}.`);
}

const assetsDir = path.join(resolvedTarget, "assets");
const vendorDst = path.join(assetsDir, "vendor");
const compDst = path.join(assetsDir, "components");
const fontsDst = path.join(assetsDir, "fonts");
const sfxDst = path.join(assetsDir, "sfx");
const musicDst = path.join(assetsDir, "music");

fs.mkdirSync(path.join(vendorDst, "dotlottie-web"), { recursive: true });
fs.mkdirSync(compDst, { recursive: true });
fs.mkdirSync(fontsDst, { recursive: true });
fs.mkdirSync(sfxDst, { recursive: true });
fs.mkdirSync(musicDst, { recursive: true });

// 1. Copy vendor libs from workspace assets/vendor/
const vendorSrc = path.join(REPO_ROOT, "assets", "vendor");
if (!fs.existsSync(vendorSrc)) {
  throw new Error(`Missing workspace assets/vendor at ${vendorSrc}. Run 'node tools/sync_motion_vendor.mjs' first.`);
}
for (const entry of fs.readdirSync(vendorSrc)) {
  const s = path.join(vendorSrc, entry);
  const d = path.join(vendorDst, entry);
  if (fs.statSync(s).isFile()) {
    fs.copyFileSync(s, d);
  }
}
const dlSrc = path.join(vendorSrc, "dotlottie-web");
if (fs.existsSync(dlSrc)) {
  for (const f of fs.readdirSync(dlSrc)) {
    fs.copyFileSync(path.join(dlSrc, f), path.join(vendorDst, "dotlottie-web", f));
  }
}

// 2. Copy all reusable 3D & diagram components
const compSrc = path.join(SKILL_DIR, "components");
let compCount = 0;
for (const entry of fs.readdirSync(compSrc)) {
  if (entry.endsWith(".mjs")) {
    fs.copyFileSync(path.join(compSrc, entry), path.join(compDst, entry));
    compCount++;
  }
}

// 3. Copy local fonts
const fontsSrc = path.join(REPO_ROOT, "assets", "fonts");
if (fs.existsSync(fontsSrc)) {
  for (const f of fs.readdirSync(fontsSrc)) {
    if (f.endsWith(".woff2") || f.endsWith(".css")) {
      fs.copyFileSync(path.join(fontsSrc, f), path.join(fontsDst, f));
    }
  }
}

// 4. Copy brand tokens CSS (never modifies source brand/design-tokens.css)
const tokensSrc = path.join(REPO_ROOT, "brand", "design-tokens.css");
if (fs.existsSync(tokensSrc)) {
  fs.copyFileSync(tokensSrc, path.join(assetsDir, "brand-tokens.css"));
}

// 5. Copy shared SFX & ambient music if present
const AUDIO_EXTS = new Set([".wav", ".mp3", ".ogg", ".m4a"]);
const sfxSrc = path.join(REPO_ROOT, "assets", "sfx");
let sfxCount = 0;
if (fs.existsSync(sfxSrc)) {
  for (const f of fs.readdirSync(sfxSrc)) {
    const s = path.join(sfxSrc, f);
    if (fs.statSync(s).isFile() && AUDIO_EXTS.has(path.extname(f).toLowerCase())) {
      fs.copyFileSync(s, path.join(sfxDst, f));
      sfxCount++;
    }
  }
}

const musicSrc = path.join(REPO_ROOT, "assets", "music");
let musicCount = 0;
if (fs.existsSync(musicSrc)) {
  for (const f of fs.readdirSync(musicSrc)) {
    const s = path.join(musicSrc, f);
    if (fs.statSync(s).isFile() && AUDIO_EXTS.has(path.extname(f).toLowerCase())) {
      fs.copyFileSync(s, path.join(musicDst, f));
      musicCount++;
    }
  }
}

console.log(`Synced vendor libs, ${compCount} component modules, fonts, ${sfxCount} sfx, ${musicCount} music & tokens -> ${relTarget}/assets/`);
