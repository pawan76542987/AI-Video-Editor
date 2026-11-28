"""Scaffold projects/_prod_readiness_4k60/project with genuine Three.js + GLSL + Bloom + SFX + BGM."""
import math
import pathlib
import struct
import wave

ROOT = pathlib.Path(__file__).resolve().parent
P = ROOT / "project"
COMP = P / "compositions"
ASSETS = P / "assets"
COMP.mkdir(parents=True, exist_ok=True)
(ASSETS / "sfx").mkdir(parents=True, exist_ok=True)
(ASSETS / "music").mkdir(parents=True, exist_ok=True)

# 1. Copy voice_tight.wav into project/assets/
(ASSETS / "voice_tight.wav").write_bytes((ROOT / "audio" / "voice_tight.wav").read_bytes())


def write_wav(path: pathlib.Path, samples_lr):
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(48000)
        buf = bytearray()
        for l_val, r_val in samples_lr:
            li = max(-32767, min(32767, int(l_val * 32767)))
            ri = max(-32767, min(32767, int(r_val * 32767)))
            buf.extend(struct.pack("<hh", li, ri))
        wf.writeframes(bytes(buf))


# 2. Synthesize clean test ambient underscore (6.1s) and soft whoosh/pop SFX (48kHz stereo)
sr = 48000
bgm_samples = []
for i in range(int(6.1 * sr)):
    t = i / sr
    env = min(1.0, t / 0.6) * min(1.0, (6.1 - t) / 0.8)
    pad = (
        0.10 * math.sin(2 * math.pi * 65.41 * t)
        + 0.07 * math.sin(2 * math.pi * 98.00 * t)
        + 0.05 * math.sin(2 * math.pi * 130.81 * t + 0.4)
    ) * env
    bgm_samples.append((pad, pad * 0.96))
write_wav(ASSETS / "music" / "ambient_bed.wav", bgm_samples)

whoosh_samples = []
for i in range(int(0.22 * sr)):
    t = i / sr
    env = math.sin(math.pi * (t / 0.22)) ** 2
    sig = 0.22 * env * (math.sin(2 * math.pi * (180 + 420 * (t / 0.22)) * t) * 0.5 + math.sin(2 * math.pi * 920 * t) * 0.2)
    whoosh_samples.append((sig, sig))
write_wav(ASSETS / "sfx" / "whoosh.wav", whoosh_samples)

pop_samples = []
for i in range(int(0.11 * sr)):
    t = i / sr
    env = math.exp(-t * 36.0)
    freq = 640.0 * math.exp(-t * 14.0) + 180.0
    sig = 0.25 * env * math.sin(2 * math.pi * freq * t)
    pop_samples.append((sig, sig))
write_wav(ASSETS / "sfx" / "pop.wav", pop_samples)

# 3. Read synced local fonts CSS
repo_root = ROOT.parents[1]
fonts_css = (repo_root / "assets" / "fonts" / "brand-fonts.css").read_text(encoding="utf8").replace('url("', 'url("assets/fonts/')

TOTAL_DUR = 6.100

