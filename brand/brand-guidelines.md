# [Brand Name] — Video Brand Design System & Guidelines

> **Workspace Identity**: `[Brand Name]` (working token: `AI-Video-Editor`)  
> **Primary Content**: Tech & AI educational tutorials and deep-dive explainers  
> **Target Audience**: Software developers, AI engineers, and technical builders  
> **Aesthetic Direction**: **Dark Precision Tech** (`Electric Indigo + Cyan Signal`)

All future videos, motion graphics, thumbnails, scripts, and AI-assisted edits in this repository MUST adhere to these specifications. Machine-readable tokens live in [`color-palette.json`](./color-palette.json) and [`design-tokens.css`](./design-tokens.css), with a visual swatch sheet in [`palette-swatch.html`](./palette-swatch.html).

---

## 1. Format, Resolution & Frame Architecture

| Spec | Master Standard | Secondary / Optional |
| :--- | :--- | :--- |
| **Aspect Ratio** | `16:9` (Widescreen Landscape) | `9:16` center safe-zone guides for optional clips |
| **Resolution** | **4K UHD** (`3840 × 2160`) | **Full HD** (`1920 × 1080`) export option |
| **Frame Rate** | `60 fps` (crisp UI & code scrolling) | — |
| **Color Space** | Rec. 709 (sRGB aligned for web playback) | — |

### Safe Margins (at `3840 × 2160` 4K Master)
- **Outer Margin (Title & HUD Safe)**: `160px` horizontal (`4.17%`), `120px` vertical (`5.56%`).
- **9:16 Center Safe Zone (for optional vertical cutdowns)**: Center `1215 × 2160` vertical slice (`x: 1312..2527`). Keep critical hook titles and presenter eye-line centered inside this slice whenever filming or framing content intended for clip extraction.

### Staging & Framing (`Hybrid Talking-Head + Screen/Motion`)
- **Full-Screen Talking Head (A-Cam)**: Clean dark studio backdrop or softly lit dev workspace; eye-line positioned on the upper-third horizontal line.
- **Dark Padded Screen Frame (Code / UI / Diagrams)**:
  - Outer canvas fill: **Obsidian `#09090B`**.
  - Screen window inset: `64px`–`96px` outer padding (at 4K), `20px` window corner radius, `1px` border `#27272A`, subtle elevation shadow `0 24px 64px rgba(0, 0, 0, 0.65)`.
  - Subtle ambient radial backdrop glow behind the window (`rgba(99, 102, 241, 0.10)` / `rgba(34, 211, 238, 0.06)`), never competing with foreground text.
- **PiP Talking-Head Camera Card**:
  - **Position**: Bottom-Right (`80px` from right edge, `80px` from bottom edge at 4K).
  - **Shape & Size**: `16:9` or `4:3` rounded rectangle card (`~540 × 340px` at 4K; `~270 × 170px` at 1080p), `16px` corner radius (`8px` at 1080p).
  - **Border & Glow**: `1px` solid `#27272A` inner hairline + `1px` outer accent ring `rgba(99, 102, 241, 0.45)` with subtle ambient shadow `0 12px 32px rgba(99, 102, 241, 0.18)`.
  - **Auto-Avoidance Rule**: When interactive UI or critical terminal output occupies the bottom-right corner, smoothly animate PiP out (`200ms` fade+scale) or cut to full screen rather than obscuring content.

---

## 2. Color Palette (`Electric Indigo + Cyan Signal`)

### Core Palette Table

