/**
 * Core Dark Precision Tech presets, responsive 9:16 / 16:9 math, lighting, materials,
 * easing helpers, and CanvasTexture builders shared by all 20+ reusable components.
 */
import { THREE, RoundedBoxGeometry } from "../vendor/three-kit.mjs";
import {
  clamp01,
  easeInOutCubic,
  easeOutCubic,
  easeOutExpo,
  mulberry32,
  smoothstep,
} from "../vendor/hf-motion-kit.mjs";
import { createFresnelGlassMaterial } from "../vendor/hf-shaders.mjs";

export const PALETTE = Object.freeze({
  bgCanvas: "#09090B",
  bgFrame: "#111114",
  bgSurface: "#18181B",
  bgSurfaceHover: "#222227",
  border: "#27272A",
  primary: "#6366F1",
  primaryLight: "#818CF8",
  signal: "#22D3EE",
  textPrimary: "#F4F4F5",
  textSecondary: "#A1A1AA",
  textMuted: "#71717A",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#F43F5E",
  info: "#38BDF8",
});

export const HEX = Object.freeze({
  bgCanvas: 0x09090b,
  bgFrame: 0x111114,
  bgSurface: 0x18181b,
  border: 0x27272a,
  primary: 0x6366f1,
  primaryLight: 0x818cf8,
  signal: 0x22d3ee,
  textPrimary: 0xf4f4f5,
  textSecondary: 0xa1a1aa,
  success: 0x10b981,
  warning: 0xf59e0b,
  error: 0xf43f5e,
  info: 0x38bdf8,
});

export const EXPORT_PROFILES = Object.freeze({
  "vertical-4k": {
    width: 2160,
    height: 3840,
    baseWidth: 1080,
    baseHeight: 1920,
    fps: 60,
    hyperframesPreset: "portrait-4k",
    quality: "delivery",
  },
  "horizontal-4k": {
    width: 3840,
    height: 2160,
    baseWidth: 1920,
    baseHeight: 1080,
    fps: 60,
    hyperframesPreset: "landscape-4k",
    quality: "delivery",
  },
  "preview-9x16": {
    width: 540,
    height: 960,
    baseWidth: 1080,
    baseHeight: 1920,
    fps: 30,
    quality: "draft",
  },
  "preview-16x9": {
    width: 960,
    height: 540,
    baseWidth: 1920,
    baseHeight: 1080,
    fps: 30,
    quality: "draft",
  },
  "social-9x16-1080p30": { width: 1080, height: 1920, baseWidth: 1080, baseHeight: 1920, fps: 30, quality: "delivery" },
  "social-9x16-1080p60": { width: 1080, height: 1920, baseWidth: 1080, baseHeight: 1920, fps: 60, quality: "delivery" },
  "social-16x9-1080p30": { width: 1920, height: 1080, baseWidth: 1920, baseHeight: 1080, fps: 30, quality: "delivery" },
  "social-16x9-1080p60": { width: 1920, height: 1080, baseWidth: 1920, baseHeight: 1080, fps: 60, quality: "delivery" },
});

export const EASINGS = Object.freeze({
  clamp01,
  smoothstep,
  linear: (t) => clamp01(t),
  precisionDecel: (t) => easeOutExpo(t),
  smoothGlide: (t) => easeInOutCubic(t),
  easeOutCubic,
  easeOutExpo,
  easeInOutCubic,
  crispExit: (t) => {
    const x = clamp01(t);
    return x * x * x;
  },
});

/**
 * Computes responsive layout & camera scaling metrics so scenes never crop between 9:16 and 16:9.
 */
export function getViewportMetrics(width = 1080, height = 1920) {
  const aspect = width / Math.max(1, height);
  const isPortrait = aspect < 1.0;
  return {
    width,
    height,
    aspect,
    isPortrait,
    // In 9:16 portrait, subject clears top HUD (y: 288..450) & bottom captions (y: 1110+)
    heroCenterY: isPortrait ? -0.34 : -0.15,
    heroScale: isPortrait ? 0.84 : 1.05,
    perspectiveFov: isPortrait ? 35 : 34,
    camDistScale: isPortrait ? 1.24 : 1.0,
    isoFrustum: isPortrait ? 5.75 : 6.15,
    safeInsets: isPortrait
      ? { top: 288, right: 160, bottom: 260, left: 124 }
      : { top: 84, right: 120, bottom: 120, left: 112 },
  };
}

/**
 * Compute camera-relative orthonormal basis for screen-locked 3D placement.
 */
export function computeCameraBasis(cameraPos, lookTarget) {
  const forward = lookTarget.clone().sub(cameraPos).normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();
  return { forward, right, up };
}

export function roundRectPath(g, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}

export function createCanvasTexture(width, height, drawFn) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { canvas, ctx, tex };
}

export function resolveColorHex(input, fallback = HEX.signal) {
  if (typeof input === "number") return input;
  if (typeof input === "string") return new THREE.Color(input).getHex();
  return fallback;
}

