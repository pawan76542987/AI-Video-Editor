"""Verification harness that scaffolds dual-format (9:16 portrait & 16:9 landscape)
HyperFrames projects exercising ALL 20 reusable components + all 5 camera presets,
executes hyperframes check --json and hyperframes snapshot across every scene,
and prints a component pass/fail audit.

Usage:
  .venv/bin/python .agents/skills/premium-3d-motion-editor/scripts/verify_components_harness.py [--keep]
"""
import argparse
import json
import pathlib
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[4]
SKILL_DIR = pathlib.Path(__file__).resolve().parents[1]
CLI_JS = ROOT / ".agents" / "skills" / "hyperframes" / "scripts" / "plugin-cli.mjs"
SYNC_JS = SKILL_DIR / "scripts" / "sync_skill_project.mjs"
FONTS_CSS = (ROOT / "assets" / "fonts" / "brand-fonts.css").read_text(encoding="utf8").replace('url("', 'url("assets/fonts/')


def build_scenes_for_aspect(is_portrait: bool):
    w, h = (1080, 1920) if is_portrait else (1920, 1080)
    p_js = "true" if is_portrait else "false"
    svg_box = f"0 0 {w} {h}"

    # Layout coordinates tuned separately for 9:16 portrait vs 16:9 landscape
    if is_portrait:
        s1_layout = """
          const proc = createAIProcessorCore({ size: 2.3 });
          proc.group.position.set(0, -0.2, 0);
          const rings = createOrbitalEnergyRings({ baseRadius: 1.3 });
          rings.group.position.set(0, -0.1, 0);
          const nodes = createAnimatedNetworkNodes({ nodeCount: 14, spread: [3.8, 3.8, 2.0] });
          nodes.group.position.set(0, 0.3, -4.5);
          const particles = createParticleDataFlow({ count: 90, mode: "ambient-drift" });
          const links = createGlowingConnectionLines({
            connections: [{ from: [0, 0.1, 0], to: [-1.7, 1.0, 0.7] }, { from: [0, 0.1, 0], to: [1.7, -0.8, 0.7] }]
          });"""
        s2_layout = """
          const arch = createExplodedTechArchitecture({ isPortrait: true, scale: 0.56 });
          arch.group.position.set(-1.35, -1.6, -1.3);
          const cards = createFloatingIsometricCards({ isPortrait: true });
          cards.group.scale.setScalar(0.68); cards.group.position.set(0, 0.15, 0);
          const bars = create3DBarCharts({ isPortrait: true });
          bars.group.position.set(1.25, -2.55, 1.4); bars.group.scale.setScalar(0.68);
          const rot = createRotating3DObjects({ kind: "gyro-gimbal", scale: 0.68 });
          rot.group.position.set(0, 2.05, 0);"""
        s3_layout = """
          const dash = createFloatingGlassDashboard({ isPortrait: true });
          dash.group.scale.setScalar(0.64); dash.group.position.set(-1.15, 0.1, 0);
          const comp = createAnimatedComparisonDiagram({ isPortrait: true });
          comp.group.scale.setScalar(0.58); comp.group.position.set(1.25, 0.85, 0);
          const morph = create3DComparisonMorph();
          morph.group.scale.setScalar(0.52); morph.group.position.set(1.25, -1.25, 0.15);
          const wave = createAnimatedAudioWaveform({ layout: "radial", barCount: 18, radius: 1.15, maxHeight: 0.6 });
          wave.group.position.set(0, -2.25, 0.4);"""
        s4_svg_x1, s4_svg_x2, s4_svg_y1, s4_svg_y2 = 124, 620, 445, 525
        s4_layout = """
          const nle = create3DVideoTimeline({ deckWidth: 2.1, deckHeight: 1.3 });
          nle.group.position.set(0, 0.85, 0);
          const pipe3d = createAnimatedDataPipeline({ isPortrait: true });
          pipe3d.group.scale.setScalar(0.46); pipe3d.group.position.set(-0.95, -1.35, 0);
          const flow3d = create3DFlowchartStage({ isPortrait: true });
          flow3d.group.scale.setScalar(0.46); flow3d.group.position.set(0.95, -1.35, 0);"""
        s5_layout = """
          const prod = create3DProductShowcase({ formFactor: "phone-9x16" });
          prod.group.scale.setScalar(0.86); prod.group.position.set(0, -0.35, 0);
          const asm = createObjectAssemblyAnimation({ assembleStart: 0.05, assembleDuration: 0.9 });
          asm.group.position.set(0, -0.35, 0.25);
          const carousel = create3DFeatureShowcase();
          carousel.group.scale.setScalar(0.48); carousel.group.position.set(0, -2.35, -0.5);
          const emblem = create3DClosingEmblem({ radius: 1.25 });
          emblem.group.scale.setScalar(0.45); emblem.group.position.set(0.8, 1.45, -0.4);"""
    else:
        s1_layout = """
          const proc = createAIProcessorCore({ size: 2.5 });
          proc.group.position.set(0, -0.25, 0);
          const rings = createOrbitalEnergyRings({ baseRadius: 1.45 });
          rings.group.position.set(0, -0.15, 0);
          const nodes = createAnimatedNetworkNodes({ nodeCount: 20, spread: [6.8, 3.6, 2.2] });
          nodes.group.position.set(0, 0.2, -4.5);
          const particles = createParticleDataFlow({ count: 120, bounds: [6.8, 3.4, 4.0], mode: "ambient-drift" });
          const links = createGlowingConnectionLines({
            connections: [{ from: [0, 0.1, 0], to: [-3.2, 1.1, 0.6] }, { from: [0, 0.1, 0], to: [3.2, -0.9, 0.6] }]
          });"""
        s2_layout = """
          const arch = createExplodedTechArchitecture({ isPortrait: false, scale: 0.72 });
          arch.group.position.set(-4.0, -0.3, -0.8);
          const cards = createFloatingIsometricCards({ isPortrait: false });
          cards.group.scale.setScalar(0.68); cards.group.position.set(0.2, 0.2, 0.2);
          const bars = create3DBarCharts({ isPortrait: false, totalWidth: 2.6 });
          bars.group.position.set(4.1, -1.0, 0); bars.group.scale.setScalar(0.88);
          const rot = createRotating3DObjects({ kind: "gyro-gimbal", scale: 0.75 });
          rot.group.position.set(3.8, 1.65, -0.4);"""
        s3_layout = """
          const dash = createFloatingGlassDashboard({ isPortrait: false, curvatureRadius: 4.0 });
          dash.group.scale.setScalar(0.66); dash.group.position.set(-3.1, -0.25, 0);
          const comp = createAnimatedComparisonDiagram({ isPortrait: false });
          comp.group.scale.setScalar(0.68); comp.group.position.set(2.35, 0.95, 0);
          const morph = create3DComparisonMorph();
          morph.group.scale.setScalar(0.68); morph.group.position.set(2.55, -1.25, 0.2);
          const wave = createAnimatedAudioWaveform({ layout: "linear", barCount: 18, width: 3.4, maxHeight: 0.65 });
          wave.group.position.set(-2.9, -1.85, 0.5);"""
        s4_svg_x1, s4_svg_x2, s4_svg_y1, s4_svg_y2 = 1280, 1620, 96, 176
        s4_layout = """
          const nle = create3DVideoTimeline({ deckWidth: 2.5, deckHeight: 1.55 });
          nle.group.position.set(-3.3, -0.15, 0);
          const pipe3d = createAnimatedDataPipeline({ isPortrait: false });
          pipe3d.group.scale.setScalar(0.56); pipe3d.group.position.set(-0.15, -0.25, 0);
          const flow3d = create3DFlowchartStage({ isPortrait: false });
          flow3d.group.scale.setScalar(0.56); flow3d.group.position.set(2.85, -0.25, 0);"""
        s5_layout = """
          const prod = create3DProductShowcase({ formFactor: "display-16x9" });
          prod.group.scale.setScalar(0.88); prod.group.position.set(-0.2, 0.2, 0);
          const asm = createObjectAssemblyAnimation({ assembleStart: 0.05, assembleDuration: 0.9 });
          asm.group.position.set(-0.2, 0.2, 0.3);
          const carousel = create3DFeatureShowcase({ radius: 2.1 });
          carousel.group.scale.setScalar(0.54); carousel.group.position.set(0.2, -1.75, -0.2);
          const emblem = create3DClosingEmblem({ radius: 1.35 });
          emblem.group.scale.setScalar(0.62); emblem.group.position.set(3.6, 0.95, -0.3);"""

    s4_svg = f"""    <svg id="svg-dag" viewBox="{svg_box}" data-layout-ignore="true" style="position:absolute;inset:0;width:{w}px;height:{h}px">
      <path id="pb-dag" d="M {s4_svg_x1+140} {s4_svg_y1+26} L {s4_svg_x2} {s4_svg_y1+26}" stroke="#27272A" stroke-width="3" fill="none" opacity="0" />
      <path id="pa-dag" d="M {s4_svg_x1+140} {s4_svg_y1+26} L {s4_svg_x2} {s4_svg_y1+26}" stroke="#22D3EE" stroke-width="4" fill="none" />
      <circle id="pp-dag" cx="0" cy="0" r="6" fill="#22D3EE" opacity="0" />
      <path id="fb-1" d="M {s4_svg_x1+140} {s4_svg_y2+26} L {s4_svg_x2} {s4_svg_y2+26}" stroke="#27272A" stroke-width="3" fill="none" opacity="0" />
      <path id="fa-1" d="M {s4_svg_x1+140} {s4_svg_y2+26} L {s4_svg_x2} {s4_svg_y2+26}" stroke="#6366F1" stroke-width="4" fill="none" />
      <circle id="fp-1" cx="0" cy="0" r="6" fill="#6366F1" opacity="0" />
    </svg>
    <div id="sn-dag1" style="position:absolute;left:{s4_svg_x1}px;top:{s4_svg_y1}px;padding:8px 14px;background:rgba(24,24,27,0.92);border:1px solid #27272A;border-radius:10px;font-family:'JetBrains Mono',monospace;font-size:28px;color:#F4F4F5">01 IN</div>
    <div id="sn-dag2" style="position:absolute;left:{s4_svg_x2}px;top:{s4_svg_y1}px;padding:8px 14px;background:rgba(24,24,27,0.92);border:1px solid #27272A;border-radius:10px;font-family:'JetBrains Mono',monospace;font-size:28px;color:#22D3EE;opacity:0">02 PIPE</div>
    <div id="fn-1" style="position:absolute;left:{s4_svg_x2}px;top:{s4_svg_y2}px;padding:8px 14px;background:rgba(24,24,27,0.92);border:1px solid #27272A;border-radius:10px;font-family:'JetBrains Mono',monospace;font-size:28px;color:#818CF8;opacity:0">03 FLOW</div>"""

    return [
        ("s1_core", 2.5, """
  <canvas id="c1" class="gl clip" data-start="0" data-duration="2.500" data-track-index="0" data-layout-allow-overflow="true"></canvas>
  <div id="h1" class="hud clip" data-start="0" data-duration="2.500" data-track-index="1">
    <div class="hdr"><div class="badge">SUITE 01 // CORE + SHADERS + BLOOM</div><div class="ttl">3D AI Processor Stack</div></div>
  </div>""", f"""  <script type="module">
    import {{ THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass }} from "./assets/vendor/three-kit.mjs";
    import {{ createThreeStage }} from "./assets/vendor/hf-motion-kit.mjs";
    import {{ createTechGridShaderMaterial }} from "./assets/vendor/hf-shaders.mjs";
    import {{
      addLightingPreset, createAIProcessorCore, createOrbitalEnergyRings,
      createAnimatedNetworkNodes, createParticleDataFlow, createGlowingConnectionLines,
      createCinematicCameraReveal
    }} from "./assets/components/index.mjs";

    const tl = gsap.timeline({{ paused: true }});
    const camRig = createCinematicCameraReveal({{ preset: "hero-push-in", width: {w}, height: {h}, duration: 2.5 }});
    createThreeStage(THREE, {{ EffectComposer, RenderPass, UnrealBloomPass, OutputPass }}, {{
      canvas: document.getElementById("c1"), width: {w}, height: {h}, readyKey: "s1",
      bloom: {{ strength: 0.28, radius: 0.25, threshold: 0.82 }},
      camera: camRig.camera, timeline: tl, duration: 2.5, seed: 101,
      buildScene: ({{ scene }}) => {{
        addLightingPreset(scene, "precisionStudio");
        const gridMat = createTechGridShaderMaterial(THREE);
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 42), gridMat);
        floor.rotation.x = -Math.PI / 2; floor.position.y = -3.0; scene.add(floor);
        {s1_layout}
        scene.add(proc.group, rings.group, nodes.group, particles.group, links.group);
        return (t) => {{
          camRig.update(t);
          gridMat.uniforms.uTime.value = t;
          proc.update(t, 0.8); rings.update(t); nodes.update(t); particles.update(t); links.update(t);
        }};
      }}
    }});
    tl.fromTo(".hdr", {{ opacity: 0, y: 12 }}, {{ opacity: 1, y: 0, duration: 0.25 }}, 0.02);
    window.__timelines = window.__timelines || {{}}; window.__timelines["s1_core"] = tl;
  </script>"""),

        ("s2_iso_arch", 2.5, """
  <canvas id="c2" class="gl clip" data-start="0" data-duration="2.500" data-track-index="0" data-layout-allow-overflow="true"></canvas>
  <div id="h2" class="hud clip" data-start="0" data-duration="2.500" data-track-index="1">
    <div class="hdr"><div class="badge">SUITE 02 // ORTHO + ARCH + BARS</div><div class="ttl">Architecture &amp; Metrics</div></div>
  </div>""", f"""  <script type="module">
    import {{ THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass }} from "./assets/vendor/three-kit.mjs";
    import {{ createThreeStage }} from "./assets/vendor/hf-motion-kit.mjs";
    import {{
      addLightingPreset, createExplodedTechArchitecture, createFloatingIsometricCards,
      create3DBarCharts, createRotating3DObjects, createCinematicCameraReveal
    }} from "./assets/components/index.mjs";

    const tl = gsap.timeline({{ paused: true }});
    const camRig = createCinematicCameraReveal({{ preset: "isometric-pan", width: {w}, height: {h}, duration: 2.5, orthographic: true }});
    createThreeStage(THREE, {{ EffectComposer, RenderPass, UnrealBloomPass, OutputPass }}, {{
      canvas: document.getElementById("c2"), width: {w}, height: {h}, readyKey: "s2",
      bloom: {{ strength: 0.24, radius: 0.25, threshold: 0.84 }},
      camera: camRig.camera, timeline: tl, duration: 2.5, seed: 202,
      buildScene: ({{ scene }}) => {{
        addLightingPreset(scene, "cyberIso");
        {s2_layout}
        scene.add(arch.group, cards.group, bars.group, rot.group);
        return (t) => {{
          camRig.update(t);
          arch.update(t); cards.update(t); bars.update(t); rot.update(t);
        }};
      }}
    }});
    tl.fromTo(".hdr", {{ opacity: 0, y: 12 }}, {{ opacity: 1, y: 0, duration: 0.25 }}, 0.02);
    window.__timelines = window.__timelines || {{}}; window.__timelines["s2_iso_arch"] = tl;
  </script>"""),

        ("s3_dash_comp", 2.5, """
  <canvas id="c3" class="gl clip" data-start="0" data-duration="2.500" data-track-index="0" data-layout-allow-overflow="true"></canvas>
  <div id="h3" class="hud clip" data-start="0" data-duration="2.500" data-track-index="1">
    <div class="hdr"><div class="badge">SUITE 03 // DASH + COMPARE + WAVE</div><div class="ttl">Telemetry &amp; Audio EQ</div></div>
  </div>""", f"""  <script type="module">
    import {{ THREE, EffectComposer, RenderPass, UnrealBloomPass, OutputPass }} from "./assets/vendor/three-kit.mjs";
    import {{ createThreeStage }} from "./assets/vendor/hf-motion-kit.mjs";
    import {{
      addLightingPreset, createFloatingGlassDashboard, createAnimatedComparisonDiagram,
      create3DComparisonMorph, createAnimatedAudioWaveform, createCinematicCameraReveal
    }} from "./assets/components/index.mjs";

    const tl = gsap.timeline({{ paused: true }});
    const camRig = createCinematicCameraReveal({{ preset: "crane-descend", width: {w}, height: {h}, duration: 2.5 }});
    createThreeStage(THREE, {{ EffectComposer, RenderPass, UnrealBloomPass, OutputPass }}, {{
      canvas: document.getElementById("c3"), width: {w}, height: {h}, readyKey: "s3",
      bloom: {{ strength: 0.24, radius: 0.22, threshold: 0.84 }},
      camera: camRig.camera, timeline: tl, duration: 2.5, seed: 303,
      buildScene: ({{ scene }}) => {{
        addLightingPreset(scene, "precisionStudio");
        {s3_layout}
        scene.add(dash.group, comp.group, morph.group, wave.group);
        return (t) => {{
          camRig.update(t);
          dash.update(t); comp.update(t); morph.update(t); wave.update(t);
        }};
      }}
    }});
    tl.fromTo(".hdr", {{ opacity: 0, y: 12 }}, {{ opacity: 1, y: 0, duration: 0.25 }}, 0.02);
    window.__timelines = window.__timelines || {{}}; window.__timelines["s3_dash_comp"] = tl;
  </script>"""),

        ("s4_pipe_flow", 2.5, f"""
  <canvas id="c4" class="gl clip" data-start="0" data-duration="2.500" data-track-index="0" data-layout-allow-overflow="true"></canvas>
  <div id="h4" class="hud clip" data-start="0" data-duration="2.500" data-track-index="1">
    <div class="hdr"><div class="badge">SUITE 04 // NLE + PIPELINE + DAG</div><div class="ttl">Pipelines &amp; Workflows</div></div>
{s4_svg}
  </div>""", f"""  <script type="module">
    import {{ THREE }} from "./assets/vendor/three-kit.mjs";
    import {{ createThreeStage }} from "./assets/vendor/hf-motion-kit.mjs";
    import {{
      addLightingPreset, create3DVideoTimeline, mountAnimatedPipelineDiagram,
      mountAnimatedProcessFlowchart, createAnimatedDataPipeline, create3DFlowchartStage,
      createCinematicCameraReveal
    }} from "./assets/components/index.mjs";

    const tl = gsap.timeline({{ paused: true }});
    const camRig = createCinematicCameraReveal({{ preset: "macro-flyby", width: {w}, height: {h}, duration: 2.5 }});
    createThreeStage(THREE, null, {{
      canvas: document.getElementById("c4"), width: {w}, height: {h}, readyKey: "s4",
      camera: camRig.camera, timeline: tl, duration: 2.5, seed: 404,
      buildScene: ({{ scene }}) => {{
        addLightingPreset(scene, "precisionStudio");
        {s4_layout}
        scene.add(nle.group, pipe3d.group, flow3d.group);
        return (t) => {{
          camRig.update(t);
          nle.update(t); pipe3d.update(t); flow3d.update(t);
        }};
      }}
    }});
    tl.fromTo(".hdr", {{ opacity: 0, y: 12 }}, {{ opacity: 1, y: 0, duration: 0.25 }}, 0.02);
    mountAnimatedPipelineDiagram({{
      timeline: tl, startNodeSelector: "#sn-dag1", startFillSelector: null,
      edges: [{{ base: "#pb-dag", path: "#pa-dag", pkt: "#pp-dag", node: "#sn-dag2", col: "#22D3EE", start: 0.2, dur: 0.45 }}]
    }});
    mountAnimatedProcessFlowchart({{
      timeline: tl,
      branches: [{{ base: "#fb-1", path: "#fa-1", pkt: "#fp-1", node: "#fn-1", color: "#818CF8", start: 0.35, dur: 0.45 }}]
    }});
    window.__timelines = window.__timelines || {{}}; window.__timelines["s4_pipe_flow"] = tl;
  </script>"""),

        ("s5_finale", 2.5, """
  <canvas id="c5" class="gl clip" data-start="0" data-duration="2.500" data-track-index="0" data-layout-allow-overflow="true"></canvas>
  <div id="h5" class="hud clip" data-start="0" data-duration="2.500" data-track-index="1">
    <div id="fin-header" class="hdr" data-hold="true">
      <div id="fin-eyebrow" class="badge">SUITE 05 // CLOSING</div>
      <div id="fh-1" class="ttl">3D SHOWCASE</div>
      <div id="fh-2" class="ttl" style="color:#22D3EE">VERIFIED READY</div>
      <div id="fin-sub" style="font-family:'JetBrains Mono',monospace;font-size:28px;color:#A1A1AA;margin-top:8px">4K60</div>
    </div>
  </div>""", f"""  <script type="module">
    import {{ THREE }} from "./assets/vendor/three-kit.mjs";
    import {{ createThreeStage }} from "./assets/vendor/hf-motion-kit.mjs";
    import {{
      addLightingPreset, create3DFeatureShowcase, createObjectAssemblyAnimation,
      create3DProductShowcase, create3DClosingEmblem, mountCinematicClosingTitle,
      computeClosingHoldFloor, createCinematicCameraReveal
    }} from "./assets/components/index.mjs";

    const tl = gsap.timeline({{ paused: true }});
    const camRig = createCinematicCameraReveal({{ preset: "orbit-dolly-3q", width: {w}, height: {h}, duration: 2.5 }});
    createThreeStage(THREE, null, {{
      canvas: document.getElementById("c5"), width: {w}, height: {h}, readyKey: "s5",
      camera: camRig.camera, timeline: tl, duration: 2.5, seed: 505,
      buildScene: ({{ scene }}) => {{
        addLightingPreset(scene, "productDramatic");
        {s5_layout}
        scene.add(prod.group, asm.group, carousel.group, emblem.group);
        return (t) => {{
          camRig.update(t);
          prod.update(t); asm.update(t); carousel.update(t); emblem.update(t);
        }};
      }}
    }});
    const holdFloor = computeClosingHoldFloor("3D SHOWCASE VERIFIED READY");
    if (holdFloor > 2.2) console.warn("Hold floor tight:", holdFloor);
    mountCinematicClosingTitle({{ timeline: tl, totalDuration: 2.5 }});
    window.__timelines = window.__timelines || {{}}; window.__timelines["s5_finale"] = tl;
  </script>"""),
    ]


