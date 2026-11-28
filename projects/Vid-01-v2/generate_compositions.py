"""Generate Vid-01-v2 HyperFrames compositions (1080x1920 @ 30fps) wired to Three.js 3D scenes."""
import html as H
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
P = ROOT / "project"
COMP = P / "compositions"
COMP.mkdir(parents=True, exist_ok=True)

WORDS_DATA = json.loads((ROOT / "audio" / "words_tight.json").read_text(encoding="utf8"))
ALL_WORDS = [w for seg in WORDS_DATA for w in seg["words"]]

# Re-use exact brand-fonts.css paths prefixed with assets/fonts/
RAW_FONTS = (P / "assets" / "fonts" / "brand-fonts.css").read_text(encoding="utf8")
FONTS_CSS = RAW_FONTS.replace('url("', 'url("assets/fonts/')

TOTAL_DUR = 29.500

BASE_CSS = f"""{FONTS_CSS}
:root {{
  --bg-canvas: #09090B;
  --bg-frame: #111114;
  --bg-surface: #18181B;
  --border: #27272A;
  --accent: #6366F1;
  --accent-light: #A5B4FC;
  --signal: #22D3EE;
  --text: #F4F4F5;
  --text-sec: #D4D4D8;
  --text-muted: #A1A1AA;
  --ok: #34D399;
  --err: #FB7185;
  --warn: #FBBF24;
  --font-display: "Space Grotesk", sans-serif;
  --font-sans: "Inter", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
}}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
#root {{
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: var(--bg-canvas);
  color: var(--text);
  font-family: var(--font-sans);
}}
.gl-stage {{
  position: absolute;
  inset: 0;
  width: 1080px;
  height: 1920px;
  display: block;
}}
.hud-layer {{
  position: absolute;
  inset: 0;
  z-index: 15;
  pointer-events: none;
}}
.hud-header {{
  position: absolute;
  left: 124px;
  top: 288px;
  width: 744px;
}}
.eyebrow {{
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 7px 16px;
  border-radius: 999px;
  background: rgba(24, 24, 27, 0.92);
  border: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 28px;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--signal);
  margin-bottom: 10px;
}}
.eyebrow .dot {{
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--signal);
  box-shadow: 0 0 12px var(--signal);
}}
.hud-title {{
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 48px;
  line-height: 1.06;
  letter-spacing: -0.025em;
  color: var(--text);
}}
.grad-ai {{
  background: linear-gradient(135deg, #818CF8 0%, #22D3EE 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}}
"""


def write_scene(cid: str, dur: float, extra_css: str, body: str, script_block: str) -> None:
    content = f"""<template id="{cid}-template">
  <style>
{BASE_CSS}
{extra_css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="1080" data-height="1920" data-start="0" data-duration="{dur:.3f}">
{body}
  </div>
{script_block}
</template>
"""
    (COMP / f"{cid}.html").write_text(content, encoding="utf8")


# ---------------------------------------------------------------------------
# SCENE 1: HOOK (0.00 - 3.55s)
# ---------------------------------------------------------------------------
write_scene(
    "hook",
    3.550,
    """
#hook-title-wrap { position: relative; height: 126px; }
#hook-kicker {
  position: absolute; left: 0; top: 0; width: 100%;
  font-family: var(--font-display); font-weight: 700; font-size: 58px;
  line-height: 1.04; letter-spacing: -0.025em; color: var(--text);
}
#hook-title {
  position: absolute; left: 0; top: 0; width: 100%;
  font-family: var(--font-display); font-weight: 700; font-size: 52px;
  line-height: 1.06; letter-spacing: -0.025em; color: var(--text);
  opacity: 0;
}
""",
    """    <canvas id="hook-canvas" class="gl-stage clip" data-start="0" data-duration="3.550" data-track-index="0" data-layout-allow-overflow="true"></canvas>
    <div id="hook-hud" class="hud-layer clip" data-start="0" data-duration="3.550" data-track-index="1">
      <div class="hud-header">
        <div id="hook-eyebrow" class="eyebrow"><span class="dot"></span>01 // AI VIDEO ENGINE</div>
        <div id="hook-title-wrap">
          <div id="hook-kicker">KYA AAP<br/>JAANTE HO?</div>
          <div id="hook-title"><span class="grad-ai">AI</span> POORI VIDEO<br/>EDIT KAR SAKTA?</div>
        </div>
      </div>
    </div>""",
    """  <script type="module">
    import { mountHook3D } from "./assets/scenes/hook-3d.mjs";
    const tl = gsap.timeline({ paused: true });
    mountHook3D({ canvas: document.getElementById("hook-canvas"), timeline: tl, duration: 3.55 });

    // Hold "KYA AAP JAANTE HO?" >= 1.44s (> 1.275s floor) so zero line_unread warnings
    tl.to("#hook-kicker", { opacity: 0, filter: "blur(8px)", duration: 0.14, ease: "power2.in", immediateRender: false }, 1.44);
    tl.fromTo(
      "#hook-title",
      { opacity: 0, filter: "blur(8px)", y: 12 },
      { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.24, ease: "power4.out", immediateRender: false },
      1.54,
    );
    tl.to("#hook-hud", { opacity: 0, duration: 0.18, ease: "power2.in", immediateRender: false }, 3.37);

    window.__timelines = window.__timelines || {};
    window.__timelines["hook"] = tl;
  </script>""",
)

