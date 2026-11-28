# Premium 3D Motion Editor (`premium-3d-motion-editor`)

Production-ready Google Antigravity custom skill and modular Three.js / HyperFrames 3D component library built from the approved **Vid-01-v2** 4K 60 FPS visual upgrade architecture.

## Directory Structure

```text
.agents/skills/premium-3d-motion-editor/
├── SKILL.md                           # Main skill manual & 10-step automatic editing workflow
├── README.md                          # Architecture & usage overview
├── components/                        # 20+ tested, parameterized ESM components
│   ├── index.mjs                      # Barrel export
│   ├── core.mjs                       # Presets, responsive layout solver, CanvasTexture builders
│   └── 01-*.mjs .. 20-*.mjs           # 20 modular 3D & technical diagram builders
├── scripts/
│   ├── sync_skill_project.mjs         # Syncs runtime vendor + 20 components + fonts into project assets/
│   ├── generate_captions_comp.mjs     # Generates word-synced Cyan-highlighted captions.html
│   ├── master_audio_export.py         # Two-pass -14 LUFS / -1 dBTP mastering + AAC 48k 320k
│   └── verify_components_harness.py   # Automated 9:16 + 16:9 HyperFrames verification test suite
├── examples/
│   ├── scene-9x16-starter.html        # Portrait 9:16 60fps Three.js scene template
│   └── scene-16x9-starter.html        # Widescreen 16:9 60fps Three.js scene template
└── references/
    ├── 01-capabilities-and-presets.md
    ├── 02-component-catalog.md
    ├── 03-knowledge-base.md
    └── 04-extending-and-customizing.md
```

## Quick Verification

Run all 20 reusable components through live HyperFrames check & snapshot across both `9:16` and `16:9` compositions:

```bash
.venv/bin/python .agents/skills/premium-3d-motion-editor/scripts/verify_components_harness.py
```

Zero paid APIs or external dependencies required.
