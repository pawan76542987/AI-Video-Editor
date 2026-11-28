/**
 * Deterministic HyperFrames 3D & WebGL runtime kit.
 * Follows HyperFrames contract:
 *  - No requestAnimationFrame, setInterval, or wall-clock timers
 *  - Seeded PRNG (mulberry32) for reproducible Three.js UUIDs and particles
 *  - buildReady promise with compileAsync + warm-up render + 1x1 readPixels
 *  - hf-seek + window.__hfThreeTime + optional GSAP timeline sync (deduped per t)
 *  - Optional EffectComposer + UnrealBloomPass + OutputPass post-processing
 */

export function mulberry32(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function withSeededRandom(seed, fn) {
  const nativeRandom = Math.random;
  Math.random = mulberry32(seed);
  try {
    return fn();
  } finally {
    Math.random = nativeRandom;
  }
}

export function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function smoothstep(edge0, edge1, x) {
  const span = Math.max(1e-6, edge1 - edge0);
  const t = clamp01((x - edge0) / span);
  return t * t * (3 - 2 * t);
}

export function easeOutExpo(t) {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function easeInOutCubic(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutCubic(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function disposeThreeStage(renderer, scene, composer) {
  if (scene) {
    scene.traverse((obj) => {
      if (obj.geometry && typeof obj.geometry.dispose === "function") {
        obj.geometry.dispose();
      }
      const mats = obj.material ? (Array.isArray(obj.material) ? obj.material : [obj.material]) : [];
      for (const mat of mats) {
        if (!mat) continue;
        for (const key of Object.keys(mat)) {
          const val = mat[key];
          if (val && typeof val === "object" && val.isTexture && typeof val.dispose === "function") {
            val.dispose();
          }
        }
        if (mat.uniforms) {
          for (const key of Object.keys(mat.uniforms)) {
            const u = mat.uniforms[key]?.value;
            if (u && typeof u === "object" && u.isTexture && typeof u.dispose === "function") {
              u.dispose();
            }
          }
        }
        if (typeof mat.dispose === "function") mat.dispose();
      }
    });
  }
  if (composer && typeof composer.dispose === "function") {
    composer.dispose();
  }
  if (renderer && typeof renderer.dispose === "function") {
    renderer.dispose();
  }
}

/**
 * Creates a deterministic, seekable Three.js WebGL stage with optional post-processing bloom.
 */
export function createThreeStage(THREE, post, options) {
  const {
    canvas,
    width = 1920,
    height = 1080,
    readyKey = "main",
    clearColor = 0x09090b,
    clearAlpha = 1,
    exposure = 1.08,
    bloom = null, // { strength: 0.45, radius: 0.35, threshold: 0.72 }
    camera,
    seed = 1337,
    buildScene, // ({ scene, camera, renderer, width, height }) => poseAt(t)
    timeline = null,
    duration = 5,
  } = options;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: clearAlpha < 1,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  const dpr = typeof window !== "undefined" ? (window.devicePixelRatio || 1) : 1;
  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height, false);
  renderer.setClearColor(clearColor, clearAlpha);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  if (clearAlpha === 1) {
    scene.background = new THREE.Color(clearColor);
  }

  let poseAt = null;

  let composer = null;
  if (bloom && post?.EffectComposer && post?.RenderPass && post?.UnrealBloomPass && post?.OutputPass) {
    const gl = renderer.getContext();
    const isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
    const renderTarget = new THREE.WebGLRenderTarget(width * dpr, height * dpr, {
      type: THREE.HalfFloatType,
      samples: isWebGL2 ? 4 : 0,
    });
    composer = new post.EffectComposer(renderer, renderTarget);
    composer.setPixelRatio(dpr);
    composer.setSize(width, height);
    composer.addPass(new post.RenderPass(scene, camera));
    const bloomPass = new post.UnrealBloomPass(
      new THREE.Vector2(width * dpr, height * dpr),
      bloom.strength ?? 0.42,
      bloom.radius ?? 0.35,
      bloom.threshold ?? 0.75,
    );
    composer.addPass(bloomPass);
    composer.addPass(new post.OutputPass());
  }

  const pixel = new Uint8Array(4);
  function waitForGpu() {
    const gl = renderer.getContext();
    renderer.setRenderTarget(null);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  }

  let shownTime = null;
  function renderFrameNow(time) {
    if (!poseAt) return;
    const t = Math.max(0, Number(time) || 0);
    if (t === shownTime) return;
    shownTime = null;
    poseAt(t);
    if (composer) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
    waitForGpu();
    shownTime = t;
  }

  async function setup() {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    poseAt = withSeededRandom(seed, () =>
      buildScene({ scene, camera, renderer, width, height }),
    );
    poseAt(0);
    await renderer.compileAsync(scene, camera);
    if (composer) {
      composer.render();
    } else {
      renderer.render(scene, camera);
    }
    waitForGpu();
    shownTime = 0;
  }

  const ready = setup();
  window.__hf = window.__hf || {};
  window.__hf.buildReady = window.__hf.buildReady || {};
  window.__hf.buildReady[readyKey] = ready;

  const compEl = canvas?.closest?.("[data-composition-id]");
  const compId = compEl?.getAttribute?.("data-composition-id");
  const hostInMain = compId && compId !== "main" ? document.getElementById(compId) : null;
  const hostStartAttr =
    hostInMain?.getAttribute?.("data-start") ??
    compEl?.getAttribute?.("data-start");
  const startOffset =
    typeof options.startTime === "number"
      ? options.startTime
      : Number.isFinite(Number(hostStartAttr))
        ? Number(hostStartAttr)
        : 0;

  let queue = ready;
  window.addEventListener("hf-seek", (event) => {
    const rawT = event?.detail?.time ?? window.__hfThreeTime ?? 0;
    const t = Math.max(0, Math.min(duration, (Number(rawT) || 0) - startOffset));
    queue = queue
      .catch(() => {})
      .then(() => ready)
      .then(() => renderFrameNow(t));
    if (event?.detail && typeof event.detail.waitUntil === "function") {
      event.detail.waitUntil(queue);
    }
  });

  if (timeline) {
    const clock = { t: 0 };
    timeline.to(
      clock,
      {
        t: duration,
        duration,
        ease: "none",
        onUpdate: () => {
          renderFrameNow(clock.t);
        },
      },
      0,
    );
  }

  window.addEventListener("beforeunload", () => {
    disposeThreeStage(renderer, scene, composer);
  });

  return {
    renderer,
    scene,
    camera,
    composer,
    ready,
    renderAt: renderFrameNow,
  };
}