# ---------------------------------------------------------------------------
# SCENE 2: DITCH OLD (3.55 - 7.68s, dur = 4.13s)
# ---------------------------------------------------------------------------
write_scene(
    "ditch_old",
    4.130,
    """
#ditch-title-box { position: relative; height: 124px; }
#ditch-t1 {
  position: absolute; left: 0; top: 0; width: 100%;
  font-family: var(--font-display); font-weight: 700; font-size: 54px;
  line-height: 1.06; letter-spacing: -0.025em; color: var(--text);
}
#ditch-t2 {
  position: absolute; left: 0; top: 0; width: 100%;
  font-family: var(--font-display); font-weight: 700; font-size: 52px;
  line-height: 1.06; letter-spacing: -0.025em; color: var(--text);
  opacity: 0;
}
""",
    """    <canvas id="ditch-canvas" class="gl-stage clip" data-start="0" data-duration="4.130" data-track-index="0" data-layout-allow-overflow="true"></canvas>
    <div id="ditch-hud" class="hud-layer clip" data-start="0" data-duration="4.130" data-track-index="1">
      <div class="hud-header">
        <div id="ditch-eyebrow" class="eyebrow"><span class="dot" style="background:#FB7185; box-shadow:0 0 12px #FB7185"></span>02 // WORKFLOW SHIFT</div>
        <div id="ditch-title-box">
          <div id="ditch-t1">MANUAL <span style="color:#FB7185">NLE</span><br/>COMPLEXITY</div>
          <div id="ditch-t2"><span class="grad-ai">SIMPLIFIED</span> AI<br/><span style="color:#34D399">$0 · AUTO ENGINE</span></div>
        </div>
      </div>
    </div>""",
    """  <script type="module">
    import { mountDitchOld3D } from "./assets/scenes/ditch-old-3d.mjs";
    const tl = gsap.timeline({ paused: true });
    mountDitchOld3D({ canvas: document.getElementById("ditch-canvas"), timeline: tl, duration: 4.13 });

    tl.fromTo("#ditch-t1", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.22, ease: "power4.out" }, 0.02);
    tl.to("#ditch-t1", { opacity: 0, filter: "blur(8px)", duration: 0.16, ease: "power2.in", immediateRender: false }, 1.82);
    tl.fromTo(
      "#ditch-t2",
      { opacity: 0, filter: "blur(8px)", y: 14 },
      { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.26, ease: "power4.out", immediateRender: false },
      1.94,
    );
    tl.to("#ditch-hud", { opacity: 0, duration: 0.18, ease: "power2.in", immediateRender: false }, 3.95);

    window.__timelines = window.__timelines || {};
    window.__timelines["ditch_old"] = tl;
  </script>""",
)

# ---------------------------------------------------------------------------
# SCENE 3: ARCH 3D (7.68 - 10.75s, dur = 3.07s)
# ---------------------------------------------------------------------------
write_scene(
    "arch_3d",
    3.070,
    """
#arch-leaders {
  position: absolute; inset: 0; width: 1080px; height: 1920px;
}
.ldr-line {
  fill: none; stroke: #6366F1; stroke-width: 2.5; opacity: 0;
}
.ldr-dot {
  fill: #22D3EE; opacity: 0;
}
.arch-pill {
  position: absolute;
  padding: 8px 14px;
  border-radius: 10px;
  background: rgba(24, 24, 27, 0.92);
  border: 1px solid #27272A;
  font-family: var(--font-mono);
  font-size: 28px;
  font-weight: 600;
  color: var(--text);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
  opacity: 0;
  white-space: nowrap;
}
.arch-pill span { color: var(--signal); }
""",
    """    <canvas id="arch-canvas" class="gl-stage clip" data-start="0" data-duration="3.070" data-track-index="0" data-layout-allow-overflow="true"></canvas>
    <div id="arch-hud" class="hud-layer clip" data-start="0" data-duration="3.070" data-track-index="1">
      <div class="hud-header">
        <div id="arch-eyebrow" class="eyebrow"><span class="dot"></span>03 // EXPLODED STACK</div>
        <div id="arch-title" class="hud-title"><span class="grad-ai">Antigravity</span> &times;<br/>HyperFrames</div>
      </div>

      <svg id="arch-leaders" viewBox="0 0 1080 1920" data-layout-ignore="true">
        <path id="al-0" class="ldr-line" d="M 548 492 L 616 470" />
        <circle id="ad-0" class="ldr-dot" cx="548" cy="492" r="5" />
        <path id="al-1" class="ldr-line" d="M 556 620 L 632 602" />
        <circle id="ad-1" class="ldr-dot" cx="556" cy="620" r="5" />
        <path id="al-2" class="ldr-line" d="M 562 746 L 620 728" />
        <circle id="ad-2" class="ldr-dot" cx="562" cy="746" r="5" />
        <path id="al-3" class="ldr-line" d="M 542 880 L 588 860" />
        <circle id="ad-3" class="ldr-dot" cx="542" cy="880" r="5" />
      </svg>

      <div id="ap-0" class="arch-pill" style="left:616px; top:444px"><span>04</span> UI + MP4</div>
      <div id="ap-1" class="arch-pill" style="left:632px; top:574px"><span>03</span> AGENT</div>
      <div id="ap-2" class="arch-pill" style="left:620px; top:702px"><span>02</span> RENDER</div>
      <div id="ap-3" class="arch-pill" style="left:588px; top:832px"><span>01</span> GPU BASE</div>
    </div>""",
    """  <script type="module">
    import { mountArch3D } from "./assets/scenes/arch-3d.mjs";
    const tl = gsap.timeline({ paused: true });
    mountArch3D({ canvas: document.getElementById("arch-canvas"), timeline: tl, duration: 3.07 });

    tl.fromTo("#arch-title", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.24, ease: "power4.out" }, 0.02);

    const pills = [
      { dot: "#ad-0", line: "#al-0", pill: "#ap-0", at: 0.14 },
      { dot: "#ad-1", line: "#al-1", pill: "#ap-1", at: 0.34 },
      { dot: "#ad-2", line: "#al-2", pill: "#ap-2", at: 0.54 },
      { dot: "#ad-3", line: "#al-3", pill: "#ap-3", at: 0.74 },
    ];
    for (const p of pills) {
      tl.fromTo(p.dot, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.16, ease: "power3.out" }, p.at);
      tl.fromTo(
        p.line,
        { opacity: 0, strokeDasharray: "200", strokeDashoffset: 200 },
        { opacity: 0.9, strokeDashoffset: 0, duration: 0.24, ease: "power2.out" },
        p.at + 0.04,
      );
      tl.fromTo(p.pill, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.24, ease: "power4.out" }, p.at + 0.08);
    }

    tl.to("#arch-hud", { opacity: 0, duration: 0.18, ease: "power2.in", immediateRender: false }, 2.89);

    window.__timelines = window.__timelines || {};
    window.__timelines["arch_3d"] = tl;
  </script>""",
)