s1_html = f"""<template id="s1_ai_core-template">
  <style>
{fonts_css}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
#root {{ position: absolute; inset: 0; overflow: hidden; background: #09090B; color: #F4F4F5; font-family: "Inter", sans-serif; }}
.gl {{ position: absolute; inset: 0; width: 1920px; height: 1080px; display: block; }}
.hud {{ position: absolute; inset: 0; pointer-events: none; z-index: 10; }}
.hdr {{ position: absolute; left: 112px; top: 68px; max-width: 820px; }}
.badge {{ display: inline-flex; align-items: center; gap: 10px; padding: 8px 16px; border-radius: 999px; background: rgba(24,24,27,0.92); border: 1px solid #27272A; font-family: "JetBrains Mono", monospace; font-size: 28px; color: #22D3EE; margin-bottom: 10px; }}
.ttl {{ font-family: "Space Grotesk", sans-serif; font-weight: 700; font-size: 60px; line-height: 1.06; color: #F4F4F5; }}
  </style>
  <div id="root" data-composition-id="s1_ai_core" data-width="1920" data-height="1080" data-start="0" data-duration="2.300">
    <canvas id="c1" class="gl clip" data-start="0" data-duration="2.300" data-track-index="0" data-layout-allow-overflow="true"></canvas>
    <div id="h1" class="hud clip" data-start="0" data-duration="2.300" data-track-index="1">
      <div class="hdr" data-hold="true">
        <div class="badge">01 // NATIVE 4K60 WEBGL2</div>
        <div class="ttl">Deterministic Three.js Shaders</div>
      </div>
    </div>
  </div>
  <script type="module">
    import {{ THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass }} from "./assets/vendor/three-kit.mjs";
    import {{ createThreeStage }} from "./assets/vendor/hf-motion-kit.mjs";
    import {{ createTechGridShaderMaterial }} from "./assets/vendor/hf-shaders.mjs";
    import {{
      addLightingPreset, createAIProcessorCore, createOrbitalEnergyRings,
      createAnimatedNetworkNodes, createParticleDataFlow, createGlowingConnectionLines,
      createCinematicCameraReveal
    }} from "./assets/components/index.mjs";

    const tl = gsap.timeline({{ paused: true }});
    const camRig = createCinematicCameraReveal({{ preset: "hero-push-in", width: 1920, height: 1080, duration: 2.3 }});
    createThreeStage(THREE, {{ EffectComposer, RenderPass, UnrealBloomPass, OutputPass }}, {{
      canvas: document.getElementById("c1"),
      width: 1920,
      height: 1080,
      readyKey: "s1_ai_core",
      bloom: {{ strength: 0.28, radius: 0.26, threshold: 0.80 }},
      camera: camRig.camera,
      timeline: tl,
      duration: 2.3,
      seed: 4060,
      buildScene: ({{ scene }}) => {{
        addLightingPreset(scene, "precisionStudio");
        const gridMat = createTechGridShaderMaterial(THREE);
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), gridMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -2.8;
        scene.add(floor);

        const proc = createAIProcessorCore({{ chipLabel: "4K60 // WEBGL2", size: 2.6 }});
        proc.group.position.set(0, -0.25, 0);
        const rings = createOrbitalEnergyRings({{ baseRadius: 1.5 }});
        rings.group.position.set(0, -0.15, 0);
        const nodes = createAnimatedNetworkNodes({{ nodeCount: 20, spread: [7.2, 3.6, 2.2] }});
        nodes.group.position.set(0, 0.2, -4.6);
        const particles = createParticleDataFlow({{ count: 130, bounds: [7.2, 3.6, 4.2], mode: "ambient-drift" }});
        const links = createGlowingConnectionLines({{
          connections: [
            {{ from: [0, 0.1, 0], to: [-3.3, 1.1, 0.6], color: "#22D3EE" }},
            {{ from: [0, 0.1, 0], to: [3.3, -0.8, 0.6], color: "#6366F1" }},
          ],
        }});
        scene.add(proc.group, rings.group, nodes.group, particles.group, links.group);

        return (t) => {{
          camRig.update(t);
          gridMat.uniforms.uTime.value = t;
          proc.update(t, 0.85);
          rings.update(t);
          nodes.update(t);
          particles.update(t);
          links.update(t);
        }};
      }},
    }});
    tl.fromTo(".hdr", {{ opacity: 0, y: 10 }}, {{ opacity: 1, y: 0, duration: 0.22, ease: "power4.out" }}, 0.02);
    window.__timelines = window.__timelines || {{}};
    window.__timelines["s1_ai_core"] = tl;
  </script>
</template>
"""
(COMP / "s1_ai_core.html").write_text(s1_html, encoding="utf8")

