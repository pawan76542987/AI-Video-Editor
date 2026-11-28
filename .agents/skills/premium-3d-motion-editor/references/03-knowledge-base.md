# Continuous Improvement Knowledge Base (`premium-3d-motion-editor`)

> **Governance Rule**: Only log permanent visual or workflow preferences here AFTER the creator explicitly approves a result or locks a rule. Never auto-save rejected, speculative, or unapproved choices as permanent defaults. Always log dated rules to `brand/design.md` in sync (never overwrite `brand/brand-guidelines.md`, `brand/color-palette.json`, `brand/design-tokens.css`, or `.agents/rules/brand-design-system.md`).

---

## 1. Approved Dated Editing Rules

- **2026-11-27 (`brand/design.md`)**: Initialized Dark Precision Tech tokens (`#09090B` canvas, `#18181B` surface, `#27272A` borders, `#6366F1` Electric Indigo, `#22D3EE` Cyan Signal, `Space Grotesk` / `Inter` / `JetBrains Mono`), `-14.0 LUFS` / `-1.0 dBTP` audio master, micro-UI SFX gap `>= 0.35s`.
- **2026-11-28 (`Vid-01-v2` Preview Approval)**: Approved 3D architecture ratio: `>= 60%` genuine Three.js / animated diagrams, `~30%` animated UI & synced Hinglish/word captions, `<= 10%` text-only; crisp Three.js hardware-to-software exploded isometric stacks + orthographic `35.26°` floating cards with live `CanvasTexture` widgets + 6-stage `MotionPath` pipeline + curved assembly finale.
- **2026-11-28 (Audio Mastering Lock)**: Master every rendered video through two-pass EBU R128 normalization targeting `-14.0 LUFS` integrated loudness and maximum `-1.0 dBTP` true peak, AAC `48 kHz` `320 kbps`.
- **2026-11-28 (Default Export Quality Upgrade)**: Default final delivery masters to **native 4K UHD @ 60 FPS** (`2160 × 3840` vertical `9:16`, `3840 × 2160` horizontal `16:9`), rendered directly from the HyperFrames composition without upscaling or frame duplication; use `540p @ 30 FPS` for approval previews and `1080p @ 30/60 FPS` for social-specific exports. Allow user override anytime.
- **2026-11-28 (Multilingual Whisper, Shared Audio & M2 Preflight Optimization)**:
  - Switched `tools/transcribe.py` & `tools/edit_kit/final_check.py` from English-only `small.en` to RAM-aware multilingual `small` (`int8`, `~1.5 GB` peak RSS with automatic `base` fallback `< 2.5 GB` free RAM), with `tools/text_norm.py` providing Devanagari/Hinglish/tech-term normalization (`Three.js`, `HyperFrames`, `4K60`, `WebGL2`, `GLSL`) and Hinglish phonetic verification (`Vid-01-v2` audit improved from `36.7%` to `98.1%`).
  - Populated reusable 48 kHz shared audio library (`assets/sfx/` 20 SFX files across whooshes, UI clicks/pops, digital transitions, bass impacts, risers, tech SFX + `assets/music/` 3 ambient beds), reusing existing `Vid-01`/`Vid-01-v2` assets and syncing via `scripts/sync_skill_project.mjs` (which now guards both `Vid-01` and `Vid-01-v2`).
  - Added [`scripts/render_preflight.py`](../scripts/render_preflight.py) for automatic disk-space and Apple M2 memory checks before rendering, defaulting to `-w 2` (`-w 1 --low-memory-mode` when `< 2.5 GB` available) and warning/blocking on insufficient storage.

---

## 2. Approved Visual Styles & Reference Benchmarks

1. **Exploded Architecture Pattern (Reference 1 Benchmark)**:
   - Isometric perspective (`fov: 27°`), stacked dark translucent obsidian plates with subtle circuit PCB textures, physical 3D server racks / containers / neural disc / hologram core seated directly ON decks, outward floor circuit traces, glowing vertical data conduits piercing all tiers, and faint wireframe constellations + schematic blueprints in deep `-Z`.
2. **Floating Isometric UI Pattern (Reference 2 Benchmark)**:
   - `OrthographicCamera` tilted `35.26°` along `[11.5, 9.6, 11.5]`, `RoundedBoxGeometry` slabs + protruding top-left 3D pill tabs, diagonal motion streak bars behind cards, subtle circular HUD ring accents, and live frame-updated canvas surfaces (`CanvasTexture`) rather than static screenshots.
3. **Portrait `9:16` Vertical Safe Zones**:
   - HUD header: `left: 124px, top: 288px, width: 744px`
   - Primary 3D hero focal band: `y: 480px..1070px`
   - Word-synced captions pill: `left: 124px, width: 652px, top: 1110px` (clears right social action rail `x >= 776px` and bottom creator meta `y >= 1320px`).

---

## 3. Common Rendering Mistakes & Verified Solutions