# ---------------------------------------------------------------------------
# SCENE 4: VOICE TO VIDEO PIPELINE (10.75 - 14.42s, dur = 3.67s)
# Exact 6 stages: Voice recording -> AI transcription -> Word timestamps -> Editing timeline -> Video rendering -> Final MP4
# Zero template literal selectors!
# ---------------------------------------------------------------------------
write_scene(
    "voice_pipeline",
    3.670,
    """
#pipe-svg { position: absolute; inset: 0; width: 1080px; height: 1920px; }
.p-base { fill: none; stroke: #27272A; stroke-width: 3.5; opacity: 0; }
.p-active { fill: none; stroke: url(#pipeGrad); stroke-width: 4.5; stroke-linecap: round; }
.snode {
  position: absolute;
  height: 162px;
  padding: 15px 18px;
  border-radius: 16px;
  background: rgba(24, 24, 27, 0.94);
  border: 1.5px solid #27272A;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.65);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  opacity: 0;
}
.sn-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.sn-idx { font-family: var(--font-mono); font-size: 28px; font-weight: 700; color: #22D3EE; }
.sn-title { font-family: var(--font-display); font-size: 30px; font-weight: 700; line-height: 1.1; color: #F4F4F5; }
.sn-meter {
  height: 8px;
  width: 100%;
  border-radius: 999px;
  background: #09090B;
  overflow: hidden;
}
.sn-fill {
  height: 100%;
  width: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #6366F1, #22D3EE);
  transform-origin: left center;
}
.sn-sub { font-family: var(--font-mono); font-size: 28px; color: #A1A1AA; }
#lottie-voice, #lottie-done { width: 42px; height: 42px; overflow: visible; }
""",
    """    <canvas id="pipe-bg" class="gl-stage clip" data-start="0" data-duration="3.670" data-track-index="0" data-layout-allow-overflow="true"></canvas>
    <div id="pipe-stage" class="hud-layer clip" data-start="0" data-duration="3.670" data-track-index="1">
      <div class="hud-header">
        <div id="pipe-eyebrow" class="eyebrow"><span class="dot"></span>04 // VOICE TO VIDEO</div>
        <div id="pipe-title" class="hud-title">Animated <span class="grad-ai">6-Stage</span><br/>Pipeline</div>
      </div>

      <svg id="pipe-svg" viewBox="0 0 1080 1920" data-layout-ignore="true">
        <defs>
          <linearGradient id="pipeGrad" x1="124" y1="450" x2="776" y2="1050" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#6366F1" />
            <stop offset="50%" stop-color="#22D3EE" />
            <stop offset="100%" stop-color="#10B981" />
          </linearGradient>
          <filter id="pktGlow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <!-- S-flow: 01(TL)->02(TR)->03(MR)->04(ML)->05(BL)->06(BR) -->
        <path id="pb-1" class="p-base" d="M 480 562 L 512 562" />
        <path id="pb-2" class="p-base" d="M 690 644 L 690 688" />
        <path id="pb-3" class="p-base" d="M 512 770 L 480 770" />
        <path id="pb-4" class="p-base" d="M 282 852 L 282 898" />
        <path id="pb-5" class="p-base" d="M 436 980 L 460 980" />

        <path id="pa-1" class="p-active" d="M 480 562 L 512 562" />
        <path id="pa-2" class="p-active" d="M 690 644 L 690 688" />
        <path id="pa-3" class="p-active" d="M 512 770 L 480 770" />
        <path id="pa-4" class="p-active" d="M 282 852 L 282 898" />
        <path id="pa-5" class="p-active" d="M 436 980 L 460 980" />

        <circle id="pp-1" cx="0" cy="0" r="8" fill="#22D3EE" filter="url(#pktGlow)" opacity="0" />
        <circle id="pp-2" cx="0" cy="0" r="8" fill="#818CF8" filter="url(#pktGlow)" opacity="0" />
        <circle id="pp-3" cx="0" cy="0" r="8" fill="#22D3EE" filter="url(#pktGlow)" opacity="0" />
        <circle id="pp-4" cx="0" cy="0" r="8" fill="#6366F1" filter="url(#pktGlow)" opacity="0" />
        <circle id="pp-5" cx="0" cy="0" r="9" fill="#10B981" filter="url(#pktGlow)" opacity="0" />
      </svg>

      <!-- Row 1 (y: 482..644, x: 124..868) -->
      <div id="sn-1" class="snode" style="left:124px; top:482px; width:356px">
        <div class="sn-top"><span class="sn-idx">01 VOICE</span><div id="lottie-voice" data-layout-allow-overflow="true"></div></div>
        <div class="sn-title">Recording</div>
        <div class="sn-meter" data-layout-ignore="true"><div id="sf-1" class="sn-fill"></div></div>
      </div>

      <div id="sn-2" class="snode" style="left:512px; top:482px; width:356px">
        <div class="sn-top"><span class="sn-idx">02 AI</span></div>
        <div class="sn-title">Transcription</div>
        <div class="sn-meter" data-layout-ignore="true"><div id="sf-2" class="sn-fill"></div></div>
      </div>

      <!-- Row 2 (y: 688..850, x: 124..868) -->
      <div id="sn-3" class="snode" style="left:512px; top:688px; width:356px">
        <div class="sn-top"><span class="sn-idx">03 WORD</span></div>
        <div class="sn-title">Timestamps</div>
        <div class="sn-meter" data-layout-ignore="true"><div id="sf-3" class="sn-fill"></div></div>
      </div>

      <div id="sn-4" class="snode" style="left:124px; top:688px; width:356px">
        <div class="sn-top"><span class="sn-idx">04 EDIT</span></div>
        <div class="sn-title">Timeline</div>
        <div class="sn-meter" data-layout-ignore="true"><div id="sf-4" class="sn-fill"></div></div>
      </div>

      <!-- Row 3 (y: 898..1060, x <= 776 for TikTok action-rail safety!) -->
      <div id="sn-5" class="snode" style="left:124px; top:898px; width:312px">
        <div class="sn-top"><span class="sn-idx">05 VIDEO</span></div>
        <div class="sn-title">Rendering</div>
        <div class="sn-meter" data-layout-ignore="true"><div id="sf-5" class="sn-fill"></div></div>
      </div>

      <div id="sn-6" class="snode" style="left:460px; top:898px; width:316px">
        <div class="sn-top"><span class="sn-idx" style="color:#34D399">06 FINAL</span><div id="lottie-done" data-layout-allow-overflow="true"></div></div>
        <div class="sn-title">MP4</div>
        <div class="sn-meter" data-layout-ignore="true"><div id="sf-6" class="sn-fill" style="background:linear-gradient(90deg,#22D3EE,#10B981)"></div></div>
      </div>
    </div>""",
    """  <script>
    gsap.registerPlugin(MotionPathPlugin);
    const E_IO = { i: { x: [0.42, 0.42], y: [1, 1] }, o: { x: [0.58, 0.58], y: [0, 0] } };
    const E_LIN = { i: { x: [1], y: [1] }, o: { x: [0], y: [0] } };
    const E_IO1 = { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] } };

    const LOTTIE_ORB = {
      v: "5.7.4", fr: 60, ip: 0, op: 220, w: 100, h: 100, nm: "Orb", ddd: 0, assets: [],
      layers: [{
        ddd: 0, ind: 1, ty: 4, nm: "Ring", sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 1, k: [{ t: 0, s: [0], ...E_LIN }, { t: 220, s: [720] }] },
          p: { a: 0, k: [50, 50, 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 0, k: [100, 100, 100] }
        },
        shapes: [{
          ty: "gr", nm: "G",
          it: [
            { ty: "el", nm: "E", d: 1, p: { a: 0, k: [0, 0] }, s: { a: 0, k: [64, 64] } },
            { ty: "st", nm: "S", c: { a: 0, k: [0.133, 0.827, 0.933, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 8 }, lc: 2, lj: 1, d: [{ n: "d", nm: "d", v: { a: 0, k: 85 } }, { n: "g", nm: "g", v: { a: 0, k: 120 } }] },
            { ty: "tr", p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }
          ]
        }], ip: 0, op: 220, st: 0
      }]
    };

    const LOTTIE_CHECK = {
      v: "5.7.4", fr: 60, ip: 0, op: 220, w: 100, h: 100, nm: "Check", ddd: 0, assets: [],
      layers: [
        {
          ddd: 0, ind: 1, ty: 4, nm: "C", sr: 1,
          ks: {
            o: { a: 0, k: 100 }, r: { a: 0, k: 0 }, p: { a: 0, k: [50, 50, 0] }, a: { a: 0, k: [0, 0, 0] },
            s: { a: 1, k: [{ t: 0, s: [0, 0, 100], ...E_IO }, { t: 132, s: [0, 0, 100], ...E_IO }, { t: 155, s: [108, 108, 100], ...E_IO }, { t: 168, s: [100, 100, 100], ...E_IO }, { t: 220, s: [100, 100, 100] }] }
          },
          shapes: [{
            ty: "gr", nm: "CG",
            it: [
              { ty: "el", nm: "R", d: 1, p: { a: 0, k: [0, 0] }, s: { a: 0, k: [72, 72] } },
              { ty: "st", nm: "S", c: { a: 0, k: [0.063, 0.725, 0.506, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 6 }, lc: 2, lj: 1 },
              { ty: "fl", nm: "F", c: { a: 0, k: [0.063, 0.725, 0.506, 1] }, o: { a: 0, k: 22 }, r: 1 },
              { ty: "tr", p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }
            ]
          }], ip: 0, op: 220, st: 0
        },
        {
          ddd: 0, ind: 2, ty: 4, nm: "T", sr: 1,
          ks: { o: { a: 0, k: 100 }, r: { a: 0, k: 0 }, p: { a: 0, k: [50, 50, 0] }, a: { a: 0, k: [0, 0, 0] }, s: { a: 0, k: [100, 100, 100] } },
          shapes: [{
            ty: "gr", nm: "TG",
            it: [
              { ty: "sh", nm: "P", ks: { a: 0, k: { i: [[0,0],[0,0],[0,0]], o: [[0,0],[0,0],[0,0]], v: [[-15,2],[-4,13],[17,-11]], c: false } } },
              { ty: "tm", nm: "Trim", s: { a: 0, k: 0 }, e: { a: 1, k: [{ t: 0, s: [0], ...E_IO1 }, { t: 144, s: [0], ...E_IO1 }, { t: 184, s: [100], ...E_IO1 }, { t: 220, s: [100] }] }, o: { a: 0, k: 0 }, m: 1 },
              { ty: "st", nm: "TS", c: { a: 0, k: [0.063, 0.725, 0.506, 1] }, o: { a: 0, k: 100 }, w: { a: 0, k: 8 }, lc: 2, lj: 2 },
              { ty: "tr", p: { a: 0, k: [0, 0] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] }, r: { a: 0, k: 0 }, o: { a: 0, k: 100 } }
            ]
          }], ip: 0, op: 220, st: 0
        }
      ]
    };

    const a1 = lottie.loadAnimation({ container: document.getElementById("lottie-voice"), renderer: "svg", loop: false, autoplay: false, animationData: LOTTIE_ORB });
    const a2 = lottie.loadAnimation({ container: document.getElementById("lottie-done"), renderer: "svg", loop: false, autoplay: false, animationData: LOTTIE_CHECK });
    window.__hfLottie = window.__hfLottie || [];
    window.__hfLottie.push(a1, a2);
    const waitLot = (anim) => anim.isLoaded ? Promise.resolve() : new Promise((r) => anim.addEventListener("DOMLoaded", r, { once: true }));
    window.__hf = window.__hf || {};
    window.__hf.buildReady = window.__hf.buildReady || {};
    window.__hf.buildReady["pipe_lottie"] = Promise.all([waitLot(a1), waitLot(a2)]);

    const tl = gsap.timeline({ paused: true });
    tl.fromTo("#pipe-title", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.24, ease: "power4.out" }, 0.02);
    tl.fromTo("#sn-1", { opacity: 0, y: 14, borderColor: "#27272A" }, { opacity: 1, y: 0, borderColor: "#22D3EE", duration: 0.28, ease: "power4.out" }, 0.04);
    tl.fromTo("#sf-1", { scaleX: 0 }, { scaleX: 1, duration: 0.34, ease: "power2.out" }, 0.08);

    const EDGES = [
      { base: "#pb-1", path: "#pa-1", pkt: "#pp-1", node: "#sn-2", fill: "#sf-2", col: "#818CF8", start: 0.32, dur: 0.36 },
      { base: "#pb-2", path: "#pa-2", pkt: "#pp-2", node: "#sn-3", fill: "#sf-3", col: "#22D3EE", start: 0.78, dur: 0.36 },
      { base: "#pb-3", path: "#pa-3", pkt: "#pp-3", node: "#sn-4", fill: "#sf-4", col: "#6366F1", start: 1.24, dur: 0.36 },
      { base: "#pb-4", path: "#pa-4", pkt: "#pp-4", node: "#sn-5", fill: "#sf-5", col: "#22D3EE", start: 1.70, dur: 0.36 },
      { base: "#pb-5", path: "#pa-5", pkt: "#pp-5", node: "#sn-6", fill: "#sf-6", col: "#10B981", start: 2.16, dur: 0.38 },
    ];

    for (const e of EDGES) {
      const pEl = document.querySelector(e.path);
      const len = pEl.getTotalLength();
      tl.fromTo(e.base, { opacity: 0 }, { opacity: 1, duration: 0.1 }, e.start);
      tl.fromTo(pEl, { strokeDasharray: String(len), strokeDashoffset: len, opacity: 0.4 }, { strokeDashoffset: 0, opacity: 1, duration: e.dur, ease: "power2.inOut" }, e.start);
      tl.fromTo(e.pkt, { opacity: 0 }, { opacity: 1, duration: 0.05 }, e.start);
      tl.to(e.pkt, { motionPath: { path: e.path, align: e.path, alignOrigin: [0.5, 0.5] }, duration: e.dur, ease: "power2.inOut" }, e.start);
      tl.to(e.pkt, { opacity: 0, duration: 0.08 }, e.start + e.dur - 0.04);
      tl.fromTo(e.node, { opacity: 0, y: 12, borderColor: "#27272A" }, { opacity: 1, y: 0, borderColor: e.col, duration: 0.26, ease: "power4.out" }, e.start + e.dur * 0.42);
      tl.fromTo(e.fill, { scaleX: 0 }, { scaleX: 1, duration: 0.36, ease: "power2.out" }, e.start + e.dur * 0.55);
    }

    tl.to("#pipe-stage", { opacity: 0, duration: 0.18, ease: "power2.in", immediateRender: false }, 3.49);

    window.__timelines = window.__timelines || {};
    window.__timelines["voice_pipeline"] = tl;
  </script>
  <script type="module">
    import { mountVoicePipeline3D } from "./assets/scenes/voice-pipeline-3d.mjs";
    mountVoicePipeline3D({
      canvas: document.getElementById("pipe-bg"),
      timeline: window.__timelines["voice_pipeline"],
      duration: 3.67,
    });
  </script>""",
)

