# Extending, Customizing & Maintaining `premium-3d-motion-editor`

---

## 1. Customizing Component Parameters

Every component in `.agents/skills/premium-3d-motion-editor/components/` accepts an options object with sane Dark Precision Tech defaults:

```js
import {
  createAIProcessorCore,
  createOrbitalEnergyRings,
  createCinematicCameraReveal,
  addLightingPreset,
} from "./assets/components/index.mjs";

const proc = createAIProcessorCore({
  chipLabel: "CUSTOM // GPU",
  primaryColor: "#6366F1",
  signalColor: "#22D3EE",
  pinCountPerSide: 9,
  wireframeSpeed: 1.4,
});
```

### Customizing Theme Colors (Without Breaking Brand Compliance)
1. First inspect `brand/design.json` and `brand/design.md`.
2. Pass custom brand hex strings (`accent`, `accent_2`, etc.) into component `color*` parameters rather than hardcoding new colors into source components.
3. Never edit `brand/brand-guidelines.md`, `brand/color-palette.json`, `brand/design-tokens.css`, or `.agents/rules/brand-design-system.md`.

---

## 2. Creating Responsive `9:16` & `16:9` Scenes Without Cropping

Never take a landscape camera matrix and slice off left/right margins for Reels/Shorts! Instead:
- Initialize `createCinematicCameraReveal({ preset, width, height, duration })` — it automatically computes vertical FOV spacing (`camDistScale = 1.24` in portrait vs `1.0` in landscape) and centers `lookAt` inside the clear visual band (`y = -0.34` in portrait vs `-0.15` in landscape).
- Pass `isPortrait: width < height` to spatial layout builders (`createFloatingIsometricCards`, `createAnimatedDataPipeline`, `create3DBarCharts`, `createFloatingGlassDashboard`, `createAnimatedComparisonDiagram`, `create3DFlowchartStage`) so card grids rearrange cleanly (e.g., `2×2` staggered vertical vs `4`-across panorama; stacked before/after vs side-by-side).

---

## 3. Adding a New Reusable Component (21+)

Follow this exact contract to add a component cleanly:
1. Create `.agents/skills/premium-3d-motion-editor/components/21-<name>.mjs`.
2. Import Three.js primitives ONLY from `../vendor/three-kit.mjs`, determinism helpers (`mulberry32`, easings) from `../vendor/hf-motion-kit.mjs`, and shaders from `../vendor/hf-shaders.mjs`.
3. Never call `Math.random()`, `requestAnimationFrame()`, `setInterval()`, `Date.now()`, or external HTTP URLs.
4. Export a factory `create<ComponentName>(opts = {})` returning `{ group, ..., update(t) }` where `update(t)` is a pure function of scene-local seconds `t`.
5. Re-export the factory in `components/index.mjs`.
6. Document its options in `references/02-component-catalog.md`.
7. Register it in `scripts/verify_components_harness.py` and verify via:
   ```bash
   .venv/bin/python .agents/skills/premium-3d-motion-editor/scripts/verify_components_harness.py
   ```

---

## 4. Export Quality Profiles & Custom Overrides

Standard export matrix implemented across the skill:

| Profile Name | Dimensions | FPS | HyperFrames Flags / Pipeline | Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **`vertical-4k` (Default Vertical)** | `2160 × 3840` | `60` | `--resolution=portrait-4k --fps 60 -q delivery -w 2` + `master_audio_export.py` | Default final vertical delivery |
| **`horizontal-4k` (Default Landscape)** | `3840 × 2160` | `60` | `--resolution=landscape-4k --fps 60 -q delivery -w 2` + `master_audio_export.py` | Default final YouTube 16:9 delivery |
| **`preview-9x16` / `preview-16x9`** | `540 × 960` / `960 × 540` | `30` | `-q draft --fps 30` + FFmpeg Lanczos 2× downscale | Fast lightweight approval preview |
| **`social-1080p`** | `1080 × 1920` or `1920 × 1080` | `30` / `60` | `--fps 30` (or `60`) `-q delivery` + `master_audio_export.py` | Secondary 1080p platform upload |

Always render directly from the original HTML/WebGL composition. To override resolution or frame rate when requested by the creator (e.g., `1440p` or `24fps`), update `EXPORT_PROFILES` argument or pass `--resolution=<preset> --fps=<n>` directly to `hyperframes render`.