| Token | Hex | RGB | Role & Usage |
| :--- | :--- | :--- | :--- |
| `bg.canvas` | `#09090B` | `9, 9, 11` | Primary master canvas, padded screen backdrop, chapter card background |
| `bg.frame` | `#111114` | `17, 17, 20` | Terminal/IDE container background, subtle dark slide panels |
| `bg.surface` | `#18181B` | `24, 24, 27` | Elevated UI cards, diagram nodes, lower-third plates, caption pills |
| `bg.surfaceHover` | `#222227` | `34, 34, 39` | Active diagram nodes, highlighted rows, focused UI surfaces |
| `border.hairline` | `#27272A` | `39, 39, 42` | 1px card/PiP/window borders, diagram dividers, table rules |
| `border.subtle` | `rgba(255,255,255,0.08)` | — | Glass overlay inner stroke |
| `accent.primary` | `#6366F1` | `99, 102, 241` | Primary brand accent (Electric Indigo): active badges, PiP glow, key borders, CTAs |
| `accent.primaryLight` | `#818CF8` | `129, 140, 248` | Gradient highlights, secondary indigo emphasis, icon strokes |
| `accent.signal` | `#22D3EE` | `34, 211, 238` | AI / technical signal highlight (Cyan Signal): active caption word, data-flow pulses, spotlight rings |
| `accent.signalSoft` | `rgba(34,211,238,0.14)` | — | Highlight pill background for code lines or callout badges |
| `text.primary` | `#F4F4F5` | `244, 244, 245` | Headings, primary UI labels, spoken captions (19:1 contrast vs `#09090B`) |
| `text.secondary` | `#A1A1AA` | `161, 161, 170` | Subtitles, lower-third role descriptions, diagram annotations |
| `text.muted` | `#71717A` | `113, 113, 122` | Timestamps, watermarks, keyboard hint labels, secondary metadata |

### Semantic & Code/Diagram Callout Colors

| Token | Hex | Meaning / Usage |
| :--- | :--- | :--- |
| `semantic.success` | `#10B981` | Passing tests, verified steps, green-state diffs, live status dots |
| `semantic.warning` | `#F59E0B` | Caveats, latency/quota alerts, trade-off callouts |
| `semantic.error` | `#F43F5E` | Bugs, failing builds, red-state diffs, anti-pattern markers |
| `semantic.info` | `#38BDF8` | Neutral documentation pointers, API/HTTP callouts |

### Color Ratio & Contrast Discipline
- **65–75% Dark Neutrals** (`#09090B`, `#111114`, `#18181B`) to prevent eye fatigue during long coding sessions.
- **20–25% Crisp Text & Borders** (`#F4F4F5`, `#A1A1AA`, `#27272A`).
- **5–10% Indigo + Cyan Signal Accents** (`#6366F1`, `#22D3EE`) reserved strictly for focal points, active flows, and active caption words.
- **WCAG AA Minimum**: All overlay body/caption text must maintain at least `4.5:1` contrast (`#F4F4F5` over `#18181B` is ~`15.8:1`; `#22D3EE` over `#18181B` is ~`9.7:1`).

---

## 3. Typography System (`Open-Source Precision Trio`)

All three font families are 100% open-source (SIL OFL) and available via Google Fonts.

| Role | Font Family | Weights | Tracking / Leading | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Display / Titles** | `Space Grotesk` | `600` SemiBold, `700` Bold | `-0.02em` / `1.08` | Hook titles, chapter divider headings, end-screen headlines |
| **UI / Body / Captions** | `Inter` | `400` Regular, `500` Medium, `600` SemiBold | `-0.01em` / `1.35` | Captions, lower-third titles/subtitles, explanatory callouts, UI labels |
| **Code / Metrics / Labels** | `JetBrains Mono` | `400` Regular, `500` Medium, `600` SemiBold | `0em` / `1.45` | Code snippets, terminal blocks, keycap shortcuts, step numbers (`01`), timestamps, latency/perf stats |

### Reference Type Scale (4K `3840 × 2160` | divide by `2` for `1080p`)
- **Hero / Chapter Title**: `128px` `Space Grotesk` Bold (`64px` @ 1080p)
- **Section Heading / Callout Title**: `72px` `Space Grotesk` SemiBold (`36px` @ 1080p)
- **Lower Third Primary**: `48px` `Inter` SemiBold (`24px` @ 1080p)
- **Lower Third Subtitle**: `32px` `JetBrains Mono` Medium (`16px` @ 1080p)
- **Animated Caption Text**: `52px` `Inter` SemiBold (`26px` @ 1080p)
- **Code / Terminal Block**: `32px`–`40px` `JetBrains Mono` Regular (`16px`–`20px` @ 1080p) — never smaller than `28px` at 4K so mobile viewers can still read code.
- **Micro Badge / Eyebrow Tag**: `28px` `JetBrains Mono` Medium Uppercase (`+0.06em` tracking) (`14px` @ 1080p)

---

