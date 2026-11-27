# AI-Video-Editor — Video Production, Brand System & Editing Kit Workspace

Hybrid AI + HyperFrames + NLE workspace for researching, scripting, and producing **Tech & AI educational tutorials and deep-dive explainers** using the **Dark Precision Tech** (`Electric Indigo + Cyan Signal`) brand design system and the integrated **YouTube Video Editing Kit (`ytb-edit-kit`)**.

## Directory Layout

```text
AI-Video-Editor/
├── .agents/
│   ├── rules/
│   │   └── brand-design-system.md   # Always-on AI agent brand enforcement rule
│   └── skills/                      # Research, HyperFrames, and Edit Kit skills
│       ├── edit/                    # Voiceover-driven storyboard + HyperFrames edit workflow
│       ├── design-system/           # Brand token sync & visual rules
│       ├── script-and-audio/        # Visual beat scripting & Whisper/FFmpeg audio tightening
│       ├── about-me/                # Creator context interview
│       └── ...                      # Research & HyperFrames skills
├── brand/
│   ├── brand-guidelines.md          # Complete visual, motion, caption, audio & pace spec
│   ├── color-palette.json           # Machine-readable palette + format/audio/motion tokens
│   ├── design-tokens.css            # CSS custom properties for overlays & motion graphics
│   ├── palette-swatch.html          # Interactive color swatch, font & 16:9 staging preview
│   ├── design.json                  # Synced Edit Kit tokens (read by theme.py / captions.py / gif2mp4.py)
│   ├── design.md                    # Synced Edit Kit summary + dated feedback rules
│   └── about_me/                    # Creator background, voice, and competitor context
├── assets/
│   ├── fonts/                       # Local font files (Space Grotesk, Inter, JetBrains Mono)
│   ├── music/                       # Dark ambient electronic underscores
│   ├── sfx/                         # Micro-UI clicks, soft swooshes, pops, dings (read by edit_kit)
│   ├── b-roll/                      # Reusable tech/hardware/abstract dark B-roll loops
│   ├── graphics/                    # Logos, watermarks, vector icons, architecture nodes
│   └── templates/                   # NLE / HyperFrames / caption / lower-third presets
├── research/                        # Local Markdown ideas table, video analyses & downloads
├── scripts/                         # Video scripts, storyboards, and narration drafts
├── projects/
│   └── _template/                   # Copy this scaffold for each new video episode
├── tools/
│   ├── transcribe.py                # Word-level voiceover timestamps (faster-whisper)
│   ├── tighten.py                   # Silence tightening, cadence breaks & -14 LUFS loudness norm
│   ├── captions.py                  # .srt and brand-styled .ass captions (--word-sync supported)
│   ├── gif2mp4.py                   # GIF / WebP to timed H.264 MP4 or alpha WebM
│   ├── edit_kit/                    # HyperFrames builder: new_video.py, build.py, storyboard.py, final_check.py, KINDS.md
│   └── yt.py / reel_fetch.py / thumbs.py / script_check.py   # Research utilities
└── exports/
    ├── 16x9/                        # Final 4K/1080p YouTube masters (-14 LUFS)
    └── 9x16/                        # Optional vertical social cutdowns
```

## Setup

Python dependencies live in the project virtual environment `.venv` (`requirements.txt` for editing tools; `tools/requirements.txt` for research tools). Requires **FFmpeg** and **Node.js** with **HyperFrames** (`npx --yes hyperframes@0.9.103`).

```bash
.venv/bin/pip install -r requirements.txt -r tools/requirements.txt
```

## Starting a New Video

1. Duplicate `projects/_template/` to `projects/<YYYY-MM-DD>-<video-slug>/` (or initialize Edit Kit folders inside it with `.venv/bin/python tools/edit_kit/new_video.py projects/<YYYY-MM-DD>-<video-slug>`).
2. Fill out `brief.md` inside the episode folder, draft the script in `scripts/`, and place `voice.mp3` in `projects/<slug>/audio/`.
3. Transcribe & tighten audio (word-level sync + `-14 LUFS` loudness):
   ```bash
   cd projects/<slug>/audio
   ../../../.venv/bin/python ../../../tools/transcribe.py voice.mp3 ../script.txt
   ../../../.venv/bin/python ../../../tools/tighten.py
   ```
   Optional standalone captions (`.srt` + brand-styled `.ass`, with optional `--word-sync`):
   ```bash
   ../../../.venv/bin/python ../../../tools/captions.py words_tight.json captions --word-sync
   ```
4. Author `projects/<slug>/shots.py` (see `tools/edit_kit/KINDS.md`), build the HyperFrames composition, and inspect the storyboard before rendering:
   ```bash
   .venv/bin/python tools/edit_kit/build.py projects/<slug>
   .venv/bin/python tools/edit_kit/storyboard.py projects/<slug>
   ```
5. Render to MP4 with HyperFrames and run the final audio/word/loudness check:
   ```bash
   cd projects/<slug>/project
   npx --yes hyperframes@0.9.103 check
   npx --yes hyperframes@0.9.103 render . -o ../renders/<slug>_v01.mp4
   cd ../../..
   .venv/bin/python tools/edit_kit/final_check.py projects/<slug> projects/<slug>/renders/<slug>_v01.mp4
   ```
6. Check the pre-export checklist in [brand/brand-guidelines.md](./brand/brand-guidelines.md#10-pre-export-brand-qc-checklist) before moving final renders to `exports/`. Any feedback notes from review are logged with the date in `brand/design.md`.
