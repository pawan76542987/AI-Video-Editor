/**
 * Deterministic Animated SVG + Lottie helpers for HyperFrames compositions.
 */

export function prepareSvgDrawPath(pathEl) {
  const length = pathEl.getTotalLength();
  pathEl.style.strokeDasharray = `${length}`;
  pathEl.style.strokeDashoffset = `${length}`;
  return {
    length,
    setProgress(progress) {
      const p = progress < 0 ? 0 : progress > 1 ? 1 : progress;
      pathEl.style.strokeDashoffset = `${length * (1 - p)}`;
    },
    getPointAt(progress) {
      const p = progress < 0 ? 0 : progress > 1 ? 1 : progress;
      return pathEl.getPointAtLength(length * p);
    },
  };
}

export function mountLottieWeb({
  lottieGlobal = window.lottie,
  container,
  animationData,
  path,
  renderer = "svg",
  loop = false,
}) {
  if (!lottieGlobal) {
    throw new Error("lottie-web global not loaded");
  }
  const anim = lottieGlobal.loadAnimation({
    container,
    renderer,
    loop: Boolean(loop),
    autoplay: false,
    ...(animationData ? { animationData } : { path }),
  });
  window.__hfLottie = window.__hfLottie || [];
  window.__hfLottie.push(anim);
  return anim;
}

export function mountDotLottie({
  DotLottie,
  wasmUrl,
  canvas,
  src,
  loop = false,
}) {
  DotLottie.setWasmUrl(wasmUrl);
  const player = new DotLottie({
    canvas,
    src,
    autoplay: false,
    loop: Boolean(loop),
    renderConfig: { autoResize: false, freezeOnOffscreen: false },
  });
  window.__hfLottie = window.__hfLottie || [];
  window.__hfLottie.push(player);
  return player;
}