## 4. Animated Captions (`Contextual Highlighted Captions`)

- **When Shown**: Active during opening hooks (`0:00–0:30`), full-screen talking-head explanations, and key summary takeaways.
- **Auto-Suppression / Shift Rule**: Automatically fade out (`150ms`) or shift clear whenever full-screen code, terminal output, or UI controls occupy the bottom `22%` of the frame. Never cover code lines or PiP camera cards.
- **Visual Spec**:
  - **Container**: Centered horizontally (`bottom: 120px` at 4K; `60px` at 1080p), `max-width: 62%`, translucent dark pill `rgba(24, 24, 27, 0.85)` with `backdrop-filter: blur(12px)`, `1px solid #27272A`, `14px` border radius, `18px 28px` padding (4K).
  - **Typography**: `Inter` SemiBold (`52px` @ 4K), max `2` lines, `4–7` words per phrase chunk.
  - **Highlight Behavior**: Inactive/upcoming words in `#F4F4F5` (or `#A1A1AA` for spoken trail); **active spoken word** highlighted in **Cyan Signal `#22D3EE`** (or `#818CF8` for brand emphasis). No bouncy overshoot scaling (`scale <= 1.04` max or color-only crisp highlight).

---

## 5. Motion Graphics Kit (`Full Tech Tutorial Motion System`)

Standardized easing curve: **`cubic-bezier(0.16, 1, 0.3, 1)`** (snappy deceleration, zero cartoonish bounce). Exit curves: `cubic-bezier(0.4, 0, 1, 1)` (`150–200ms`).

1. **Lower Thirds**:
   - Positioned bottom-left (`160px` from left, `140px` from bottom @ 4K) to stay balanced opposite the bottom-right PiP.
   - Surface `#18181B` @ `92%` opacity, `1px #27272A` border, `3px` left accent bar in `#6366F1` → `#22D3EE` gradient, `12px` radius.
   - Holds `3.5s`–`4.5s` on screen (`280ms` slide+fade in, `200ms` fade out).
2. **Chapter Title Cards**:
   - Full-screen `#09090B` canvas with subtle indigo/cyan radial ambient glow + faint `48px` `#27272A` grid at `25%` opacity.
   - Top eyebrow index badge (`01 // ARCHITECTURE` in `JetBrains Mono`, `#22D3EE`), main `Space Grotesk` headline (`#F4F4F5`), optional 1-line subtitle (`#A1A1AA`).
   - Duration: `1.4s`–`2.2s` crisp reveal.
3. **Animated Code & UI Spotlight Callouts**:
   - Dim surrounding screen by `45%` (`rgba(9, 9, 11, 0.55)`) while illuminating the target code block or UI panel.
   - Highlight rectangle: `2px` border `#22D3EE` (or `#6366F1` for neutral focus, `#10B981` / `#F43F5E` for pass/fail), `10px` corner radius, optional floating `JetBrains Mono` annotation pill anchored via `1.5px` leader line.
   - Inline keyboard-shortcut badges (`⌘K`, `Ctrl+C`): `#18181B` cap, `1px #27272A` border, `2px` bottom bevel `#09090B`, `#F4F4F5` monospace glyph.
4. **System Architecture & Node Diagrams**:
   - Modular dark cards (`#18181B`, `1px #27272A` border, `14px` radius) with `Space Grotesk` node title, `JetBrains Mono` sub-label, and optional icon badge.
   - Animated `2px` connector lines (`#27272A` base path + `#22D3EE` / `#6366F1` traveling signal pulse dot) using sequential reveal (`100–150ms` stagger per hop).
5. **Modular Outro End-Screen**:
   - `#09090B` obsidian background with subtle top-center `#6366F1` ambient glow.
   - Left side: `[Brand Name]` wordmark lockup + 1-line takeaway/CTA (`#F4F4F5` / `#A1A1AA`).
   - Right side: Two `16:9` YouTube end-screen card placeholders (`1px #27272A`, `#18181B` surface, `16px` radius) + circular subscribe slot (`#6366F1` accent ring).
   - Duration: `10s`–`15s` clean bed for YouTube end elements.

---

## 6. Transitions & Camera Movements (`Precision Digital Motion`)

