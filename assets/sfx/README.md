# Shared Sound Effects Library (`assets/sfx/`)

48 kHz PCM WAV sound effects for **Dark Precision Tech** motion graphics (`sync_skill_project.mjs` copies all files here into `<project>/assets/sfx/`, and `tools/edit_kit/build.py` discovers the standard names automatically).

## Categories & Recommended HyperFrames Volumes (`-18` to `-22 LUFS` mix target)

| Category | File | Duration | Recommended `data-volume` | Typical Trigger |
| :--- | :--- | :--- | :--- | :--- |
| **UI Clicks & Pops** | `click.wav` *(reused)* | `0.050s` | `0.16 – 0.18` | Button/node highlights, code line focus |
| | `pop.wav` *(reused)* | `0.110s` | `0.16 – 0.18` | Card pop-ins, pill badges, caption reveals |
| | `pop_soft.wav` | `0.090s` | `0.16 – 0.18` | Subtle step badges, micro-tooltips |
| | `typing.wav` | `0.160s` | `0.12 – 0.16` | Terminal commands, IDE typing bursts |
| | `ui_toggle.wav` | `0.080s` | `0.15 – 0.18` | Feature card selection, state toggles |
| **Cinematic Whooshes** | `whoosh.wav` *(reused)* | `0.280s` | `0.14 – 0.18` | Scene transitions, sliding panels |
| | `whoosh_cinematic.wav` | `0.680s` | `0.14 – 0.18` | Major chapter breaks, camera push-ins |
| | `whoosh_fast.wav` | `0.180s` | `0.14 – 0.17` | Fast card swipes, assembly parts flying in |
| **Digital Transitions** | `digital_transition.wav` | `0.380s` | `0.14 – 0.18` | Morphs, 3D stack explosions |
| | `data_pulse.wav` | `0.240s` | `0.14 – 0.17` | Shader conduit pulses, packet arrivals |
| **Bass Impacts** | `hit.wav` | `0.340s` | `0.15 – 0.18` | Title lockups, architecture tier drops |
| | `boom.wav` | `0.850s` | `0.14 – 0.18` | Hero hook reveal, major section anchor |
| | `bass_impact.wav` | `0.550s` | `0.14 – 0.18` | 3D core lock, comparison reveal |
| **Risers** | `riser.wav` | `1.600s` | `0.12 – 0.16` | Pre-climax build leading into finale |
| | `riser_short.wav` | `0.750s` | `0.12 – 0.16` | Short build before scene cut |
| **Subtle Tech SFX** | `ding.wav` *(reused)* | `0.550s` | `0.14 – 0.18` | Verified checks, closing card resolution |
| | `telemetry_ping.wav` | `0.320s` | `0.13 – 0.16` | Radar grid sweeps, live dashboard updates |
| | `hud_lock.wav` | `0.250s` | `0.14 – 0.17` | HUD callouts, spotlight bounding boxes |
| | `error.wav` | `0.280s` | `0.12 – 0.16` | "Before / anti-pattern" or failing diff callout |
| | `scratch.wav` | `0.200s` | `0.12 – 0.16` | Quick rewind/abrupt legacy-workflow cut |

- Keep SFX spacing `>= 0.35s` and avoid loud transients directly over spoken word onsets (`final_check.py` verifies clarity).
