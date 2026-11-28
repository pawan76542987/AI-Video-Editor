# Capabilities, Technical Presets & Deterministic Contract

This skill builds on the tested **AI-Video-Editor** 3D & HyperFrames stack (`tools/motion_3d/`, `assets/vendor/`) and Dark Precision Tech guidelines (`brand/brand-guidelines.md`, `brand/design.json`).

---

## 1. Existing Runtime Infrastructure Reused

| Module | Source | Purpose |
| :--- | :--- | :--- |
| `three-kit.mjs` | Bundled local `three@0.184.0` via `esbuild` | Core Three.js + `RoundedBoxGeometry`, `RoomEnvironment`, `BufferGeometryUtils`, `EffectComposer`, `RenderPass`, `UnrealBloomPass`, `ShaderPass`, `OutputPass` |
| `hf-motion-kit.mjs` | `tools/motion_3d/hf-motion-kit.mjs` | Deterministic `createThreeStage`, `mulberry32`, `withSeededRandom`, easing math, `window.devicePixelRatio` 4K backing buffer scaling, sub-composition `startOffset` seek handling |
| `hf-shaders.mjs` | `tools/motion_3d/hf-shaders.mjs` | GLSL shaders: `createDataFlowShaderMaterial`, `createTechGridShaderMaterial`, `createFresnelGlassMaterial` |
| `hf-svg-lottie.mjs` | `tools/motion_3d/hf-svg-lottie.mjs` | `prepareSvgDrawPath`, `mountLottieWeb`, `mountDotLottie` synced to `window.__hfLottie` |

---

## 2. Presets Registry (`components/core.mjs`)

### Camera Presets (`createCinematicCameraReveal`)
- **`hero-push-in`**: Progressive dolly-in + smooth azimuth orbit sweep; pairs with hero CPU cores & rings (`fov: 35°`).
- **`isometric-pan`**: True `35.26°` `OrthographicCamera` camera-basis lateral glide with zero perspective distortion; pairs with floating UI suites and bar charts.
- **`crane-descend`**: Elevated downward `27°` telephoto perspective lowering slowly onto exploded-view layer stacks.
- **`orbit-dolly-3q`**: Wide left-to-right 3/4 sweep pushing cleanly into assembled final frames or closing titles.
- **`macro-flyby`**: Diagonal grazing camera movement for timeline decks, dashboards, and hardware profiles.

All camera presets read `getViewportMetrics(width, height)` so `9:16` scales distance (`×1.24`) and centers hero content in the clear middle band (`y: 480..1070px`, below HUD header `y <= 440px` and above caption pill `y >= 1110px`), whereas `16:9` expands horizontal spacing cleanly without cropping.

### Lighting Presets (`LIGHTING_PRESETS` / `addLightingPreset`)
- **`precisionStudio`**: Soft ambient (`0xD4D4F8 @ 0.78`), balanced crisp white key (`1.55`), cyan edge rim (`0x22D3EE @ 1.25`), indigo fill point light (`0x6366F1`). Prevents white bloom blowouts.
- **`cyberIso`**: Higher ambient key ratio (`0.88` + `1.9`) tuned for `OrthographicCamera` face readability across bevelled glass cards.
- **`productDramatic`**: High-contrast cyan rim (`1.6`) + lower ambient (`0.65`) for glossy/dark beveled hardware chassis.

### Material Rules (Brand Guidelines Aligned)
- Keep metallic roughness `>= 0.45` (`0.45–0.58`) under dark bloom scenes to prevent specular white streaking (`hyperframes/references/types/3d.md`).
- Clamp shaders away from division by zero (`max(0.015, ...)`): one `NaN` pixel propagates across an entire `UnrealBloomPass` frame turning it solid black.
- Keep bloom understated (`strength: 0.24–0.34`, `threshold: 0.78–0.84`) so crisp dark typography and textures remain razor-sharp at 4K.

### Timing & Easing Presets (`EASINGS`)
- Standard entrance curve: `easeOutExpo` / CSS `cubic-bezier(0.16, 1, 0.3, 1)` (`220–400ms` UI, `0.6–1.3s` 3D expansion).
- Smooth continuous glides: `easeInOutCubic` for camera orbits, 180° flips, and carousels.
- Micro-UI exit: `crispExit` (`150–200ms`).
- **Strictly Forbidden**: Glitch wipes, spin transitions, star wipes, bouncy elastic overshoots, camera shake.

---