- **UI / Code Zoom-and-Pan**: Smooth eased `cubic-bezier(0.16, 1, 0.3, 1)` motion over `250ms`–`400ms`. Zoom target range `125%`–`220%` (never exceed `250%` on 4K captures so text remains razor-sharp).
- **A-Cam Punch-Ins**: Subtle `105%`–`112%` scale cut on key thesis statements or emphatic pauses — always cleanly centered on the eyes, never jarring `130%+` jumps.
- **Cut Language**:
  - Within sections: **Clean hard cuts** and **J/L-cuts** (`250ms`–`600ms` audio pre-lap/overlap) for seamless flow.
  - Between major chapters: `150ms`–`250ms` **dark slide** or **cross-to-obsidian** transition into the Chapter Title Card.
  - **Forbidden**: Spin wipes, glitch transitions, lens flares, zoom-whip blurs, or bouncy elastic transitions.

---

## 7. B-Roll & GIFs (`Purposeful Technical B-Roll Only`)

- **Allowed**:
  - Crisp, high-DPI UI, terminal, IDE, browser, and API-response captures.
  - Dark-toned abstract 3D/node/shader loops and subtle macro hardware/desk shots graded to match `#09090B` / `#6366F1` / `#22D3EE`.
  - Custom animated UI micro-demos built with brand tokens.
- **Disallowed**:
  - Meme GIFs, reaction GIFs, bright stock-office clichés, or low-resolution compressed clips.

---

## 8. Background Music & Sound Effects

### Loudness & Mixing Specification (YouTube Web Standard)
- **Master Export Target**: **`-14.0 LUFS`** integrated loudness, **`-1.0 dBTP`** max true peak.
- **Spoken Dialogue**: **`-16` to `-14 LUFS`** (clean vocal EQ, gentle compression, crisp de-essing).
- **Background Music Bed**:
  - **Style**: Minimal dark ambient electronic, subtle modular synth pulses, or understated downtempo tech underscores (no lyrics, no aggressive snare drops).
  - **Level**: Ducked to **`-26` to `-30 LUFS`** beneath active dialogue (`-12` to `-16 dB` below voice).
  - **Code Walkthrough Rule**: Fade music out completely (`1.5s` gentle fade) during dense multi-minute code explanations or debugging sections so cognitive load stays minimal; bring back softly for chapter transitions, intros, and outros.
- **Sound Effects (Micro-UI SFX)**:
  - **Style**: Crisp tactile UI clicks, soft `180ms`–`220ms` air swooshes, subtle low-frequency thuds on card drops, and clean chime/pop accents on spotlight callouts.
  - **Level**: **`-18` to `-22 LUFS`** — felt as polish, never louder than speech or fatiguing on headphones.

---

## 9. Editing Pace (`Brisk Technical Clarity`)

- **Trimming**: Tight removal of dead air, filler words, and long pauses between sentences without cutting natural breath cadence to robotic extremes.
- **Visual State Cadence**: Introduce a meaningful visual change every **`5`–`10` seconds** (screen zoom, highlight callout, diagram step, A-cam cut-back, or PiP toggle).
- **Cognitive Breathing Room**: Hold **`1.5`–`3.0` seconds** of clean, unhurried readability whenever introducing complex code diffs, architecture graphs, or terminal errors so developers can actually parse what is on screen.

---

## 10. Pre-Export Brand QC Checklist

- [ ] Master exported at `3840 × 2160` (`16:9`, `60fps`) or `1920 × 1080` (`60fps`).
- [ ] All colors strictly sourced from `color-palette.json` (`#09090B`, `#18181B`, `#6366F1`, `#22D3EE`, `#F4F4F5`).
- [ ] Only `Space Grotesk`, `Inter`, and `JetBrains Mono` appear in titles, overlays, captions, and code blocks.
- [ ] PiP card sits in bottom-right (`16px` radius, `1px #27272A` border, `#6366F1` glow) and yields when bottom-right UI is active.
- [ ] Contextual captions highlight active words in `#22D3EE` and never obscure code or PiP.
- [ ] Zero meme/reaction GIFs or off-brand stock clichés.
- [ ] Audio measures `-14 LUFS` integrated / `-1.0 dBTP` true peak; music ducks to `-26` to `-30 LUFS` and mutes during dense code walkthroughs.
