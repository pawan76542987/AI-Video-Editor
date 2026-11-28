/**
 * Component 17 — Cinematic Camera Reveal Presets
 * Deterministic, aspect-aware Perspective & Orthographic camera controllers:
 * "hero-push-in" | "isometric-pan" | "crane-descend" | "orbit-dolly-3q" | "macro-flyby".
 */
import { THREE } from "../vendor/three-kit.mjs";
import { easeInOutCubic, smoothstep } from "../vendor/hf-motion-kit.mjs";
import { computeCameraBasis, getViewportMetrics } from "./core.mjs";

export function createCinematicCameraReveal(opts = {}) {
  const {
    preset = "hero-push-in", // "hero-push-in" | "isometric-pan" | "crane-descend" | "orbit-dolly-3q" | "macro-flyby"
    width = 1080,
    height = 1920,
    duration = 4.0,
    target = null,
    orthographic = preset === "isometric-pan",
  } = opts;

  const metrics = getViewportMetrics(width, height);
  const lookTarget = new THREE.Vector3(
    target ? target[0] : 0,
    target ? target[1] : metrics.heroCenterY,
    target ? target[2] : 0,
  );

  let camera;
  if (orthographic) {
    const f = metrics.isoFrustum;
    camera = new THREE.OrthographicCamera(
      -f * metrics.aspect,
      f * metrics.aspect,
      f,
      -f,
      0.1,
      100,
    );
    const d = metrics.isPortrait ? 11.5 : 12.2;
    camera.position.set(d, d * 0.83, d);
    camera.lookAt(lookTarget);
  } else {
    camera = new THREE.PerspectiveCamera(metrics.perspectiveFov, metrics.aspect, 0.1, 100);
    camera.position.set(0, 3.2, 12.0 * metrics.camDistScale);
    camera.lookAt(lookTarget);
  }

  const baseIsoPos = camera.position.clone();
  const baseBasis = computeCameraBasis(baseIsoPos, lookTarget);

  function update(t) {
    const p = easeInOutCubic(smoothstep(0, Math.max(0.1, duration), t));
    const scaleDist = metrics.camDistScale;

    if (orthographic || preset === "isometric-pan") {
      const off = baseBasis.right.clone().multiplyScalar((p - 0.5) * (metrics.isPortrait ? 0.5 : 1.1));
      camera.position.copy(baseIsoPos).add(off);
      camera.lookAt(lookTarget.clone().add(off.multiplyScalar(0.35)));
      return;
    }

    if (preset === "crane-descend") {
      const ang = 0.62 - p * 0.36;
      const dist = 12.0 * scaleDist - p * 0.5;
      camera.position.set(
        Math.sin(ang) * dist,
        5.25 + Math.sin(p * Math.PI) * 0.45 - p * 0.5,
        Math.cos(ang) * dist,
      );
      camera.lookAt(lookTarget);
    } else if (preset === "orbit-dolly-3q") {
      const az = -0.38 + p * 0.62;
      const dist = 11.6 * scaleDist - p * 1.6;
      camera.position.set(Math.sin(az) * dist, 2.7 - p * 0.55, Math.cos(az) * dist);
      camera.lookAt(lookTarget);
    } else if (preset === "macro-flyby") {
      const x = -2.2 + p * 4.4;
      const y = 1.8 - Math.sin(p * Math.PI) * 0.45;
      const z = (9.6 - Math.sin(p * Math.PI) * 1.1) * scaleDist;
      camera.position.set(x, y, z);
      camera.lookAt(lookTarget);
    } else {
      // "hero-push-in" default
      const az = -0.32 + p * 0.48;
      const dist = 11.6 * scaleDist - p * 2.4;
      camera.position.set(Math.sin(az) * dist, 4.0 - p * 0.7, Math.cos(az) * dist);
      camera.lookAt(lookTarget.x, lookTarget.y + p * 0.08, lookTarget.z);
    }
  }

  update(0);
  return { camera, lookTarget, metrics, update };
}