export const LIGHTING_PRESETS = Object.freeze({
  precisionStudio: {
    ambientColor: 0xd4d4f8,
    ambientIntensity: 0.78,
    keyColor: 0xf4f4f5,
    keyIntensity: 1.55,
    keyPos: [5.5, 9.5, 7.0],
    rimColor: 0x22d3ee,
    rimIntensity: 1.25,
    rimPos: [-7.5, 4.5, -5.5],
    fillColor: 0x6366f1,
    fillIntensity: 7.5,
    fillDistance: 20,
    fillPos: [-3.2, 2.5, 5.2],
  },
  cyberIso: {
    ambientColor: 0xe4e4fa,
    ambientIntensity: 0.88,
    keyColor: 0xf4f4f5,
    keyIntensity: 1.9,
    keyPos: [4.5, 10.5, 6.5],
    rimColor: 0x22d3ee,
    rimIntensity: 1.45,
    rimPos: [-8.0, 4.0, -6.0],
    fillColor: 0x818cf8,
    fillIntensity: 9.0,
    fillDistance: 22,
    fillPos: [3.8, 3.0, -4.5],
  },
  productDramatic: {
    ambientColor: 0xc7d2fe,
    ambientIntensity: 0.65,
    keyColor: 0xffffff,
    keyIntensity: 1.8,
    keyPos: [6.0, 8.0, 7.5],
    rimColor: 0x22d3ee,
    rimIntensity: 1.6,
    rimPos: [-7.0, 5.0, -5.0],
    fillColor: 0x6366f1,
    fillIntensity: 10.0,
    fillDistance: 22,
    fillPos: [-4.0, 1.5, 5.5],
  },
});

export function addLightingPreset(scene, presetName = "precisionStudio", overrides = {}) {
  const base = LIGHTING_PRESETS[presetName] || LIGHTING_PRESETS.precisionStudio;
  const cfg = { ...base, ...overrides };

  const ambient = new THREE.AmbientLight(cfg.ambientColor, cfg.ambientIntensity);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(cfg.keyColor, cfg.keyIntensity);
  keyLight.position.set(...cfg.keyPos);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(cfg.rimColor, cfg.rimIntensity);
  rimLight.position.set(...cfg.rimPos);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(cfg.fillColor, cfg.fillIntensity, cfg.fillDistance);
  fillLight.position.set(...cfg.fillPos);
  scene.add(fillLight);

  return { ambient, keyLight, rimLight, fillLight };
}

export const MATERIAL_PRESETS = Object.freeze({
  obsidianChassis: () =>
    new THREE.MeshStandardMaterial({
      color: 0x18181b,
      metalness: 0.45,
      roughness: 0.54,
    }),
  obsidianSlate: () =>
    new THREE.MeshStandardMaterial({
      color: 0x111116,
      metalness: 0.5,
      roughness: 0.52,
    }),
  screenFace: (texture, emissiveHex = HEX.signal, emissiveIntensity = 0.08) =>
    new THREE.MeshStandardMaterial({
      map: texture,
      metalness: 0.08,
      roughness: 0.52,
      emissive: new THREE.Color(emissiveHex),
      emissiveIntensity,
    }),
  fresnelGlass: (opts = {}) =>
    createFresnelGlassMaterial(THREE, {
      baseColor: 0x111116,
      rimColor: HEX.primary,
      signalColor: HEX.signal,
      opacity: 0.38,
      rimPower: 2.1,
      sheenSpeed: 0.45,
      ...opts,
    }),
  wireframeSignal: (color = HEX.signal, opacity = 0.85) =>
    new THREE.MeshBasicMaterial({
      color,
      wireframe: true,
      transparent: opacity < 1,
      opacity,
    }),
  glowEmissive: (color = HEX.signal, intensity = 0.9, opacity = 1) =>
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: intensity,
      roughness: 0.45,
      metalness: 0.3,
      transparent: opacity < 1,
      opacity,
    }),
});

/**
 * Creates a bevelled glass slab with face texture + Fresnel collar.
 */
export function createGlassSlab({
  width = 2.4,
  height = 0.16,
  depth = 2.4,
  radius = 0.05,
  rimColor = HEX.primary,
  signalColor = HEX.signal,
  topTexture = null,
  frontTexture = null,
  backTexture = null,
  emissiveIntensity = 0.08,
  glassOpacity = 0.36,
}) {
  const group = new THREE.Group();
  const bodyGeo = new RoundedBoxGeometry(width, height, depth, 4, radius);
  const sideMat = MATERIAL_PRESETS.obsidianChassis();
  const topMat = topTexture ? MATERIAL_PRESETS.screenFace(topTexture, signalColor, emissiveIntensity) : sideMat;
  const frontMat = frontTexture ? MATERIAL_PRESETS.screenFace(frontTexture, signalColor, emissiveIntensity) : sideMat;
  const backMat = backTexture ? MATERIAL_PRESETS.screenFace(backTexture, rimColor, emissiveIntensity) : sideMat;

  const mesh = new THREE.Mesh(bodyGeo, [
    sideMat,
    sideMat,
    topMat,
    sideMat,
    frontMat,
    backMat,
  ]);
  group.add(mesh);

  const glassMat = MATERIAL_PRESETS.fresnelGlass({
    rimColor,
    signalColor,
    opacity: glassOpacity,
  });
  const collarW = width + 0.06;
  const collarH = height > depth ? height + 0.06 : height * 0.45;
  const collarD = depth > height ? depth + 0.06 : depth * 0.65;
  const collar = new THREE.Mesh(
    new RoundedBoxGeometry(collarW, collarH, collarD, 3, radius),
    glassMat,
  );
  group.add(collar);

  return { group, mesh, glassMat, topMat, frontMat, backMat };
}

export function seededShuffle(arr, seed = 42) {
  const rng = mulberry32(seed);
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