| Bug / Failure Mode | Root Cause Observed | Verified Solution |
|---|---|---|
| **`line_unread` warning at closing scene (`finale_3d` at `28.008s`)** | Root `index.html` left `window.__timelines["main"]` as an empty `0s` timeline. During `check` capture probing, HyperFrames fell back and collapsed sub-composition duration perception on the closing title. Also a title animated late can violate `0.5 + 0.3 * words` visible hold floor. | 1) Always terminate `window.__timelines["main"]` with `.to({}, { duration: TOTAL_DUR }, 0)`. 2) Animate closing title elements in by `t = 0.25s`, add `data-hold="true"`, and use `computeClosingHoldFloor()` to ensure remaining duration >= `max(2.0, 0.5 + 0.3 * words)`. |
| **Blurry 4K Three.js / Bloom Canvas when rendering `--resolution=portrait-4k`** | `hf-motion-kit.mjs` originally hardcoded `renderer.setPixelRatio(1)` and `new WebGLRenderTarget(width, height)` even when Chrome ran at `deviceScaleFactor: 2`. | Read `const dpr = window.devicePixelRatio || 1`, pass `dpr` to `renderer.setPixelRatio(dpr)` + `composer.setPixelRatio(dpr)`, and size `WebGLRenderTarget` and `UnrealBloomPass` vector to `(width * dpr, height * dpr)`. |
| **Sub-compositions freeze at `t = 0` or desync during `hf-seek`** | `createThreeStage` previously fed global timeline time `event.detail.time` straight into `poseAt(t)`, ignoring `data-start` on sub-composition hosts (`7.68s`, `14.42s`, etc.). | Inspect `hostInMain?.getAttribute("data-start") ?? compEl?.getAttribute("data-start")`, subtract `startOffset`, and clamp `[0, duration]` in `hf-seek`. |
| **`SyntaxError` / Lint failures from template literals in selector strings** | Writing `` `#node-${i}` `` dynamically inside HyperFrames composition script blocks tripped static lint rules. | Use static IDs or array iteration over plain string selectors (`"#sn-1"`, `"#pa-1"`), or precompute lists in Python/Node generators. |
| **Black screen / corrupted bloom frame** | Dividing by `0` in custom fragment shaders or `pow(negative, ...)` creates a single `NaN` pixel that `UnrealBloomPass` blurs across the entire viewport. | Always `max(1e-4, denom)` and `clamp(..., 0.0, 1.0)` before `pow()` in GLSL; keep metal `roughness >= 0.45` and `bloom.threshold >= 0.78`. |
| **Apple M2 Chrome memory thrashing during 4K 60fps render** | Auto-spawning 4–8 parallel headless Chrome tabs with `4K` WebGL render targets exceeds unified RAM headroom (`14G` used). | Pin `--workers=2` (`-w 2`) via `render_preflight.py` for 4K 60fps renders on 16GB Apple Silicon Macs; run a 2s `--start`/`--end` test slice first. |
| **Transient 8K MSAA GPU allocation spike in `EffectComposer`** | Passing a `dpr`-scaled `WebGLRenderTarget` and then calling `composer.setPixelRatio(dpr)` before `setSize(width, height)` briefly resized buffers to `width * dpr^2`. | Remove redundant `composer.setPixelRatio(dpr)` in `tools/motion_3d/hf-motion-kit.mjs` (`EffectComposer` already reads `renderer.getPixelRatio()`), calling only `composer.setSize(width, height)`. |
| **`16:9` scan bar oversizing / 3D pill overlap / conduit crossing text** | `createAnimatedComparisonDiagram` rotated a `5.4`-width beam vertically; `createFloatingIsometricCards` drew header tags behind protruding pill tabs; `04`/`16` arced conduits in `+Z` across text. | Sized 16:9 `scanPlane` to `2.1`, offset card `tag` to `x = 328` when `withPillTabs && spec.pill`, and routed conduit midpoints cleanly behind card faces (`-Z`). |
| **Hinglish / tech-term Whisper errors & low `final_check.py` scores** | `small.en` cannot transcribe Hindi/Hinglish accurately; unprompted `language="en"` on `small` translates Hindi into English; unprompted `language="hi"` loops/slows (`~37–76s`). | Use `small` (`int8`) with Hinglish `language="en"` + style/script prompt (`~5s`), `language="hi"` + `vad_filter=True` for Devanagari, and `tools/text_norm.py` phonetic + tech compound normalization. |
| **Caption-vs-VO drift or hidden last phrase** | Using raw Whisper `words.json` after cutting silences shifts all timestamps; SFX peaking over dialogue masks words in `final_check.py`. | Always consume `words_tight.json` emitted by `tighten.py`, keep micro-UI SFX volume `0.14–0.18` with `>= 0.35s` spacing, clamp `gEnd` to `duration - 0.02`, and audit final MP4 via `final_check.py`. |
