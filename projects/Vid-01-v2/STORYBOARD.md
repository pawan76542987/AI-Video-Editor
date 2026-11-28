# Vid-01-v2 — 3D Motion Graphics Storyboard

- **Format**: `1080 × 1920` Vertical (`9:16`), `30 FPS`, Duration `29.500s`
- **Brand Design System**: Dark Precision Tech (`#09090B` canvas, `#18181B` surface, `#27272A` borders, `#6366F1` Electric Indigo, `#22D3EE` Cyan Signal, `Space Grotesk` / `Inter` / `JetBrains Mono`)
- **Audio Master**: Hinglish voiceover (`voice_tight.wav`, `28.605s`), dark ambient underscore (`ambient_bed.wav`), and `18` timed micro-UI SFX (`whoosh`, `pop`, `click`, `ding`)
- **Combined Storyboard Sheet**: [storyboard.jpg](file:///Users/pawanuniyara/Desktop/AI-Video-Editor/projects/Vid-01-v2/storyboard/storyboard.jpg)

---

## Visual Mix & Requirement Audit

| Category | Scenes | Duration Share | Target |
|---|---|---|---|
| **3D Motion Graphics & Animated Technical Diagrams** | All 7 compositions combine Three.js 3D scenes (`hook-3d`, `ditch-old-3d`, `arch-3d`, `voice-pipeline-3d`, `features-3d`, `style-flow-3d`, `finale-3d`) and animated diagrams (`ditch_old`, `arch_3d`, `voice_pipeline`, `style_flow`) | **~70%+ visual screen focus** (continuous WebGL 3D across `29.500s`, with 3D stages commanding primary focus) | `≥ 60%` |
| **Animated UI Demos & Kinetic Typography** | Live animated UI textures (`features_3d`, `ditch_old`, `style_flow`), 28 synced word-highlighted captions, kinetic section titles | **~30% visual overlay & UI layer** | `~30%` |
| **Plain Text-Only Scenes** | None (all headers sit on active 3D stages + animated backdrops) | **0%** | `≤ 10%` |

- **Unique Three.js 3D Sequences (`7`)**: `hook-3d.mjs`, `ditch-old-3d.mjs`, `arch-3d.mjs`, `voice-pipeline-3d.mjs` (3D grid/arcs/EQ behind SVG pipeline), `features-3d.mjs` (orthographic isometric 3D cards + live GLSL wireframe mesh), `style-flow-3d.mjs`, `finale-3d.mjs`.
- **Animated Technical Diagrams (`4`)**: Workflow transformation (`ditch_old`), 4-tier exploded stack (`arch_3d`), 6-stage Voice-to-MP4 pipeline (`voice_pipeline`), Audio-to-Style routing conduits (`style_flow`).

---

## Scene-by-Scene Breakdown

### Scene 1 — Opening Hook (`0.000s – 3.550s` · `hook.html` + `hook-3d.mjs`)
- **Spoken VO**: *"Kya aap jaante ho? Kya AI aapki poori video edit kar sakta hai?"*
- **On-Screen Typography**: `"01 // AI VIDEO ENGINE"` → `"KYA AAP JAANTE HO?"` (`0.00–1.44s`) → `"AI POORI VIDEO EDIT KAR SAKTA?"` (`1.54–3.37s`)
- **3D & Motion**: Glowing 3D `AI-NPU` processor core with I/O pins, Fresnel glass die, rotating tensor wireframe, 3 intersecting energy rings, 5 floating shader-framed video previews connected by animated data conduits, seeded particle field, and progressive push-in camera.
- **SFX**: `whoosh.wav` (`0.02s`), `pop.wav` (`1.54s`).
- **Preview Frame**: [frame-00-at-2.05s.png](file:///Users/pawanuniyara/Desktop/AI-Video-Editor/projects/Vid-01-v2/storyboard/scenes/frame-00-at-2.05s.png)

### Scene 2 — Traditional Editing Comparison (`3.550s – 7.680s` · `ditch_old.html` + `ditch-old-3d.mjs`)
- **Spoken VO**: *"Bina Premiere Pro aur bina expensive video editing software ke,"*
- **On-Screen Typography**: `"MANUAL NLE COMPLEXITY"` (`3.55–5.30s`) → `"SIMPLIFIED AI / $0 • AUTO ENGINE"` (`5.45–7.50s`)
- **3D & Motion**:
  - **Part A (`3.55–5.45s`)**: 3D 6-track NLE workstation with angled floating UI panels (`Lumetri & LUTs`, `Bezier Curves`, `Audio Tracks`) and scrubbing playhead. ([frame-01-at-4.35s.png](file:///Users/pawanuniyara/Desktop/AI-Video-Editor/projects/Vid-01-v2/storyboard/scenes/frame-01-at-4.35s.png))
  - **Part B (`5.45–7.68s`)**: Sweeping cyan laser scan flips and simplifies the workstation into a single unified `$0 LOCAL AI` 1-Pass Render panel surrounded by an orbital shader halo ring. ([frame-02-at-6.65s.png](file:///Users/pawanuniyara/Desktop/AI-Video-Editor/projects/Vid-01-v2/storyboard/scenes/frame-02-at-6.65s.png))
- **SFX**: `whoosh.wav` (`3.56s`), `click.wav` (`5.45s`).

### Scene 3 — Antigravity × HyperFrames Exploded Architecture (`7.680s – 10.750s` · `arch_3d.html` + `arch-3d.mjs`)
- **Spoken VO**: *"Google Antigravity aur HyperFrames ki madad se aap"*
- **On-Screen Typography**: `"03 // EXPLODED STACK"` / `"Antigravity × HyperFrames"` + animated SVG leader callouts (`04 UI + MP4`, `03 AGENT`, `02 RENDER`, `01 GPU BASE`)
- **3D & Motion**: Isometric Perspective 4-tier exploded hardware-to-software architecture (`INFRA BASE` server racks → `HYPERFRAMES` container/microservices → `ANTIGRAVITY` neural hub → `UI + OUTPUT` holographic core), plus floating glass UI windows, blueprint overlays, wireframe constellation, 5 glowing vertical laser beams, and rising data packets.
- **SFX**: `whoosh.wav` (`7.70s`), `pop.wav` (`9.10s`).
- **Preview Frame**: [frame-03-at-9.55s.png](file:///Users/pawanuniyara/Desktop/AI-Video-Editor/projects/Vid-01-v2/storyboard/scenes/frame-03-at-9.55s.png)

### Scene 4 — Voice-to-Video Technical Pipeline (`10.750s – 14.420s` · `voice_pipeline.html` + `voice-pipeline-3d.mjs`)
- **Spoken VO**: *"apni voice recording ko ek professional video mein convert kar sakte ho."*
- **On-Screen Typography**: `"04 // VOICE TO VIDEO"` / `"Animated 6-Stage Pipeline"`
- **3D & Motion**: True 6-stage animated serpentine technical pipeline (`01 VOICE Recording` → `02 AI Transcription` → `03 WORD Timestamps` → `04 EDIT Timeline` → `05 VIDEO Rendering` → `06 FINAL MP4`) driven by `MotionPathPlugin` packets, Lottie micro-icons (microphone pulse + checkmark), active progress bars, and backed by a Three.js shader grid with sweeping 3D particle conduits and twin live EQ pillars.
- **SFX**: `pop.wav` (`10.80s`), `click.wav` (`12.10s`), `ding.wav` (`13.30s`).
- **Preview Frame**: [frame-04-at-13.75s.png](file:///Users/pawanuniyara/Desktop/AI-Video-Editor/projects/Vid-01-v2/storyboard/scenes/frame-04-at-13.75s.png)

### Scene 5 — Isometric Editing Features Suite (`14.420s – 21.200s` · `features_3d.html` + `features-3d.mjs`)
- **Spoken VO**: *"Automatic captions, smooth transitions, motion graphics aur sound effects, sab kuch AI ki madad se."*
- **On-Screen Typography**: `"05 // ISOMETRIC 3D SUITE"` / `"All-In-One AI Toolkit"` / `"CAPTIONS • TRANSITIONS • 3D • SFX"`
- **3D & Motion**: True `OrthographicCamera` `35.26°` isometric environment displaying 4 floating 3D bevelled UI cards with protruding 3D pill tabs, diagonal isometric streaks, HUD rings, and **live frame-by-frame animated `CanvasTexture` & sub-3D renders**:
  1. **Card 1 (`CC // SYNC`)**: Animated word-by-word cyan highlight sweep across live caption blocks.
  2. **Card 2 (`TR // EASE`)**: Live cubic-bezier easing curve + animated split wipe preview.
  3. **Card 3 (`3D // MESH`)**: Real secondary Three.js WebGL render of a rotating glowing icosahedron & torus inside the card.
  4. **Card 4 (`FX // AUDIO`)**: 14 live dancing EQ bars + reactive SFX tags (`WHOOSH`, `POP`, `CLICK`, `-14 LUFS`).
- **SFX**: `pop.wav` (`14.52s`, `16.05s`, `17.30s`, `18.60s`), `click.wav` (`19.72s`).
- **Preview Frame**: [frame-05-at-18.85s.png](file:///Users/pawanuniyara/Desktop/AI-Video-Editor/projects/Vid-01-v2/storyboard/scenes/frame-05-at-18.85s.png)

### Scene 5B — Drop Audio & Style Selector (`21.200s – 26.050s` · `style_flow.html` + `style-flow-3d.mjs`)
- **Spoken VO**: *"Aapko bas apni audio deni hai aur batana hai ki video kis style mein chahiye."*
- **On-Screen Typography**: `"05B // 2-STEP PROMPT"` / `"Drop Audio. Pick Style."` / `"VOICE.MP3 → DARK TECH 3D"`
- **3D & Motion**: 3D `voice.mp3` audio deck featuring 16 live beveled 3D waveform bars feeding curved shader data conduits downward into a rotating 3-card 3D style selector (`Minimal Reel`, `Dark Tech 3D`, `Explainer`) that locks smoothly onto the center `Dark Tech 3D` preset.
- **SFX**: `click.wav` (`21.35s`), `pop.wav` (`23.10s`).
- **Preview Frame**: [frame-06-at-24.45s.png](file:///Users/pawanuniyara/Desktop/AI-Video-Editor/projects/Vid-01-v2/storyboard/scenes/frame-06-at-24.45s.png)

### Scene 6 — Final Reveal & Assembly (`26.050s – 29.500s` · `finale_3d.html` + `finale-3d.mjs`)
- **Spoken VO**: *"Yahi hai AI powered video editing."*
- **On-Screen Typography**: `"YAHI HAI"` / `"AI POWERED VIDEO EDITING"` / `"ANTIGRAVITY × HYPERFRAMES"`
- **3D & Motion**: 4 physical 3D module chips (`AI CORE`, `3D MESH`, `SYNC CC`, `-14 LUFS`) and a rotating wireframe processor arc along curved paths to dock onto a sleek 9:16 glass video frame displaying a live multi-track final output preview, circled by a glowing elliptical halo as the camera pushes into hero 3/4 framing.
- **SFX**: `whoosh.wav` (`26.06s`), `ding.wav` (`27.25s`).
- **Preview Frame**: [frame-07-at-28.4s.png](file:///Users/pawanuniyara/Desktop/AI-Video-Editor/projects/Vid-01-v2/storyboard/scenes/frame-07-at-28.4s.png)