# ---------------------------------------------------------------------------
# SCENE 5: FEATURES 3D (14.42 - 21.20s, dur = 6.78s)
# ---------------------------------------------------------------------------
write_scene(
    "features_3d",
    6.780,
    """
#feat-sub-pill {
  display: inline-block;
  padding: 9px 16px;
  border-radius: 10px;
  background: rgba(24, 24, 27, 0.92);
  border: 1px solid #27272A;
  font-family: var(--font-mono);
  font-size: 28px;
  color: var(--signal);
  margin-top: 8px;
}
""",
    """    <canvas id="feat-canvas" class="gl-stage clip" data-start="0" data-duration="6.780" data-track-index="0" data-layout-allow-overflow="true"></canvas>
    <div id="feat-hud" class="hud-layer clip" data-start="0" data-duration="6.780" data-track-index="1">
      <div class="hud-header">
        <div id="feat-eyebrow" class="eyebrow"><span class="dot"></span>05 // ISOMETRIC 3D SUITE</div>
        <div id="feat-title" class="hud-title">All-In-One <span class="grad-ai">AI</span><br/>Toolkit</div>
        <div id="feat-sub-pill">CAPTIONS · TRANSITIONS · 3D · SFX</div>
      </div>
    </div>""",
    """  <script type="module">
    import { mountFeatures3D } from "./assets/scenes/features-3d.mjs";
    const tl = gsap.timeline({ paused: true });
    mountFeatures3D({ canvas: document.getElementById("feat-canvas"), timeline: tl, duration: 6.78 });

    tl.fromTo("#feat-title", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25, ease: "power4.out" }, 0.02);
    tl.fromTo("#feat-sub-pill", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.28, ease: "power4.out" }, 0.14);
    tl.to("#feat-hud", { opacity: 0, duration: 0.18, ease: "power2.in", immediateRender: false }, 6.60);

    window.__timelines = window.__timelines || {};
    window.__timelines["features_3d"] = tl;
  </script>""",
)