s2_html = f"""<template id="s2_arch_closing-template">
  <style>
{fonts_css}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
#root {{ position: absolute; inset: 0; overflow: hidden; background: #09090B; color: #F4F4F5; font-family: "Inter", sans-serif; }}
.gl {{ position: absolute; inset: 0; width: 1920px; height: 1080px; display: block; }}
.hud {{ position: absolute; inset: 0; pointer-events: none; z-index: 10; }}
.hdr {{ position: absolute; left: 112px; top: 68px; max-width: 820px; }}
.badge {{ display: inline-block; padding: 8px 16px; border-radius: 999px; background: rgba(24,24,27,0.92); border: 1px solid #27272A; font-family: "JetBrains Mono", monospace; font-size: 28px; color: #22D3EE; margin-bottom: 10px; }}
.ttl {{ font-family: "Space Grotesk", sans-serif; font-weight: 700; font-size: 56px; line-height: 1.06; color: #F4F4F5; }}
  </style>
  <div id="root" data-composition-id="s2_arch_closing" data-width="1920" data-height="1080" data-start="0" data-duration="3.800">
    <canvas id="c2" class="gl clip" data-start="0" data-duration="3.800" data-track-index="0" data-layout-allow-overflow="true"></canvas>
    <div id="h2" class="hud clip" data-start="0" data-duration="3.800" data-track-index="1">
      <div id="fin-header" class="hdr" data-hold="true">
        <div id="fin-eyebrow" class="badge">02 // ARCHITECTURE + CAPTIONS</div>
        <div id="fh-1" class="ttl">EXPLODED STACK</div>
        <div id="fh-2" class="ttl" style="color:#22D3EE">PRODUCTION READY</div>
        <div id="fin-sub" style="font-family:'JetBrains Mono',monospace;font-size:28px;color:#A1A1AA;margin-top:8px">3840 x 2160 · 60 FPS</div>
      </div>
    </div>
  </div>
  <script type="module">
    import {{ THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass }} from "./assets/vendor/three-kit.mjs";
    import {{ createThreeStage }} from "./assets/vendor/hf-motion-kit.mjs";
    import {{ createTechGridShaderMaterial }} from "./assets/vendor/hf-shaders.mjs";
    import {{
      addLightingPreset, createExplodedTechArchitecture, createFloatingIsometricCards,
      create3DBarCharts, create3DClosingEmblem, mountCinematicClosingTitle,
      createCinematicCameraReveal
    }} from "./assets/components/index.mjs";

    const tl = gsap.timeline({{ paused: true }});
    const camRig = createCinematicCameraReveal({{ preset: "isometric-pan", width: 1920, height: 1080, duration: 3.8, orthographic: true }});
    createThreeStage(THREE, {{ EffectComposer, RenderPass, UnrealBloomPass, OutputPass }}, {{
      canvas: document.getElementById("c2"),
      width: 1920,
      height: 1080,
      readyKey: "s2_arch_closing",
      bloom: {{ strength: 0.26, radius: 0.25, threshold: 0.82 }},
      camera: camRig.camera,
      timeline: tl,
      duration: 3.8,
      seed: 5060,
      buildScene: ({{ scene }}) => {{
        addLightingPreset(scene, "cyberIso");
        const gridMat = createTechGridShaderMaterial(THREE);
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), gridMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -2.9;
        scene.add(floor);

        const arch = createExplodedTechArchitecture({{ isPortrait: false, scale: 0.78 }});
        arch.group.position.set(-4.0, -0.35, -0.8);
        const cards = createFloatingIsometricCards({{ isPortrait: false }});
        cards.group.scale.setScalar(0.68);
        cards.group.position.set(0.15, 0.25, 0.2);
        const bars = create3DBarCharts({{
          isPortrait: false,
          totalWidth: 2.5,
          bars: [
            {{ label: "SYNC", value: 100, valueLabel: "100%", color: "#22D3EE" }},
            {{ label: "4K", value: 96, valueLabel: "2160p", color: "#818CF8" }},
            {{ label: "FPS", value: 100, valueLabel: "60", color: "#6366F1" }},
            {{ label: "LUFS", value: 92, valueLabel: "-14", color: "#10B981" }},
          ],
        }});
        bars.group.position.set(4.1, -1.05, 0.1);
        bars.group.scale.setScalar(0.86);
        const emblem = create3DClosingEmblem({{ radius: 1.15 }});
        emblem.group.scale.setScalar(0.62);
        emblem.group.position.set(3.8, 1.85, -0.3);

        scene.add(arch.group, cards.group, bars.group, emblem.group);
        return (t) => {{
          camRig.update(t);
          gridMat.uniforms.uTime.value = t;
          arch.update(t);
          cards.update(t, 2.0);
          bars.update(t);
          emblem.update(t);
        }};
      }},
    }});
    mountCinematicClosingTitle({{ timeline: tl, totalDuration: 3.8 }});
    window.__timelines = window.__timelines || {{}};
    window.__timelines["s2_arch_closing"] = tl;
  </script>
</template>
"""
(COMP / "s2_arch_closing.html").write_text(s2_html, encoding="utf8")

root_html = f"""<!doctype html>
<html lang="en" data-resolution="landscape">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="assets/vendor/gsap.min.js"></script>
    <script src="assets/vendor/MotionPathPlugin.min.js"></script>
    <link rel="stylesheet" href="assets/brand-tokens.css" />
    <style>
{fonts_css}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #09090B; }}
      #main {{ position: relative; width: 1920px; height: 1080px; }}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="{TOTAL_DUR:.3f}" data-width="1920" data-height="1080" data-fps="60">
      <div id="s1_ai_core" class="clip" data-composition-src="compositions/s1_ai_core.html" data-composition-id="s1_ai_core" data-start="0.000" data-duration="2.300" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="s2_arch_closing" class="clip" data-composition-src="compositions/s2_arch_closing.html" data-composition-id="s2_arch_closing" data-start="2.300" data-duration="3.800" data-track-index="1" data-track-kind="graphics" data-width="1920" data-height="1080"></div>
      <div id="captions" class="clip" data-composition-src="compositions/captions.html" data-composition-id="captions" data-start="0.000" data-duration="{TOTAL_DUR:.3f}" data-track-index="2" data-track-kind="captions" data-width="1920" data-height="1080" style="z-index: 30"></div>
      <audio id="vo" class="clip" src="assets/voice_tight.wav" data-start="0.000" data-duration="6.052" data-track-index="20" data-volume="1.0"></audio>
      <audio id="bgm" class="clip" src="assets/music/ambient_bed.wav" data-start="0.000" data-duration="{TOTAL_DUR:.3f}" data-track-index="21" data-volume="0.18" data-fade-in="0.5" data-fade-out="0.8"></audio>
      <audio id="sfx_cut" class="clip" src="assets/sfx/whoosh.wav" data-start="2.180" data-duration="0.220" data-track-index="22" data-volume="0.14"></audio>
      <audio id="sfx_end" class="clip" src="assets/sfx/pop.wav" data-start="5.780" data-duration="0.110" data-track-index="22" data-volume="0.16"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }}).to({{}}, {{ duration: {TOTAL_DUR:.3f} }}, 0);
    </script>
  </body>
</html>
"""
(P / "index.html").write_text(root_html, encoding="utf8")
print("Scaffolded projects/_prod_readiness_4k60/project successfully.")
