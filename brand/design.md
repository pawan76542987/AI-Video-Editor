# Video Edit Design System (Synced with Brand Guidelines)

> **Source of Truth**: Synced from [brand-guidelines.md](./brand-guidelines.md) and [color-palette.json](./color-palette.json). Do NOT overwrite or alter those original brand files or `.agents/rules/brand-design-system.md`.  
> **Machine-Readable Kit Tokens**: [`design.json`](./design.json) (read by `tools/edit_kit/theme.py`, `tools/captions.py`, and `tools/gif2mp4.py`).

## Visual & Audio Tokens
- **Aesthetic**: Dark Precision Tech (`Electric Indigo + Cyan Signal`) — Tech & AI educational tutorials and deep-dive explainers.
- **Background**: `#09090B` (Obsidian canvas) · `#111114` (frame) · `#18181B` (elevated surfaces & cards) · `#27272A` (1px hairline borders).
- **Text**: `#F4F4F5` primary · `#A1A1AA` secondary · `#71717A` muted.
- **Accents**: `#6366F1` primary (`Electric Indigo`) · `#22D3EE` secondary/signal (`Cyan Signal` for active caption words, data pulses, spotlight callouts).
- **Semantic**: `#10B981` success · `#F59E0B` warning · `#F43F5E` error · `#38BDF8` info.
- **Fonts**: `Space Grotesk` (titles, 600/700) · `Inter` (UI/body/captions, 400/500/600) · `JetBrains Mono` (code/metrics/labels, 400/500/600).
- **Captions**: Contextual highlighted captions (`Inter SemiBold`, `52px` @ 4K / `26px` @ 1080p, `bottom`, max 2 lines, 4–7 words per chunk, active spoken word in `#22D3EE`; suppressed when code fills the bottom frame).
- **Sound & Loudness**: Master `-14.0 LUFS` / `-1.0 dBTP`; dark ambient electronic music ducked `-26` to `-30 LUFS` under voice (faded out during dense code walkthroughs); micro-UI SFX (`click`, `whoosh`, `pop`, `ding` in `assets/sfx/`) at `-18` to `-22 LUFS`, never overlapping dialogue (`>= 0.35s` gap).
- **Pace**: `max_hold` `4.5s` for standard beats (visual change every `2–3s` for fast beats, `5–10s` max, with `1.5–3.0s` reading pauses on complex code/diagrams).

## Never List
- Never invent off-palette colors or switch to bright light-mode backgrounds.
- Never use flashy preset transitions (spins, glitches, star wipes, lens flares, bouncy elastic motion).
- Never use meme or reaction GIFs (`brand-guidelines.md` allows purposeful technical B-roll, UI/terminal captures, and custom technical micro-demos only).
- Never put text/captions on full-screen B-roll or cover bottom-frame code / bottom-right PiP.
- Never show taskbars, OBS/Snipping Tool pop-ups, account choosers, emails, or bookmarks bars.

## Feedback-Based Editing Rules (Dated Log)
*(Add new creator notes here with `YYYY-MM-DD` date; update `brand/design.json` if a numeric/color token changes.)*
- `2026-11-27`: Initialized `brand/design.json` and `brand/design.md` from existing `brand/color-palette.json` and `brand/brand-guidelines.md`.
- `2026-11-28`: Approved `Vid-01-v2` 3D sophistication standard (`>= 60%` genuine Three.js / animated diagrams, `~30%` animated UI & word-highlighted Cyan captions, `<= 10%` text-only; audio mastered to `-14.0 LUFS` / `<= -1.0 dBTP`).
- `2026-11-28`: Locked default future export profile to native **4K UHD @ 60 FPS** (`2160 × 3840` vertical, `3840 × 2160` horizontal), `540p @ 30 FPS` for approval previews, and `1080p @ 30/60 FPS` for social exports — rendered directly from HyperFrames sources with zero upscaling or duplicated frames (user overrides always allowed).