# ---------------------------------------------------------------------------
# SCENE 5B: AUDIO + STYLE FLOW 3D (21.20 - 26.05s, dur = 4.85s)
# ---------------------------------------------------------------------------
write_scene(
    "style_flow",
    4.850,
    """
#style-badge {
  display: inline-block;
  padding: 9px 16px;
  border-radius: 10px;
  background: rgba(24, 24, 27, 0.92);
  border: 1px solid #27272A;
  font-family: var(--font-mono);
  font-size: 28px;
  color: #6EE7B7;
  margin-top: 8px;
}
""",
    """    <canvas id="style-canvas" class="gl-stage clip" data-start="0" data-duration="4.850" data-track-index="0" data-layout-allow-overflow="true"></canvas>
    <div id="style-hud" class="hud-layer clip" data-start="0" data-duration="4.850" data-track-index="1">
      <div class="hud-header">
        <div id="st-eyebrow" class="eyebrow"><span class="dot"></span>05B // 2-STEP PROMPT</div>
        <div id="st-title" class="hud-title">Drop <span class="grad-ai">Audio</span>.<br/>Pick <span class="grad-ai">Style</span>.</div>
        <div id="style-badge">VOICE.MP3 → DARK TECH 3D</div>
      </div>
    </div>""",
    """  <script type="module">
    import { mountStyleFlow3D } from "./assets/scenes/style-flow-3d.mjs";
    const tl = gsap.timeline({ paused: true });
    mountStyleFlow3D({ canvas: document.getElementById("style-canvas"), timeline: tl, duration: 4.85 });

    tl.fromTo("#st-title", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.25, ease: "power4.out" }, 0.02);
    tl.fromTo("#style-badge", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.28, ease: "power4.out" }, 0.14);
    tl.to("#style-hud", { opacity: 0, duration: 0.18, ease: "power2.in", immediateRender: false }, 4.67);

    window.__timelines = window.__timelines || {};
    window.__timelines["style_flow"] = tl;
  </script>""",
)

