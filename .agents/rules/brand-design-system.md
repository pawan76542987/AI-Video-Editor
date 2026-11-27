---
trigger: always_on
description: "Enforces the [Brand Name] (AI-Video-Editor) video brand design system, color palette, typography, motion, captions, audio loudness, and editing pace across all future videos."
---

# Video Brand Design System Rules

Whenever creating, planning, scripting, styling, or editing any video asset, motion graphic, template, or render in this workspace, follow [brand/brand-guidelines.md](../../brand/brand-guidelines.md) and import tokens from [brand/color-palette.json](../../brand/color-palette.json) and [brand/design-tokens.css](../../brand/design-tokens.css).

## Non-Negotiable Visual & Production Invariants

1. **Identity & Audience**: Tech & AI educational tutorials and deep-dive explainers for software developers, AI engineers, and technical builders. Use `[Brand Name]` (or the workspace brand token) cleanly where channel branding appears.
2. **Format & Resolution**: Master in `16:9` **4K (`3840x2160`) @ `60fps`** (with `1920x1080` secondary export profile and `9:16` center safe-zone awareness `x: 1312..2527`).
3. **Staging & Framing**:
   - Use **Hybrid Talking-Head + Screen/Motion** over a `#09090B` dark padded screen backdrop (`20px` window radius, `1px #27272A` border @ 4K).
   - Place the Talking-Head PiP card at **Bottom-Right** (`16px` radius, `1px #27272A` border, subtle `#6366F1` glow). Hide or smoothly animate it out if bottom-right UI/terminal text is active.
4. **Color Palette (`Electric Indigo + Cyan Signal` / Dark Precision Tech)**:
   - Canvas `#09090B` · Frame `#111114` · Elevated Surface `#18181B` · Hairline Border `#27272A`
   - Primary Accent `#6366F1` (`#818CF8` light) · AI/Signal Highlight `#22D3EE`
   - Text: Primary `#F4F4F5` · Secondary `#A1A1AA` · Muted `#71717A`
   - Semantic: Success `#10B981` · Warning `#F59E0B` · Error `#F43F5E` · Info `#38BDF8`
   - Do not invent off-palette accent colors or switch to bright light-mode backgrounds.
5. **Typography (`Open-Source Precision Trio`)**:
   - Display Headings: `Space Grotesk` (`600`/`700`)
   - UI, Body & Captions: `Inter` (`400`/`500`/`600`)
   - Code, Metrics & Labels: `JetBrains Mono` (`400`/`500`/`600`, minimum `28px` at 4K)
6. **Animated Captions**:
   - Contextual highlighted captions only (active during hooks, talking-head intros, and key takeaways; auto-suppressed or shifted when full-screen code fills the lower frame).
   - Translucent `#18181B` (`0.85` opacity) pill with `1px #27272A` border and `#22D3EE` active-word highlight.
7. **Motion Graphics & Transitions**:
   - Standardized easing: `cubic-bezier(0.16, 1, 0.3, 1)`.
   - Kit includes lower thirds (bottom-left), chapter title cards, code/UI spotlight callouts, animated architecture/node diagrams, and modular outro end-screen.
   - Use eased UI zoom-and-pan (`250–400ms`, max `220%`), subtle `105–112%` A-cam punch-ins, hard/J/L-cuts, and dark slide transitions only on major chapter breaks. Avoid spin/glitch/bouncy transitions.
8. **B-Roll & GIFs**:
   - Purposeful technical B-roll only (UI/terminal captures, dark abstract 3D/hardware shots, animated UI micro-demos). Zero meme or reaction GIFs.
9. **Audio Mix & Loudness**:
   - Master export: **`-14.0 LUFS`** integrated, **`-1.0 dBTP`** true peak. Dialogue: `-16 to -14 LUFS`.
   - Music: dark ambient electronic underscore ducked to `-26 to -30 LUFS` under voice and faded out during dense code walkthroughs.
   - Micro-UI SFX: clicks and soft `200ms` swooshes at `-18 to -22 LUFS`.
10. **Editing Pace**:
    - Brisk technical clarity: tight dead-air/breath trimming, visual change every `5–10s`, with `1.5–3.0s` reading pauses on complex code or diagrams.
11. **Project Workflow**:
    - Start every new video by copying `projects/_template/` into `projects/<slug>/`, store scripts in `scripts/`, shared assets in `assets/`, and final renders in `exports/16x9/` or `exports/9x16/`.