def write_suite(proj_dir: pathlib.Path, is_portrait: bool):
    w, h = (1080, 1920) if is_portrait else (1920, 1080)
    res_attr = "portrait" if is_portrait else "landscape"
    hdr_pos = "left: 124px; top: 288px; width: 744px;" if is_portrait else "left: 112px; top: 64px; max-width: 780px;"
    comp_dir = proj_dir / "compositions"
    comp_dir.mkdir(parents=True, exist_ok=True)

    scenes = build_scenes_for_aspect(is_portrait)
    total_dur = sum(d for _, d, _, _ in scenes)

    for sid, dur, body, script in scenes:
        html = f"""<template id="{sid}-template">
  <style>
{FONTS_CSS}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
#root {{ position: absolute; inset: 0; overflow: hidden; background: #09090B; color: #F4F4F5; font-family: "Inter", sans-serif; }}
.gl {{ position: absolute; inset: 0; width: {w}px; height: {h}px; display: block; }}
.hud {{ position: absolute; inset: 0; pointer-events: none; z-index: 10; }}
.hdr {{ position: absolute; {hdr_pos} }}
.badge {{ display: inline-block; padding: 8px 16px; border-radius: 999px; background: rgba(24,24,27,0.92); border: 1px solid #27272A; font-family: "JetBrains Mono", monospace; font-size: 28px; color: #22D3EE; margin-bottom: 10px; }}
.ttl {{ font-family: "Space Grotesk", sans-serif; font-weight: 700; font-size: {50 if is_portrait else 54}px; line-height: 1.06; color: #F4F4F5; }}
  </style>
  <div id="root" data-composition-id="{sid}" data-width="{w}" data-height="{h}" data-start="0" data-duration="{dur:.3f}">
{body}
  </div>
{script}
</template>
"""
        (comp_dir / f"{sid}.html").write_text(html, encoding="utf8")

    clips = []
    cur = 0.0
    for sid, dur, _, _ in scenes:
        clips.append(
            f'      <div id="{sid}" class="clip" data-composition-src="compositions/{sid}.html" data-composition-id="{sid}" data-start="{cur:.3f}" data-duration="{dur:.3f}" data-track-index="1" data-track-kind="graphics" data-width="{w}" data-height="{h}"></div>'
        )
        cur += dur

    root_html = f"""<!doctype html>
<html lang="en" data-resolution="{res_attr}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={w}, height={h}" />
    <script src="assets/vendor/gsap.min.js"></script>
    <script src="assets/vendor/MotionPathPlugin.min.js"></script>
    <link rel="stylesheet" href="assets/brand-tokens.css" />
    <style>
{FONTS_CSS}
      html, body {{ margin: 0; width: {w}px; height: {h}px; overflow: hidden; background: #09090B; }}
      #main {{ position: relative; width: {w}px; height: {h}px; }}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="{total_dur:.3f}" data-width="{w}" data-height="{h}" data-fps="60">
{chr(10).join(clips)}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }}).to({{}}, {{ duration: {total_dur:.3f} }}, 0);
    </script>
  </body>
</html>
"""
    (proj_dir / "index.html").write_text(root_html, encoding="utf8")


