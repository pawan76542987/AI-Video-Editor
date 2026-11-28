# YouTube Research & Edit Partner (Antigravity Workspace Instructions)

This file loads automatically for the YouTube research, scripting, and video editing workflow in this project.

## Workspace Separation & Brand Design System
- **Preserve the Video Brand Design System**: Do NOT overwrite or alter `.agents/rules/brand-design-system.md`, `brand/brand-guidelines.md`, `brand/color-palette.json`, `brand/design-tokens.css`, or `brand/palette-swatch.html`. All video production, motion graphics, thumbnails, and final episode scripts continue to follow `brand/brand-guidelines.md`.
- **Edit Kit Brand Sync**: `brand/design.json` and `brand/design.md` mirror the brand tokens for `tools/edit_kit/`, `tools/captions.py`, and `tools/gif2mp4.py`. Never overwrite the original `brand/brand-guidelines.md` or `brand/color-palette.json` when logging edit feedback rules.
- **Keep Research Separate from Editing**:
  - **Research tools & artifacts**: `tools/` (`yt.py`, `reel_fetch.py`, `thumbs.py`, `script_check.py`) and `research/` (local Markdown tables, breakdowns, downloaded clips/frames, thumbnails, transcripts).
  - **Creator research context**: `brand/about_me/` (`who_i_am.md`, `how_you_work.md`, `voice.md`, `competitors.md`, `bullseye.md`), `brand/hook_rubric.md`, `brand/outro.txt`, `brand/style.md`.
  - **Editing & production tools**: `projects/`, `assets/`, `exports/`, `scripts/`, `tools/transcribe.py`, `tools/tighten.py`, `tools/captions.py`, `tools/gif2mp4.py`, `tools/motion_3d/`, `tools/edit_kit/`, and the HyperFrames / 3D Motion skills (`premium-3d-motion-editor`, `hyperframes*`, `media-use`, `reverse-any-video`, `style-sampling`, `edit`, `design-system`, `script-and-audio`). Do not mix research downloads or Python research scripts into editing/production folders.

## Local Markdown Mode (No Canva / No Paid APIs)
- **Ideas Table**: Store and update the ideas table locally in `research/ideas_table.md` instead of Canva.
- **Video Analyses (`analyse`)**: Save full research breakdowns as local Markdown files in `research/analyses/<video_id>_<slug>.md` instead of Canva, and link the relative file path in the `Analysis` column of `research/ideas_table.md`.
- **Free / Local Only**: Do not purchase or require any paid API or subscription. `yt.py transcript`, `yt.py watch`, `thumbs.py`, `reel_fetch.py`, `script_check.py`, `transcribe.py`, `tighten.py`, `captions.py`, `gif2mp4.py`, and `tools/edit_kit/` work with no API key. Only YouTube stats (`yt.py video`, `channel`, `comments`, `search`) use an optional free YouTube Data API v3 key in `tools/.env` (see `tools/YT_API_KEY_SETUP.md`).

## First Run
- If `brand/about_me/` has no creator profile files yet (`who_i_am.md`, `how_you_work.md`, `voice.md`, `competitors.md`), run the `about-me` skill before any strategy, script, or research report.
- Read `brand/brand-guidelines.md`, `brand/design.md`, and `brand/design.json` before any visual, thumbnail, or edit.

## Always
- Read `brand/about_me/` before strategy, scripts, or research reports.
- Read `brand/design.md` and `brand/brand-guidelines.md` before any visual or edit.
- **Automatic Video Editing Skill Routing**: Whenever the user requests video editing, creating or upgrading an edit, 3D motion graphics, reels/Shorts, or explainer animations, automatically activate and follow **`premium-3d-motion-editor`** (`.agents/skills/premium-3d-motion-editor/SKILL.md`), defaulting final masters to native **4K UHD @ 60 FPS** (`2160 × 3840` vertical / `3840 × 2160` horizontal) and approval previews to **540p @ 30 FPS** rendered straight from source HyperFrames compositions without artificial upscaling.
- The creator's words are theirs: fix grammar, never rewrite their lines without asking. On-screen text uses the creator's exact script words, never a paraphrase.
- Never guess. If anything is unclear, ask with option questions (best guess first).
- Never invent numbers or facts. Say what's missing.
- **Feedback-Based Rules**: New rules the creator locks go into `brand/design.md` (and `brand/design.json` if a token changes, without overwriting `brand/brand-guidelines.md` or `brand/color-palette.json`) or the matching research `brand/` file with the date.

## Which Skill
| Task | Skill |
|---|---|
| Save video links to my local ideas table (`research/ideas_table.md`) | `research` |
| Full analysis of one video (local Markdown in `research/analyses/`, linked in the table) | `analyse` |
| Who I am, my goals, my voice | `about-me` |
| Who my audience is, content mix | `bullseye` |
| Analyze a channel | `channel-analysis` |
| What's working this week | `outlier-pulse` |
| When / why did a channel blow up | `breakout-detector` |
| Hooks and intros | `hook-machine` |
| Write or fix a script | `script` |
| Structure script beats & cut/tighten voiceover audio | `script-and-audio` |
| Sync/update video design system tokens (`brand/design.json`, `brand/design.md`) | `design-system` |
| **Edit a video / build 3D motion graphics / upgrade an edit (DEFAULT)** | **`premium-3d-motion-editor`** (Three.js + HyperFrames + 20+ reusable 3D components, native 4K 60fps default) |
| Legacy 2D template edit from `shots.py` (`tools/edit_kit/`) | `edit` (use only when flat `edit_kit` templates are explicitly requested) |
| Study a batch of reels or videos | `study` |
| Why did this one video work | `video-breakdown` |

## Folders
```text
brand/about_me/   who_i_am.md, how_you_work.md, voice.md, competitors.md, bullseye.md
brand/            brand-guidelines.md, color-palette.json, design-tokens.css, palette-swatch.html + design.json, design.md, hook_rubric.md, outro.txt, style.md
research/         ideas_table.md, analyses/, downloads, frames, thumbnails/, notes (local only)
assets/sfx/       shared sound effects: click, whoosh, pop, ding, typing (also checks root sfx/)
projects/         one folder per video episode (per-video audio/, assets/, shots.py, storyboard/, renders/)
exports/          16x9/ and 9x16/ final masters (-14 LUFS)
tools/            research: yt.py, reel_fetch.py, thumbs.py, script_check.py
                  editing:  transcribe.py, tighten.py, captions.py, gif2mp4.py, edit_kit/
```

## Tools
- Run all Python scripts using the project virtual environment:
  `.venv/bin/python tools/<script>.py ...` (FFmpeg and Node.js + HyperFrames `0.9.103` are installed).
- Optional free YouTube API key lives only in `tools/.env`. Never print it, paste it, or upload it.