# ---------------------------------------------------------------------------
# SCENE 6: FINALE 3D ASSEMBLY & FINAL REVEAL (26.05 - 29.50s, dur = 3.45s)
# ---------------------------------------------------------------------------
write_scene(
    "finale_3d",
    3.450,
    """
#fin-header {
  position: absolute; left: 124px; top: 288px; width: 744px;
}
#fin-hero {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 52px;
  line-height: 1.02;
  letter-spacing: -0.03em;
  color: var(--text);
}
#fin-sub {
  display: inline-block;
  margin-top: 10px;
  padding: 7px 14px;
  border-radius: 10px;
  background: rgba(24, 24, 27, 0.92);
  border: 1px solid #27272A;
  font-family: var(--font-mono);
  font-size: 28px;
  color: var(--text-sec);
}
""",
    """    <canvas id="fin-canvas" class="gl-stage clip" data-start="0" data-duration="3.450" data-track-index="0" data-layout-allow-overflow="true"></canvas>
    <div id="fin-hud" class="hud-layer clip" data-start="0" data-duration="3.450" data-track-index="1">
      <div id="fin-header" data-hold="true">
        <div id="fin-eyebrow" class="eyebrow"><span class="dot"></span>YAHI HAI</div>
        <div id="fin-hero">
          <div id="fh-1" class="grad-ai">AI POWERED</div>
          <div id="fh-2">VIDEO EDITING</div>
        </div>
        <div id="fin-sub">ANTIGRAVITY &times; HYPERFRAMES</div>
      </div>
    </div>""",
    """  <script type="module">
    import { mountFinale3D } from "./assets/scenes/finale-3d.mjs";
    const tl = gsap.timeline({ paused: true });
    mountFinale3D({ canvas: document.getElementById("fin-canvas"), timeline: tl, duration: 3.45 });

    tl.fromTo("#fin-eyebrow", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.16, ease: "power4.out" }, 0.02);
    tl.fromTo("#fh-1", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.22, ease: "expo.out" }, 0.10);
    tl.fromTo("#fh-2", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.22, ease: "expo.out" }, 0.18);
    tl.fromTo("#fin-sub", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.22, ease: "expo.out" }, 0.28);

    window.__timelines = window.__timelines || {};
    window.__timelines["finale_3d"] = tl;
  </script>""",
)

