---
name: premium-3d-motion-editor
description: >-
  Default production-ready 3D motion graphics, technical diagram, and video editing skill
  for the AI-Video-Editor workspace. Automatically activate whenever the user asks to
  edit a video, upgrade an existing video, build a YouTube explainer or vertical Reel/Short,
  or produce 3D motion graphics, animated pipelines, exploded architecture, or word-synced
  captions using HyperFrames and Three.js at native 4K 60 FPS delivery quality.
---

# Premium 3D Motion Editor

Production-ready Three.js + WebGL2 + GLSL + GSAP + Lottie + HyperFrames video editing system calibrated for **Dark Precision Tech** (`#09090B` canvas, `#18181B` surface, `#6366F1` Electric Indigo, `#22D3EE` Cyan Signal) and native **4K UHD @ 60 FPS** delivery.

- **Runtime CLI rule**: Execute HyperFrames via `node .agents/skills/hyperframes/scripts/plugin-cli.mjs <command>` inside project directory. Use `.venv/bin/python` for Python audio/storyboard/mastering scripts. Never use paid APIs or reinstall working packages.
- **Brand preservation rule**: Read `brand/brand-guidelines.md`, `brand/design.md`, and `brand/design.json` before starting any edit. Never alter `brand/brand-guidelines.md`, `brand/color-palette.json`, `brand/design-tokens.css`, or `.agents/rules/brand-design-system.md`. Log only explicitly approved new preferences with `YYYY-MM-DD` date into `brand/design.md` and [`references/03-knowledge-base.md`](./references/03-knowledge-base.md).
- **Source protection rule**: Never modify or overwrite completed baseline projects (`Vid-01`, `Vid-01-v2`) or previously delivered masters in `exports/` when creating a new version — always scaffold `projects/<slug>/` or `<slug>-v2/`.

---

## Default Master Export Quality Rules

| Target Tier | Resolution | Frame Rate | Pipeline Command | Audio Spec |
| :--- | :--- | :--- | :--- | :--- |
| **Vertical Master (`9:16`) — DEFAULT** | **`2160 × 3840`** (Native 4K UHD) | **`60 FPS`** | `render . --resolution=portrait-4k --fps 60 -q delivery -w 2` | AAC 48 kHz 320 kbps, `-14.0 LUFS`, `<= -1.0 dBTP` |
| **Horizontal Master (`16:9`) — DEFAULT** | **`3840 × 2160`** (Native 4K UHD) | **`60 FPS`** | `render . --resolution=landscape-4k --fps 60 -q delivery -w 2` | AAC 48 kHz 320 kbps, `-14.0 LUFS`, `<= -1.0 dBTP` |
| **Approval Preview** | **`540p`** (`540×960` / `960×540`) | **`30 FPS`** | `render . -q draft --fps 30` → 2× Lanczos resize for light review | Normalised mix (`~192 kbps`) |
| **Social Platform Export** | **`1080p`** (`1080×1920` / `1920×1080`) | **`30` or `60 FPS`** | `render . --fps 30\|60 -q delivery -w 2` | AAC 48 kHz 320 kbps, `-14.0 LUFS` |

- **Zero Fake Upscaling Rule**: Always render directly from the original HTML/WebGL composition via HyperFrames `deviceScaleFactor` (backed by `dpr`-aware Three.js WebGL & Bloom buffers in `hf-motion-kit.mjs`). NEVER upscale a rendered 1080p MP4 to 4K or duplicate 30 FPS frames to simulate 60 FPS.
- **User Override**: Allow resolution, frame rate, or aspect overrides whenever explicitly requested by the creator.

---

## Default Editing Quality Rules

1. **Visual Mix Discipline**:
   - **`>= 60%` duration**: Genuine Three.js 3D motion graphics or animated technical diagrams (at least 4 unique Three.js sequences + 3 animated technical diagrams on multi-scene videos).
   - **`~30%` duration**: Animated UI demonstrations, live canvas widgets, and kinetic typography.
   - **`<= 10%` duration**: Plain text-only beats (target `0%` on hero explainers by placing typography over active 3D stages).
2. **No Fake 3D**: Never count simple CSS text scaling, rotating flat rectangles, or box-shadows as 3D animation. Always deploy real WebGL geometry, perspective/orthographic cameras, 3-point lighting, Fresnel/GLSL shaders, and depth parallax.
3. **Narration-Driven Visual Variety**: Every animation must visually depict the exact concept being spoken at that word onset. Never show static flowcharts or repeat identical templates across consecutive scenes. Keep creator's exact script words on screen; fix grammar only with consent.
4. **Responsive Cross-Aspect Framing**: Never crop a `16:9` scene to produce `9:16` (or vice versa). Pass aspect dimensions (`isPortrait` + `width, height`) to `createCinematicCameraReveal()` and component factories so geometry scales cleanly inside safe title/caption/rail zones (`y: 480..1070px` hero band in `9:16`).
5. **Motion & Typography Craft**: Follow `Space Grotesk` / `Inter` / `JetBrains Mono` hierarchy, `cubic-bezier(0.16, 1, 0.3, 1)` deceleration, clean hard/J/L cuts, and zero banned transitions (no spin wipes, glitches, lens flares, or meme GIFs).

---

## Automatic 10-Step Video Editing Workflow

Execute these steps whenever the creator requests video editing:

1. **Analyze Audio & Script**: Read `brand/about_me/`, script/brief, and raw audio duration; verify project assets & SFX exist in `assets/sfx/`.
2. **Generate Accurate Word Timestamps**: Run `.venv/bin/python tools/transcribe.py <voice> ../script.txt` (multilingual Hindi/Hinglish/English via `--lang auto|en|hi|hinglish`, auto-selecting `small` vs `base` `int8` by M2 RAM and normalizing tech compounds like `Three.js` / `HyperFrames` / `4K60`; catches Whisper skipped gaps > 4s!) and `.venv/bin/python tools/tighten.py` inside `projects/<slug>/audio/` to produce `voice_tight.wav` and `words_tight.json`.
3. **Identify Visual Opportunities**: Segment sentences by exact word timestamps into beats (~2.5s–6.5s) targeting `>= 60%` genuine 3D / animated diagrams. Map literal visuals to every phrase.
4. **Select Reusable Components**: Pick tailored modules from [`components/`](./components/index.mjs) (cataloged in [`references/02-component-catalog.md`](./references/02-component-catalog.md)). Sync runtime, components, fonts, shared `assets/sfx/` + `assets/music/`, and tokens into project:
   ```bash
   node .agents/skills/premium-3d-motion-editor/scripts/sync_skill_project.mjs projects/<slug>/project
   ```
5. **Grill Me for Creative Decisions (`/grilling`)**: Before heavy 3D buildout, use the `grilling` interview format (design-tree frontier rounds with recommended answer first so `"yes"` accepts) to lock open creative choices (camera style, aspect ratio, diagram complexity, music/captions rules, custom brand overrides). Do not silently assume undecided creative direction.
6. **Generate Visual Storyboard**: Generate sub-compositions (`compositions/*.html`), generate captions via [`scripts/generate_captions_comp.mjs`](./scripts/generate_captions_comp.mjs), snap hero frames per beat with `hyperframes snapshot`, assemble `STORYBOARD.md` + annotated grid JPG, and share for review.
7. **Generate Low-Resolution Approval Preview**: Check on short slice first if heavy, then render **`540p @ 30 FPS`** (`render . -q draft --fps 30` → 2× Lanczos downscale + normalized audio) and/or open `hyperframes preview --background` so the creator can inspect timing & flow rapidly.
8. **Run Technical & Visual Quality Checks**:
   - `hyperframes check --json` → **0 errors, 0 warnings** (`lint`, `runtime`, `layout`, `contrast`, `craft` including `line_unread`, `audio`).
   - Extract frames `±0.06s` around scene seams/cuts to verify zero flickering, white flashes, overlap, or truncation.
   - Run `.venv/bin/python tools/edit_kit/final_check.py projects/<slug> <preview.mp4>` to verify zero SFX drown out spoken words.
9. **Wait for Creator Approval**: Present preview link/file + audit metrics and pause until the creator approves before running the expensive 4K 60 FPS master render (unless user explicitly requested end-to-end delivery without pauses).
10. **Render Final Native 4K 60 FPS Master & Verify**:
    - Run preflight disk & RAM guard first (automatically defaults to `-w 2` on 16 GB Apple M2 Macs and warns when storage/RAM is tight; run a 2-second `--start/--end` 4K test slice first for new complex scenes):
      ```bash
      .venv/bin/python .agents/skills/premium-3d-motion-editor/scripts/render_preflight.py projects/<slug>/project --resolution portrait-4k --fps 60 --out projects/<slug>/renders/raw_4k60.mp4 --master exports/9x16/<slug>-4K60.mp4 --run
      ```
    - Or run `hyperframes render` natively at **`2160 × 3840 @ 60 FPS`** (`--resolution=portrait-4k --fps 60 -q delivery -w 2`) / **`3840 × 2160 @ 60 FPS`** (`--resolution=landscape-4k --fps 60 -q delivery -w 2`), then run [`scripts/master_audio_export.py`](./scripts/master_audio_export.py) (two-pass `-14.0 LUFS` / max `-1.0 dBTP` + AAC 48 kHz 320 kbps + video stream copy).
    - Copy verified final file to `exports/9x16/` or `exports/16x9/`, delete temporary raw intermediate render (with creator permission if cleaning older caches), inspect `ffprobe` streams + extracted 4K frames directly with `read_file`.

---

## Reference Library & Knowledge Governance

- **Capabilities, Shaders & Deterministic Contract**: [`references/01-capabilities-and-presets.md`](./references/01-capabilities-and-presets.md)
- **Full 20-Component API Catalog**: [`references/02-component-catalog.md`](./references/02-component-catalog.md)
- **Continuous Improvement Knowledge Base & Error Fixes**: [`references/03-knowledge-base.md`](./references/03-knowledge-base.md)
- **Customizing & Extending the Library**: [`references/04-extending-and-customizing.md`](./references/04-extending-and-customizing.md)
- **Starter Compositions**: [`examples/scene-9x16-starter.html`](./examples/scene-9x16-starter.html), [`examples/scene-16x9-starter.html`](./examples/scene-16x9-starter.html)

**Continuous Improvement Protocol**: After each project or creator revision, log approved rules with date to `brand/design.md` and [`references/03-knowledge-base.md`](./references/03-knowledge-base.md). **Never record unapproved or rejected experiments as permanent defaults.**