def run_check(proj_dir: pathlib.Path, label: str, snapshot_times: str):
    subprocess.run(["node", str(SYNC_JS), str(proj_dir.relative_to(ROOT))], check=True)
    res = subprocess.run(
        ["node", str(CLI_JS), "check", str(proj_dir), "--json"],
        capture_output=True, text=True,
    )
    if res.returncode != 0:
        print(f"[{label}] CHECK FAILED:", res.stdout, res.stderr)
        sys.exit(res.returncode)
    report = json.loads(res.stdout)
    summary = {
        cat: {
            "ok": report.get(cat, {}).get("ok"),
            "errors": report.get(cat, {}).get("errorCount"),
            "warnings": report.get(cat, {}).get("warningCount"),
        }
        for cat in ("lint", "runtime", "layout", "contrast", "craft", "audio")
    }
    print(f"[{label}] Check summary:", json.dumps(summary))
    for cat, vals in summary.items():
        if vals["errors"] or vals["warnings"]:
            print(f"[{label}] Non-zero issues in {cat}:", json.dumps(report.get(cat, {}).get("findings", []), indent=2))
            if vals["errors"] > 0:
                sys.exit(1)

    subprocess.run(
        ["node", str(CLI_JS), "snapshot", str(proj_dir), "--at", snapshot_times],
        check=True,
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--keep", action="store_true", help="Keep temporary verification projects")
    args = parser.parse_args()

    tmp_9 = ROOT / "projects" / "_verify_skill_9x16"
    tmp_16 = ROOT / "projects" / "_verify_skill_16x9"
    for p in (tmp_9, tmp_16):
        if p.exists():
            shutil.rmtree(p)
        p.mkdir(parents=True)

    write_suite(tmp_9, is_portrait=True)
    write_suite(tmp_16, is_portrait=False)

    run_check(tmp_9, "9x16-All-20-Components", "1.2,3.7,6.2,8.7,11.2")
    run_check(tmp_16, "16x9-All-20-Components", "1.2,3.7,6.2,8.7,11.2")

    if not args.keep:
        shutil.rmtree(tmp_9)
        shutil.rmtree(tmp_16)
        print("Cleaned up temporary verification projects.")


if __name__ == "__main__":
    main()