# ---------------------------------------------------------------------------
# CAPTIONS COMPOSITION (0.00 - 29.50s, word-locked Hinglish captions)
# ---------------------------------------------------------------------------
groups = []
cur = []
for w in ALL_WORDS:
    gap = (w["s"] - cur[-1]["e"]) if cur else 0.0
    next_len = len(" ".join(x["w"] for x in cur) + " " + w["w"]) if cur else len(w["w"])
    is_short_end = w["w"][-1] in ".?!," and len(w["w"]) <= 6 and len(cur) <= 3 and next_len <= 24
    if cur and not is_short_end and (len(cur) >= 3 or next_len > 22 or gap >= 0.24):
        groups.append(cur)
        cur = []
    cur.append(w)
    if w["w"][-1] in ".?!,":
        groups.append(cur)
        cur = []
if cur:
    groups.append(cur)

cap_divs = []
cap_data = []
for gi, g in enumerate(groups):
    g_start = max(0.02, round(g[0]["s"] - 0.03, 3))
    nxt_start = groups[gi + 1][0]["s"] - 0.03 if gi + 1 < len(groups) else g[-1]["e"] + 0.45
    g_end = round(min(nxt_start, g[-1]["e"] + 0.28), 3)
    if g_end <= g_start + 0.16:
        g_end = round(g_start + 0.18, 3)

    spans = [f'<span id="cw-{gi}-{wi}" class="cw">{H.escape(w["w"])}</span>' for wi, w in enumerate(g)]
    cap_divs.append(f'<div id="cg-{gi}" class="cap-group"><div class="cap-pill">{" ".join(spans)}</div></div>')

    words_arr = []
    for wi, w in enumerate(g):
        ws = max(g_start, round(w["s"], 3))
        we = min(g_end - 0.04, round(w["e"], 3))
        if we <= ws + 0.05:
            we = round(ws + 0.055, 3)
        in_dur = round(min(0.045, (we - ws) * 0.45), 3)
        out_at = round(max(ws + in_dur + 0.005, we), 3)
        words_arr.append([wi, ws, in_dur, out_at])
    exit_at = max(g_start + 0.08, round(g_end - 0.10, 3))
    cap_data.append([gi, g_start, g_end, exit_at, words_arr])

captions_html = f"""<template id="captions-template">
  <style>
{FONTS_CSS}
#root {{
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: transparent;
  pointer-events: none;
}}
.cap-stage {{
  position: absolute;
  left: 124px;
  width: 652px;
  top: 1110px;
  height: 136px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
}}
.cap-group {{
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
  opacity: 0;
  visibility: hidden;
}}
.cap-pill {{
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 12px;
  padding: 12px 22px;
  border-radius: 14px;
  background: rgba(24, 24, 27, 0.92);
  border: 1px solid #27272A;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
  overflow: visible;
}}
.cw {{
  display: inline-block;
  font-family: "Inter", sans-serif;
  font-weight: 600;
  font-size: 32px;
  line-height: 1.24;
  color: #F4F4F5;
  letter-spacing: -0.01em;
}}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920" data-start="0" data-duration="{TOTAL_DUR:.3f}">
    <div id="cap-stage" class="cap-stage clip" data-start="0" data-duration="{TOTAL_DUR:.3f}" data-track-index="0">
      {chr(10).join("      " + d for d in cap_divs)}
    </div>
  </div>
  <script>
    (function () {{
      const CAP = {json.dumps(cap_data, separators=(",", ":"))};
      const tl = gsap.timeline({{ paused: true }});
      for (const [gi, gs, ge, exitAt, words] of CAP) {{
        tl.set("#cg-" + gi, {{ opacity: 0, visibility: "hidden" }}, 0);
        tl.set("#cg-" + gi, {{ visibility: "visible" }}, gs);
        tl.fromTo("#cg-" + gi, {{ opacity: 0 }}, {{ opacity: 1, duration: 0.08, ease: "power2.out" }}, gs);
        for (const [wi, ws, inDur, outAt] of words) {{
          tl.to("#cw-" + gi + "-" + wi, {{ color: "#22D3EE", scale: 1.04, duration: inDur, ease: "power2.out" }}, ws);
          tl.to("#cw-" + gi + "-" + wi, {{ color: "#A1A1AA", scale: 1.0, duration: 0.06, ease: "power2.out" }}, outAt);
        }}
        tl.to("#cg-" + gi, {{ opacity: 0, duration: 0.09, ease: "power2.in" }}, exitAt);
        tl.set("#cg-" + gi, {{ opacity: 0, visibility: "hidden" }}, ge);
      }}
      window.__timelines = window.__timelines || {{}};
      window.__timelines["captions"] = tl;
    }})();
  </script>
</template>
"""
(COMP / "captions.html").write_text(captions_html, encoding="utf8")