## 3. Custom GLSL Shaders (`hf-shaders.mjs`)

1. **`createDataFlowShaderMaterial`**: Additive tube shader streaming Gaussian optical pulses + directional trailing decay along any `CatmullRomCurve3` tube (`uTime`, `uSpeed`, `uPulseCount`, `uGlow`, `uBaseOpacity`).
2. **`createTechGridShaderMaterial`**: Procedural anti-aliased `fwidth()` minor/major floor grid with radial telemetry radar pulse and exponential radial fade to `#09090B`.
3. **`createFresnelGlassMaterial`**: View-angle Fresnel rim glow with animated diagonal specular highlight sheen driven cleanly by `uTime` and `uHighlight`.

---

## 4. Multilingual Transcription, Shared Audio & Caption Synchronization

Implemented via `tools/text_norm.py` + `tools/transcribe.py` + `tools/tighten.py` + `tools/edit_kit/final_check.py` + `scripts/generate_captions_comp.mjs`:
- **Multilingual Whisper (`Hindi / Hinglish / English`)**: Selects local `faster-whisper` `small` (`int8`, `~1.5 GB` peak RSS when `>= 2.5 GB` RAM free, automatic `base` fallback if tighter). Auto-detects Devanagari (`hi`), Romanized Hinglish (`language="en"` + Hinglish style/script prompt for fast ~5s Latin-script decoding without Devanagari/Urdu loops), and English (`en`), normalizing tech compounds (`Three.js`, `HyperFrames`, `WebGL2`, `GLSL`, `4K60`, `LUFS`, `FPS`).
- **Hinglish & Tech Verification (`final_check.py`)**: Uses phonetic Devanagari-to-Roman normalization, Hinglish vowel/compound stemming (`aapki`/`aap ki`, `krsakta`/`kar sakta`, `madad`/`madat`), and tech-term equivalence (`4k60`/`four k sixty`, `threejs`/`3js`) plus word-level timing delta checks.
- **Shared Audio Library (`assets/sfx/` & `assets/music/`)**: 20 reusable 48 kHz SFX across UI clicks/pops, cinematic whooshes, digital transitions, bass impacts, risers, and subtle tech SFX + 3 seamless 48 kHz ambient music beds (`ambient_bed.wav`, `ambient_pulse.wav`, `ambient_deep.wav`), synced automatically by `sync_skill_project.mjs`.
- **Chunking**: Max `2` lines, `3` words (`9:16` portrait) or `4–6` words (`16:9` landscape), splitting naturally on punctuation (`.?!,`) and pauses (`>= 0.24s`), with `gEnd` clamped to `duration - 0.02`.
- **Word Highlighting**: Active spoken word highlights cleanly in **Cyan Signal `#22D3EE`** (`scale: 1.04` max) at exact onset `w.s`, transitioning to trail color `#A1A1AA` at `w.e`.
- **Safe Placement & Auto-Suppression**:
  - `9:16`: Placed cleanly below the `480..1070px` 3D visual viewport (`top: 1110px`, `left: 124px`, `width: 652px` to clear TikTok/Reels right action icons and bottom description UI).
  - `16:9`: Centered at bottom safe margin (`bottom: 88px`), automatically suppressed via `--suppress` intervals whenever full-screen terminal/code occupies bottom `22%` of the frame.

---

## 5. Deterministic HyperFrames & Native 4K 60 FPS Contract

1. **Zero non-deterministic clocks**: Never call `requestAnimationFrame`, `setInterval`, `Date.now()`, `Math.random()`, or network fetches inside any scene. Always use `mulberry32(seed)` + `poseAt(t)`.
2. **Native 4K GPU Backing Buffer**: `hf-motion-kit.mjs` reads `window.devicePixelRatio || 1` when creating `WebGLRenderTarget` and `UnrealBloomPass`, ensuring `--resolution=portrait-4k` or `landscape-4k` (`deviceScaleFactor = 2`) renders crisp native `2160 × 3840` / `3840 × 2160` WebGL frames without bilinear blur.
3. **Sub-composition Local Clock**: `hf-motion-kit.mjs` reads `data-start` on the composition host inside `index.html`, passing local `[0..duration]` time into `poseAt(t)` when multi-scene compositions run sequentially.
4. **Static `main` Timeline Anchor**: Root `index.html` must hold `.to({}, { duration: TOTAL_DUR }, 0)` on `window.__timelines["main"]` so HyperFrames does not truncate ending sub-composition holds during `craft` analysis.
