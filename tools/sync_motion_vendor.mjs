import { build } from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const VENDOR_DIR = path.join(ROOT, "assets", "vendor");
const MOTION_3D_DIR = path.join(ROOT, "tools", "motion_3d");

fs.mkdirSync(VENDOR_DIR, { recursive: true });
fs.mkdirSync(path.join(VENDOR_DIR, "dotlottie-web"), { recursive: true });

// 1. Bundle Three.js + JSM post-processing & geometry addons into a single offline ESM file
await build({
  entryPoints: [path.join(MOTION_3D_DIR, "three-entry.mjs")],
  bundle: true,
  format: "esm",
  minify: true,
  sourcemap: false,
  outfile: path.join(VENDOR_DIR, "three-kit.mjs"),
});

// 2. Copy pinned local runtime libraries from node_modules
const copies = [
  ["node_modules/gsap/dist/gsap.min.js", "assets/vendor/gsap.min.js"],
  ["node_modules/gsap/dist/MotionPathPlugin.min.js", "assets/vendor/MotionPathPlugin.min.js"],
  ["node_modules/lottie-web/build/player/lottie.min.js", "assets/vendor/lottie.min.js"],
  ["node_modules/lottie-web/build/player/lottie_light.min.js", "assets/vendor/lottie_light.min.js"],
  ["node_modules/@lottiefiles/dotlottie-web/dist/index.js", "assets/vendor/dotlottie-web/index.js"],
  [
    "node_modules/@lottiefiles/dotlottie-web/dist/dotlottie-player.wasm",
    "assets/vendor/dotlottie-web/dotlottie-player.wasm",
  ],
  ["tools/motion_3d/hf-motion-kit.mjs", "assets/vendor/hf-motion-kit.mjs"],
  ["tools/motion_3d/hf-shaders.mjs", "assets/vendor/hf-shaders.mjs"],
  ["tools/motion_3d/hf-svg-lottie.mjs", "assets/vendor/hf-svg-lottie.mjs"],
];

for (const [srcRel, dstRel] of copies) {
  const src = path.join(ROOT, srcRel);
  const dst = path.join(ROOT, dstRel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(src, dst);
}

// 3. Helper to mirror vendor + fonts into template directories (never touches existing projects like Vid-01)
function syncAssetsIntoProject(projectDir) {
  const assetsDir = path.join(projectDir, "assets");
  fs.mkdirSync(path.join(assetsDir, "vendor", "dotlottie-web"), { recursive: true });
  fs.mkdirSync(path.join(assetsDir, "fonts"), { recursive: true });

  for (const file of fs.readdirSync(VENDOR_DIR)) {
    const src = path.join(VENDOR_DIR, file);
    const dst = path.join(assetsDir, "vendor", file);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, dst);
    }
  }
  for (const file of fs.readdirSync(path.join(VENDOR_DIR, "dotlottie-web"))) {
    fs.copyFileSync(
      path.join(VENDOR_DIR, "dotlottie-web", file),
      path.join(assetsDir, "vendor", "dotlottie-web", file),
    );
  }

  const fontsDir = path.join(ROOT, "assets", "fonts");
  if (fs.existsSync(fontsDir)) {
    for (const file of fs.readdirSync(fontsDir)) {
      if (file.endsWith(".woff2") || file.endsWith(".css")) {
        fs.copyFileSync(path.join(fontsDir, file), path.join(assetsDir, "fonts", file));
      }
    }
  }
}

const syncTargets = [
  path.join(ROOT, "projects", "_template"),
  path.join(ROOT, "tools", "edit_kit", "project_template"),
];
for (const target of syncTargets) {
  if (fs.existsSync(target)) {
    syncAssetsIntoProject(target);
  }
}

// Allow CLI usage: node tools/sync_motion_vendor.mjs <project-dir>
const extraTarget = process.argv[2];
if (extraTarget) {
  const resolved = path.resolve(ROOT, extraTarget);
  if (resolved.includes(`${path.sep}Vid-01`)) {
    throw new Error("Refusing to modify Vid-01");
  }
  syncAssetsIntoProject(resolved);
  console.log(`Synced motion vendor + fonts to ${path.relative(ROOT, resolved)}`);
}

console.log("Built assets/vendor/three-kit.mjs and synced local GSAP, Lottie, shaders, and fonts.");