# ---------------------------------------------------------------------------
# ROOT INDEX.HTML (1080x1920 @ 30fps, 29.500s)
# ---------------------------------------------------------------------------
sfx_events = [
    ("sfx0", "assets/sfx/whoosh.wav", 0.020, 0.280, 0.16),
    ("sfx1", "assets/sfx/pop.wav",    1.540, 0.110, 0.18),
    ("sfx2", "assets/sfx/whoosh.wav", 3.560, 0.280, 0.16),
    ("sfx3", "assets/sfx/click.wav",  5.450, 0.050, 0.18),
    ("sfx4", "assets/sfx/whoosh.wav", 7.700, 0.280, 0.16),
    ("sfx5", "assets/sfx/pop.wav",    9.100, 0.110, 0.16),
    ("sfx6", "assets/sfx/pop.wav",    10.800, 0.110, 0.16),
    ("sfx7", "assets/sfx/click.wav",  12.100, 0.050, 0.18),
    ("sfx8", "assets/sfx/ding.wav",   13.300, 0.550, 0.16),
    ("sfx9", "assets/sfx/pop.wav",    14.520, 0.110, 0.16),
    ("sfx10", "assets/sfx/pop.wav",   16.050, 0.110, 0.16),
    ("sfx11", "assets/sfx/pop.wav",   17.300, 0.110, 0.16),
    ("sfx12", "assets/sfx/pop.wav",   18.600, 0.110, 0.16),
    ("sfx13", "assets/sfx/click.wav", 19.720, 0.050, 0.18),
    ("sfx14", "assets/sfx/click.wav", 21.350, 0.050, 0.18),
    ("sfx15", "assets/sfx/pop.wav",   23.100, 0.110, 0.18),
    ("sfx16", "assets/sfx/whoosh.wav",26.060, 0.280, 0.16),
    ("sfx17", "assets/sfx/ding.wav",  27.250, 0.550, 0.18),
]

sfx_tags = "\n".join(
    f'      <audio id="{sid}" class="clip" src="{src}" data-start="{st:.3f}" data-duration="{du:.3f}" data-track-index="22" data-volume="{vol}"></audio>'
    for sid, src, st, du, vol in sfx_events
)

index_html = f"""<!doctype html>
<html lang="en" data-resolution="portrait">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="assets/vendor/gsap.min.js"></script>
    <script src="assets/vendor/MotionPathPlugin.min.js"></script>
    <script src="assets/vendor/lottie.min.js"></script>
    <link rel="stylesheet" href="assets/brand-tokens.css" />
    <style>
{FONTS_CSS}
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #09090B; }}
      #main {{ position: relative; width: 1080px; height: 1920px; }}
    </style>
  </head>
  <body>
    <div id="main" data-composition-id="main" data-start="0" data-duration="{TOTAL_DUR:.3f}" data-width="1080" data-height="1920" data-fps="30">
      <div id="hook" class="clip" data-composition-src="compositions/hook.html" data-composition-id="hook" data-start="0.000" data-duration="3.550" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="ditch_old" class="clip" data-composition-src="compositions/ditch_old.html" data-composition-id="ditch_old" data-start="3.550" data-duration="4.130" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="arch_3d" class="clip" data-composition-src="compositions/arch_3d.html" data-composition-id="arch_3d" data-start="7.680" data-duration="3.070" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="voice_pipeline" class="clip" data-composition-src="compositions/voice_pipeline.html" data-composition-id="voice_pipeline" data-start="10.750" data-duration="3.670" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="features_3d" class="clip" data-composition-src="compositions/features_3d.html" data-composition-id="features_3d" data-start="14.420" data-duration="6.780" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="style_flow" class="clip" data-composition-src="compositions/style_flow.html" data-composition-id="style_flow" data-start="21.200" data-duration="4.850" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="finale_3d" class="clip" data-composition-src="compositions/finale_3d.html" data-composition-id="finale_3d" data-start="26.050" data-duration="3.450" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="captions" class="clip" data-composition-src="compositions/captions.html" data-composition-id="captions" data-start="0.000" data-duration="{TOTAL_DUR:.3f}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index: 30"></div>
      <audio id="vo" class="clip" src="assets/voice_tight.wav" data-start="0" data-duration="28.605" data-track-index="20" data-volume="1.0"></audio>
      <audio id="bgm" class="clip" src="assets/music/ambient_bed.wav" data-start="0" data-duration="{TOTAL_DUR:.3f}" data-track-index="21" data-volume="0.20" data-fade-in="0.8" data-fade-out="1.4"></audio>
{sfx_tags}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }}).to({{}}, {{ duration: {TOTAL_DUR:.3f} }}, 0);
    </script>
  </body>
</html>
"""
(P / "index.html").write_text(index_html, encoding="utf8")
print(f"Generated 7 compositions + captions ({len(cap_data)} groups) + index.html")
