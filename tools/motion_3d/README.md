# HyperFrames 3D & Motion Graphics Kit (`tools/motion_3d` / `assets/vendor`)

Deterministic, seekable, offline-capable motion graphics stack for `AI-Video-Editor`:

- **Three.js + WebGL2 + Post-Processing (`assets/vendor/three-kit.mjs`)**: Bundled from local `three@0.184.0` including `RoundedBoxGeometry`, `RoomEnvironment`, `BufferGeometryUtils`, `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `ShaderPass`, and `OutputPass`.
- **GSAP (`assets/vendor/gsap.min.js`, `MotionPathPlugin.min.js`)**: Local `gsap@3.15.1` for paused `window.__timelines[id]` choreography.
- **Lottie (`assets/vendor/lottie.min.js`, `assets/vendor/dotlottie-web/`)**: Local `lottie-web@5.13.0` and `@lottiefiles/dotlottie-web@0.81.0` (`index.js` + `dotlottie-player.wasm`) synced to `window.__hfLottie`.
- **Custom GLSL Shaders (`assets/vendor/hf-shaders.mjs`)**:
  - `createDataFlowShaderMaterial` — glowing animated packet stream along 3D curves/tubes.
  - `createTechGridShaderMaterial` — procedural precision grid with radial telemetry ring.
  - `createFresnelGlassMaterial` — dark translucent glass with Fresnel rim and diagonal specular sweep.
- **Runtime Helpers (`assets/vendor/hf-motion-kit.mjs`, `hf-svg-lottie.mjs`)**:
  - `createThreeStage`: registers `window.__hf.buildReady[key]` (`compileAsync` + warm-up + `gl.readPixels`), handles `hf-seek` + `window.__hfThreeTime` + `waitUntil`, deduplicates renders per timestamp, and disposes GPU resources on unload.
  - `mulberry32` / `withSeededRandom`: deterministic seeded randomness.
  - `prepareSvgDrawPath`: deterministic SVG path drawing & point-along-path sampling.

## Syncing to a Project

```bash
node tools/sync_motion_vendor.mjs projects/<your-project>
```
