"""Build Vid-01 1080x1920 @ 30fps HyperFrames timeline, scenes, and word-level Hinglish captions."""
import html as H
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent
P = ROOT / "project"
COMP = P / "compositions"
COMP.mkdir(parents=True, exist_ok=True)

WORDS_DATA = json.loads((ROOT / "audio" / "words_tight.json").read_text(encoding="utf8"))
ALL_WORDS = [w for seg in WORDS_DATA for w in seg["words"]]
FONTS_CSS = (P / "assets" / "brand-fonts.css").read_text(encoding="utf8")

TOTAL_DUR = 29.50

BASE_VARS = """
:root {
  --bg-canvas: #09090B;
  --bg-frame: #111114;
  --bg-surface: #18181B;
  --bg-hover: #222227;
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
}
"""

COMMON_STAGE = """
* { margin: 0; padding: 0; box-sizing: border-box; }
#root {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: var(--bg-canvas);
  color: var(--text);
  font-family: var(--font-sans);
}
.bg-glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 80% 48% at 32% 24%, rgba(99, 102, 241, 0.22), transparent 65%),
    radial-gradient(ellipse 70% 42% at 72% 68%, rgba(34, 211, 238, 0.14), transparent 65%),
    #09090B;
}
.bg-grid {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image:
    linear-gradient(to right, rgba(39, 39, 42, 0.30) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(39, 39, 42, 0.30) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(ellipse 85% 65% at 50% 42%, #000 35%, transparent 95%);
  -webkit-mask-image: radial-gradient(ellipse 85% 65% at 50% 42%, #000 35%, transparent 95%);
}
.safe-stage {
  position: absolute;
  left: 136px;
  top: 296px;
  width: 736px;
  height: 760px;
  perspective: 1100px;
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 18px;
  border-radius: 999px;
  background: rgba(24, 24, 27, 0.94);
  border: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 28px;
  font-weight: 500;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--signal);
}
.eyebrow .dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--signal);
  box-shadow: 0 0 12px var(--signal);
}
.wave-row {
  display: flex;
  align-items: flex-end;
  gap: 7px;
  height: 44px;
  margin-top: 14px;
  padding: 0 4px;
}
.wbar {
  flex: 1;
  border-radius: 999px;
  background: linear-gradient(180deg, #22D3EE 0%, #6366F1 100%);
  transform-origin: bottom center;
}
"""


def wrap_scene(cid: str, dur: float, css: str, body: str, js: str) -> str:
    return f"""<template id="{cid}-template">
  <style>
{FONTS_CSS}
{BASE_VARS}
{COMMON_STAGE}
{css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="1080" data-height="1920" data-start="0" data-duration="{dur:.3f}">
    <div class="bg-glow" data-layout-ignore="true"></div>
    <div class="bg-grid" data-layout-ignore="true"></div>
{body}
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});
{js}
      window.__timelines = window.__timelines || {{}};
      window.__timelines["{cid}"] = tl;
    }})();
  </script>
</template>
"""


wave_heights = [16, 28, 38, 22, 34, 42, 26, 18, 36, 44, 30, 22, 40, 32, 18, 34, 38, 24, 30, 20, 36, 28, 18, 26]
wave_divs = "\n          ".join(f'<div class="wbar" style="height:{h}px"></div>' for h in wave_heights)

# ---------------------------------------------------------------------------
# SCENE 1: HOOK (0.00 - 3.55s)
# "Kya aap jaante ho? Kya AI aapki poori video edit kar sakta hai?"
# ---------------------------------------------------------------------------
hook_css = """
#hook-eyebrow { margin-bottom: 18px; }
#hook-head-box {
  position: relative;
  height: 170px;
  margin-bottom: 22px;
}
#hook-kicker {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 72px;
  line-height: 1.04;
  letter-spacing: -0.025em;
  color: var(--text);
}
#hook-title {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 62px;
  line-height: 1.06;
  letter-spacing: -0.025em;
  color: var(--text);
  opacity: 0;
}
.grad-ai {
  background: linear-gradient(135deg, #818CF8 0%, #22D3EE 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.tline-card {
  width: 100%;
  padding: 24px;
  border-radius: 20px;
  background: linear-gradient(180deg, rgba(24,24,27,0.96) 0%, rgba(17,17,20,0.98) 100%);
  border: 1px solid var(--border);
  box-shadow: 0 28px 72px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(99, 102, 241, 0.25);
  transform-style: preserve-3d;
}
.tl-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
}
.tl-head-title {
  font-family: var(--font-mono);
  font-size: 30px;
  color: var(--text-sec);
}
.tl-badge {
  padding: 6px 14px;
  border-radius: 8px;
  background: rgba(99, 102, 241, 0.25);
  border: 1px solid rgba(129, 140, 248, 0.55);
  font-family: var(--font-mono);
  font-size: 30px;
  color: #E0E7FF;
}
.tracks {
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
}
.track-row {
  display: flex;
  align-items: center;
  gap: 14px;
}
.track-lbl {
  width: 96px;
  font-family: var(--font-mono);
  font-size: 30px;
  color: var(--text-sec);
}
.track-lane {
  flex: 1;
  height: 54px;
  border-radius: 10px;
  background: #111114;
  border: 1px solid var(--border);
  padding: 5px;
  display: flex;
  gap: 6px;
  overflow: hidden;
}
.seg {
  height: 100%;
  border-radius: 6px;
  display: flex;
  align-items: center;
  padding: 0 12px;
  font-family: var(--font-mono);
  font-size: 30px;
  font-weight: 500;
  white-space: nowrap;
}
.seg-indigo { background: rgba(99, 102, 241, 0.34); border: 1px solid #818CF8; color: #F4F4F5; }
.seg-cyan { background: rgba(34, 211, 238, 0.22); border: 1px solid #22D3EE; color: #A5F3FC; }
.seg-ok { background: rgba(16, 185, 129, 0.22); border: 1px solid #34D399; color: #A7F3D0; }
.seg-slate { background: rgba(63, 63, 70, 0.45); border: 1px solid #52525B; color: #F4F4F5; }
#hook-playhead {
  position: absolute;
  top: -6px;
  bottom: -6px;
  left: 118px;
  width: 3px;
  background: var(--signal);
  box-shadow: 0 0 14px var(--signal);
}
"""

hook_body = f"""
    <div id="hook-stage" class="safe-stage clip" data-start="0" data-duration="3.55" data-track-index="0">
      <div id="hook-eyebrow" class="eyebrow"><span class="dot"></span>AI VIDEO ENGINE</div>
      <div id="hook-head-box">
        <div id="hook-kicker">KYA AAP<br/>JAANTE HO?</div>
        <div id="hook-title"><span class="grad-ai">AI</span> POORI VIDEO<br/>EDIT KAR SAKTA HAI?</div>
      </div>
      <div id="hook-card" class="tline-card">
        <div class="tl-head">
          <span class="tl-head-title">VID-01</span>
          <span id="hook-status" class="tl-badge">AUTO</span>
        </div>
        <div class="tracks">
          <div id="hook-playhead" data-layout-ignore="true"></div>
          <div id="tr-1" class="track-row">
            <div class="track-lbl">VID</div>
            <div class="track-lane">
              <div class="seg seg-indigo" style="width:46%">HOOK</div>
              <div class="seg seg-cyan" style="width:54%">PAYOFF</div>
            </div>
          </div>
          <div id="tr-2" class="track-row">
            <div class="track-lbl">TXT</div>
            <div class="track-lane">
              <div class="seg seg-cyan" style="width:100%">HINGLISH SYNC</div>
            </div>
          </div>
          <div id="tr-3" class="track-row">
            <div class="track-lbl">GFX</div>
            <div class="track-lane">
              <div class="seg seg-slate" style="width:48%">3D UI</div>
              <div class="seg seg-slate" style="width:52%">NODES</div>
            </div>
          </div>
          <div id="tr-4" class="track-row">
            <div class="track-lbl">SFX</div>
            <div class="track-lane">
              <div class="seg seg-ok" style="width:100%">-14 LUFS</div>
            </div>
          </div>
        </div>
        <div class="wave-row" data-layout-ignore="true">
          {wave_divs}
        </div>
      </div>
    </div>
"""

hook_js = """
      // Frame 0 crisp headline "KYA AAP JAANTE HO?" + 3D tilted timeline; smooth blur-swap at 1.15s
      tl.fromTo("#hook-card",
        { rotateX: 11, rotateY: -7, scale: 0.96, opacity: 1 },
        { rotateX: 1, rotateY: 0, scale: 1.0, duration: 1.8, ease: "power2.inOut" }, 0.05);
      tl.fromTo("#hook-playhead", { x: 0 }, { x: 460, duration: 2.9, ease: "none" }, 0.1);
      tl.fromTo(".wbar", { scaleY: 0.45 }, { scaleY: 1, stagger: 0.04, duration: 0.35, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0.0);

      tl.to("#hook-kicker", { opacity: 0, filter: "blur(8px)", duration: 0.14, ease: "power2.in", immediateRender: false }, 1.04);
      tl.fromTo("#hook-title",
        { opacity: 0, filter: "blur(8px)", y: 12 },
        { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.24, ease: "power4.out", immediateRender: false }, 1.14);
      tl.fromTo(["#tr-1", "#tr-2", "#tr-3", "#tr-4"],
        { opacity: 0.45, x: -12 },
        { opacity: 1, x: 0, stagger: 0.09, duration: 0.28, ease: "expo.out", immediateRender: false }, 1.35);

      tl.to("#hook-stage", { opacity: 0, scale: 1.05, filter: "blur(8px)", duration: 0.22, ease: "power3.in", immediateRender: false }, 3.33);
"""

# ---------------------------------------------------------------------------
# SCENE 2: DITCH OLD (3.55 - 7.68s, dur = 4.13s)
# "Bina Premiere Pro aur bina expensive video editing software ke,"
# ---------------------------------------------------------------------------
ditch_css = """
.ditch-stack {
  display: flex;
  flex-direction: column;
  gap: 28px;
}
.old-card {
  position: relative;
  padding: 30px;
  border-radius: 18px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  box-shadow: 0 24px 60px rgba(0,0,0,0.65);
  overflow: hidden;
}
.old-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
.app-id {
  display: flex;
  align-items: center;
  gap: 16px;
}
.app-icon {
  width: 64px;
  height: 64px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 30px;
}
.pr-icon { background: #1E1B4B; border: 1px solid #818CF8; color: #E0E7FF; }
.sw-icon { background: #3B121D; border: 1px solid #FB7185; color: #FFE4E6; }
.app-name {
  font-family: var(--font-display);
  font-size: 38px;
  font-weight: 700;
  color: var(--text);
}
.app-sub {
  font-family: var(--font-mono);
  font-size: 30px;
  color: var(--text-sec);
}
.badge-err {
  padding: 8px 14px;
  border-radius: 10px;
  background: rgba(244, 63, 94, 0.20);
  border: 1px solid var(--err);
  font-family: var(--font-mono);
  font-size: 30px;
  font-weight: 600;
  color: #FFE4E6;
}
.badge-ok {
  padding: 8px 14px;
  border-radius: 10px;
  background: rgba(16, 185, 129, 0.20);
  border: 1px solid var(--ok);
  font-family: var(--font-mono);
  font-size: 30px;
  font-weight: 600;
  color: #D1FAE5;
}
.nle-bars {
  display: grid;
  grid-template-columns: 2fr 1fr 3fr;
  gap: 10px;
  margin-top: 10px;
}
.nle-b {
  height: 22px;
  border-radius: 6px;
  background: #27272A;
}
.price-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 10px;
}
.price-val {
  font-family: var(--font-mono);
  font-size: 40px;
  font-weight: 600;
  color: var(--text);
  position: relative;
}
.strike-bar {
  position: absolute;
  left: -4px;
  right: -4px;
  top: 50%;
  height: 4px;
  background: var(--err);
  border-radius: 99px;
  transform-origin: left center;
}
.slash-line {
  height: 5px;
  margin-top: 16px;
  border-radius: 99px;
  background: linear-gradient(90deg, var(--err), #FDA4AF);
  box-shadow: 0 0 16px rgba(244, 63, 94, 0.6);
  transform-origin: left center;
}
"""

ditch_body = """
    <div id="ditch-stage" class="safe-stage clip" data-start="0" data-duration="4.13" data-track-index="0">
      <div id="ditch-eyebrow" class="eyebrow" style="margin-bottom:26px; color:#FFE4E6; border-color:rgba(251,113,133,0.55)"><span class="dot" style="background:#FB7185; box-shadow:0 0 12px #FB7185"></span>NO BLOAT WORKFLOW</div>
      <div class="ditch-stack">
        <div id="card-pr" class="old-card">
          <div class="old-top">
            <div class="app-id">
              <div class="app-icon pr-icon">Pr</div>
              <div class="app-name">Premiere Pro</div>
            </div>
            <div id="pr-badge" class="badge-err">SKIP</div>
          </div>
          <div class="app-sub">MANUAL CUTS</div>
          <div class="nle-bars" data-layout-ignore="true">
            <div class="nle-b" style="background:#3F3F46"></div>
            <div class="nle-b"></div>
            <div class="nle-b" style="background:#3F3F46"></div>
          </div>
          <div id="pr-slash" class="slash-line" data-layout-ignore="true"></div>
        </div>

        <div id="card-sw" class="old-card">
          <div class="old-top">
            <div class="app-id">
              <div class="app-icon sw-icon">$$</div>
              <div class="app-name">Paid Suites</div>
            </div>
            <div id="sw-badge" class="badge-ok">$0</div>
          </div>
          <div class="price-row">
            <div class="price-val">$59/mo<span id="sw-strike" class="strike-bar" data-layout-ignore="true"></span></div>
            <div class="app-sub">LOCAL AI</div>
          </div>
        </div>
      </div>
    </div>
"""

ditch_js = """
      tl.fromTo("#card-pr",
        { opacity: 0, x: -60, rotateY: 16 },
        { opacity: 1, x: 0, rotateY: 0, duration: 0.36, ease: "expo.out" }, 0.04);
      tl.fromTo("#pr-slash", { scaleX: 0 }, { scaleX: 1, duration: 0.24, ease: "power3.out" }, 0.48);
      tl.fromTo("#pr-badge", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.2, ease: "back.out(1.6)" }, 0.56);
      tl.to("#card-pr", { scale: 0.96, opacity: 0.55, rotateX: 6, duration: 0.35, ease: "power2.out" }, 1.25);

      tl.fromTo("#card-sw",
        { opacity: 0, rotateX: -22, y: 40 },
        { opacity: 1, rotateX: 0, y: 0, duration: 0.42, ease: "expo.out" }, 1.38);
      tl.fromTo("#sw-strike", { scaleX: 0 }, { scaleX: 1, duration: 0.26, ease: "power3.out" }, 1.95);
      tl.fromTo("#sw-badge", { opacity: 0, scale: 0.75 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(1.5)" }, 2.10);

      tl.to("#ditch-stage", { opacity: 0, scale: 0.92, filter: "blur(8px)", duration: 0.22, ease: "power3.in", immediateRender: false }, 3.91);
"""

# ---------------------------------------------------------------------------
# SCENE 3: PIPELINE (7.68 - 14.42s, dur = 6.74s)
# ---------------------------------------------------------------------------
pipe_css = """
.pipe-wrap {
  display: flex;
  flex-direction: column;
  align-items: stretch;
}
.pnode {
  padding: 22px 26px;
  border-radius: 18px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  box-shadow: 0 20px 52px rgba(0,0,0,0.62);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pnode.active-indigo { border-color: var(--accent); box-shadow: 0 0 36px rgba(99, 102, 241, 0.24), 0 20px 52px rgba(0,0,0,0.62); }
.pnode.active-cyan { border-color: var(--signal); box-shadow: 0 0 36px rgba(34, 211, 238, 0.20), 0 20px 52px rgba(0,0,0,0.62); }
.pnode.active-ok { border-color: var(--ok); box-shadow: 0 0 36px rgba(16, 185, 129, 0.20), 0 20px 52px rgba(0,0,0,0.62); }
.p-left { display: flex; flex-direction: column; gap: 6px; }
.p-tag {
  font-family: var(--font-mono);
  font-size: 28px;
  color: var(--signal);
}
.p-title {
  font-family: var(--font-display);
  font-size: 38px;
  font-weight: 700;
  color: var(--text);
}
.p-pill {
  padding: 8px 14px;
  border-radius: 10px;
  background: #111114;
  border: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 28px;
  color: var(--text);
}
.conn {
  position: relative;
  height: 54px;
  margin-left: 44px;
  display: flex;
  align-items: center;
}
.conn-line {
  width: 4px;
  height: 100%;
  background: var(--border);
  position: relative;
  overflow: hidden;
}
.conn-fill {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, var(--accent), var(--signal));
  transform-origin: top center;
}
.conn-chip {
  margin-left: 18px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.16);
  border: 1px solid rgba(34, 211, 238, 0.50);
  font-family: var(--font-mono);
  font-size: 28px;
  color: #A5F3FC;
}
"""

pipe_body = """
    <div id="pipe-stage" class="safe-stage clip" data-start="0" data-duration="6.74" data-track-index="0">
      <div id="pipe-eyebrow" class="eyebrow" style="margin-bottom:24px"><span class="dot"></span>AI EDIT PIPELINE</div>
      <div class="pipe-wrap">
        <div id="pnode-1" class="pnode active-indigo">
          <div class="p-left">
            <div class="p-tag">01 // AGENT</div>
            <div class="p-title">Google Antigravity</div>
          </div>
          <div class="p-pill">PLAN</div>
        </div>

        <div class="conn">
          <div class="conn-line" data-layout-ignore="true"><div id="cfill-1" class="conn-fill"></div></div>
          <div id="cchip-1" class="conn-chip">HTML + GSAP</div>
        </div>

        <div id="pnode-2" class="pnode active-cyan">
          <div class="p-left">
            <div class="p-tag">02 // RENDER</div>
            <div class="p-title">HyperFrames</div>
          </div>
          <div class="p-pill">30 FPS</div>
        </div>

        <div class="conn">
          <div class="conn-line" data-layout-ignore="true"><div id="cfill-2" class="conn-fill"></div></div>
          <div id="cchip-2" class="conn-chip">voice.mp3 → 9:16</div>
        </div>

        <div id="pnode-3" class="pnode active-ok">
          <div class="p-left">
            <div class="p-tag" style="color:#34D399">03 // MASTER</div>
            <div class="p-title">Pro Video</div>
          </div>
          <div class="p-pill" style="border-color:#34D399; color:#D1FAE5">READY</div>
        </div>
      </div>
    </div>
"""

pipe_js = """
      tl.fromTo("#pnode-1", { opacity: 0, y: 24, rotateX: 12 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.40, ease: "expo.out" }, 0.08);
      tl.fromTo("#cfill-1", { scaleY: 0 }, { scaleY: 1, duration: 0.28, ease: "power2.out" }, 1.25);
      tl.fromTo("#cchip-1", { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.22, ease: "power3.out" }, 1.35);
      tl.fromTo("#pnode-2", { opacity: 0, y: 24, rotateX: 12 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.40, ease: "expo.out" }, 1.50);

      tl.fromTo("#cfill-2", { scaleY: 0 }, { scaleY: 1, duration: 0.30, ease: "power2.out" }, 3.25);
      tl.fromTo("#cchip-2", { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.26, ease: "expo.out" }, 3.40);
      tl.fromTo("#pnode-3", { opacity: 0, scale: 0.92, y: 20 }, { opacity: 1, scale: 1.0, y: 0, duration: 0.45, ease: "expo.out" }, 4.55);

      tl.to("#pipe-stage", { opacity: 0, scale: 1.08, filter: "blur(8px)", duration: 0.22, ease: "power3.in", immediateRender: false }, 6.52);
"""

# ---------------------------------------------------------------------------
# SCENE 4: FEATURES BENTO (14.42 - 21.20s, dur = 6.78s)
# ---------------------------------------------------------------------------
feat_css = """
.bento-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}
.bcard {
  height: 270px;
  padding: 22px;
  border-radius: 18px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  box-shadow: 0 20px 48px rgba(0,0,0,0.6);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  overflow: hidden;
}
.b-num {
  font-family: var(--font-mono);
  font-size: 28px;
  color: var(--signal);
}
.b-title {
  font-family: var(--font-display);
  font-size: 34px;
  font-weight: 700;
  line-height: 1.12;
  color: var(--text);
}
.demo-cap {
  padding: 10px 14px;
  border-radius: 10px;
  background: #111114;
  border: 1px solid var(--border);
  font-family: var(--font-sans);
  font-size: 28px;
  font-weight: 600;
  display: flex;
  gap: 8px;
}
.demo-ease {
  height: 52px;
  border-radius: 10px;
  background: #111114;
  border: 1px solid var(--border);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  padding: 0 12px;
}
.ease-pill {
  width: 72px;
  height: 28px;
  border-radius: 8px;
  background: linear-gradient(90deg, #6366F1, #22D3EE);
}
.demo-orbit {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
.geo-box {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  border: 2px solid var(--signal);
  background: rgba(34, 211, 238, 0.14);
}
.geo-ring {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 2px solid var(--accent-light);
  background: rgba(99, 102, 241, 0.16);
}
.eq-wrap {
  height: 52px;
  display: flex;
  align-items: flex-end;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 10px;
  background: #111114;
  border: 1px solid var(--border);
}
.eqb {
  flex: 1;
  border-radius: 99px;
  background: var(--signal);
  transform-origin: bottom center;
}
#feat-banner {
  margin-top: 20px;
  padding: 16px 22px;
  border-radius: 14px;
  background: linear-gradient(90deg, rgba(99,102,241,0.24), rgba(34,211,238,0.18));
  border: 1px solid rgba(129,140,248,0.6);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 28px;
  font-weight: 600;
  color: var(--text);
}
"""

feat_body = """
    <div id="feat-stage" class="safe-stage clip" data-start="0" data-duration="6.78" data-track-index="0">
      <div id="feat-eyebrow" class="eyebrow" style="margin-bottom:20px"><span class="dot"></span>BUILT-IN TOOLKIT</div>
      <div class="bento-grid">
        <div id="b-1" class="bcard">
          <div><div class="b-num">01 //</div><div class="b-title">Captions</div></div>
          <div class="demo-cap"><span>WORD</span><span id="dc-hi" style="color:#22D3EE">SYNC</span></div>
        </div>
        <div id="b-2" class="bcard">
          <div><div class="b-num">02 //</div><div class="b-title">Transitions</div></div>
          <div class="demo-ease" data-layout-ignore="true"><div id="ease-mover" class="ease-pill"></div></div>
        </div>
        <div id="b-3" class="bcard">
          <div><div class="b-num">03 //</div><div class="b-title">3D Motion</div></div>
          <div class="demo-orbit" data-layout-ignore="true">
            <div id="geo-box" class="geo-box"></div>
            <div id="geo-ring" class="geo-ring"></div>
          </div>
        </div>
        <div id="b-4" class="bcard">
          <div><div class="b-num">04 //</div><div class="b-title">Sound FX</div></div>
          <div class="eq-wrap" data-layout-ignore="true">
            <div class="eqb" style="height:22px"></div>
            <div class="eqb" style="height:34px"></div>
            <div class="eqb" style="height:18px"></div>
            <div class="eqb" style="height:30px"></div>
            <div class="eqb" style="height:26px"></div>
            <div class="eqb" style="height:32px"></div>
          </div>
        </div>
      </div>
      <div id="feat-banner">
        <span>SAB KUCH AI SE</span>
        <span style="color:#67E8F9">AUTO</span>
      </div>
    </div>
"""

feat_js = """
      tl.fromTo("#b-1", { opacity: 0, scale: 0.92, y: 18 }, { opacity: 1, scale: 1, y: 0, duration: 0.32, ease: "expo.out" }, 0.08);
      tl.fromTo("#dc-hi", { opacity: 0.4, scale: 0.92 }, { opacity: 1, scale: 1.06, duration: 0.25, yoyo: true, repeat: 2, ease: "power2.out" }, 0.45);

      tl.fromTo("#b-2", { opacity: 0, scale: 0.92, x: 22 }, { opacity: 1, scale: 1, x: 0, duration: 0.32, ease: "expo.out" }, 1.65);
      tl.fromTo("#ease-mover", { x: 0 }, { x: 195, duration: 0.8, ease: "expo.out" }, 1.90);

      tl.fromTo("#b-3", { opacity: 0, rotateY: -18 }, { opacity: 1, rotateY: 0, duration: 0.36, ease: "expo.out" }, 2.85);
      tl.fromTo("#geo-box", { rotate: 0, scale: 0.85 }, { rotate: 45, scale: 1.05, duration: 1.2, ease: "power2.inOut" }, 3.0);
      tl.fromTo("#geo-ring", { scale: 0.8 }, { scale: 1.12, duration: 0.9, ease: "expo.out" }, 3.1);

      tl.fromTo("#b-4", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.34, ease: "expo.out" }, 4.12);
      tl.fromTo(".eqb", { scaleY: 0.3 }, { scaleY: 1, stagger: 0.06, duration: 0.3, yoyo: true, repeat: 4, ease: "sine.inOut" }, 4.25);

      tl.fromTo("#feat-banner", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.34, ease: "expo.out" }, 5.22);

      tl.to("#feat-stage", { opacity: 0, x: -55, filter: "blur(8px)", duration: 0.20, ease: "power3.in", immediateRender: false }, 6.58);
"""

# ---------------------------------------------------------------------------
# SCENE 5: WORKFLOW INPUT (21.20 - 26.05s, dur = 4.85s)
# Compact vertical cards sitting cleanly between y=296 and y=930 (well clear of captions at y=1094)
# ---------------------------------------------------------------------------
wf_css = """
.wf-stack {
  display: flex;
  flex-direction: column;
  gap: 22px;
}
.drop-card {
  padding: 24px 26px;
  border-radius: 18px;
  background: var(--bg-surface);
  border: 1.5px dashed rgba(99, 102, 241, 0.75);
  box-shadow: 0 24px 60px rgba(0,0,0,0.65);
}
.drop-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
.file-chip {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 18px;
  border-radius: 12px;
  background: #111114;
  border: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 28px;
  color: var(--text);
}
.wf-badge-ok {
  padding: 8px 14px;
  border-radius: 10px;
  background: rgba(16, 185, 129, 0.20);
  border: 1px solid var(--ok);
  font-family: var(--font-mono);
  font-size: 28px;
  color: #D1FAE5;
}
.wf-wave {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  height: 52px;
}
.wfbar {
  flex: 1;
  border-radius: 999px;
  background: linear-gradient(180deg, #22D3EE 0%, #6366F1 100%);
  transform-origin: bottom center;
}
.prompt-card {
  padding: 24px 26px;
  border-radius: 18px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  box-shadow: 0 24px 60px rgba(0,0,0,0.65);
}
.prompt-lbl {
  font-family: var(--font-mono);
  font-size: 28px;
  color: var(--text-sec);
  margin-bottom: 10px;
}
.prompt-box {
  padding: 14px 18px;
  border-radius: 12px;
  background: #111114;
  border: 1px solid var(--accent);
  font-family: var(--font-sans);
  font-size: 30px;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 14px;
}
.style-pills {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.spill {
  padding: 8px 16px;
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.16);
  border: 1px solid rgba(34, 211, 238, 0.55);
  font-family: var(--font-mono);
  font-size: 28px;
  color: #A5F3FC;
}
"""

wf_bars = "\n            ".join(f'<div class="wfbar" style="height:{min(50, h+8)}px"></div>' for h in wave_heights[:18])
wf_body = f"""
    <div id="wf-stage" class="safe-stage clip" data-start="0" data-duration="4.85" data-track-index="0">
      <div id="wf-eyebrow" class="eyebrow" style="margin-bottom:20px"><span class="dot"></span>2-STEP WORKFLOW</div>
      <div class="wf-stack">
        <div id="wf-audio" class="drop-card">
          <div class="drop-row">
            <div class="file-chip"><span style="color:#22D3EE">&#9654;</span> voice.mp3</div>
            <div id="wf-ok" class="wf-badge-ok">READY</div>
          </div>
          <div class="wf-wave" data-layout-ignore="true">
            {wf_bars}
          </div>
        </div>

        <div id="wf-prompt" class="prompt-card">
          <div class="prompt-lbl">STYLE</div>
          <div class="prompt-box">"Dark Tech · 9:16 Reel"</div>
          <div class="style-pills">
            <div id="sp-1" class="spill">3D</div>
            <div id="sp-2" class="spill">Hinglish</div>
            <div id="sp-3" class="spill">30 FPS</div>
          </div>
        </div>
      </div>
    </div>
"""

wf_js = """
      tl.fromTo("#wf-audio", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.36, ease: "expo.out" }, 0.06);
      tl.fromTo(".wfbar", { scaleY: 0.25 }, { scaleY: 1, stagger: 0.03, duration: 0.4, ease: "expo.out" }, 0.35);
      tl.fromTo("#wf-ok", { opacity: 0, scale: 0.75 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(1.6)" }, 0.90);

      tl.fromTo("#wf-prompt", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.38, ease: "expo.out" }, 2.10);
      tl.fromTo(["#sp-1", "#sp-2", "#sp-3"], { opacity: 0, y: 10, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, stagger: 0.14, duration: 0.26, ease: "expo.out" }, 2.75);

      tl.to("#wf-stage", { opacity: 0, scale: 0.93, filter: "blur(8px)", duration: 0.20, ease: "power3.in", immediateRender: false }, 4.65);
"""

# ---------------------------------------------------------------------------
# SCENE 6: PAYOFF FINALE (26.05 - 29.50s, dur = 3.45s)
# ---------------------------------------------------------------------------
fin_css = """
.fin-wrap {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 24px;
}
#fin-hero {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 86px;
  line-height: 1.0;
  letter-spacing: -0.03em;
}
.fin-grad {
  background: linear-gradient(135deg, #818CF8 0%, #22D3EE 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.fin-sub {
  padding: 14px 20px;
  border-radius: 12px;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 28px;
  color: var(--text-sec);
}
"""

fin_body = """
    <div id="fin-stage" class="safe-stage clip" data-start="0" data-duration="3.45" data-track-index="0">
      <div class="fin-wrap">
        <div id="fin-eyebrow" class="eyebrow"><span class="dot"></span>YAHI HAI</div>
        <div id="fin-hero">
          <div id="fh-1" class="fin-grad">AI POWERED</div>
          <div id="fh-2">VIDEO<br/>EDITING</div>
        </div>
        <div id="fin-sub" class="fin-sub">ANTIGRAVITY &times; HYPERFRAMES</div>
      </div>
    </div>
"""

fin_js = """
      tl.fromTo("#fin-eyebrow", { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.24, ease: "power4.out" }, 0.04);
      tl.fromTo("#fh-1", { opacity: 0, filter: "blur(10px)", y: 18 }, { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.36, ease: "expo.out" }, 0.58);
      tl.fromTo("#fh-2", { opacity: 0, filter: "blur(10px)", y: 18 }, { opacity: 1, filter: "blur(0px)", y: 0, duration: 0.36, ease: "expo.out" }, 0.78);
      tl.fromTo("#fin-sub", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.32, ease: "expo.out" }, 1.15);
"""

# ---------------------------------------------------------------------------
# CAPTIONS COMPOSITION (0.00 - 29.50s, data-track-kind="captions")
# Centered cleanly on the exact same 736px axis (left 136px, width 736px -> x: 136..872, inside Reels & Shorts safe zone!)
# ---------------------------------------------------------------------------
groups = []
cur = []
for w in ALL_WORDS:
    gap = (w["s"] - cur[-1]["e"]) if cur else 0.0
    next_len = len(" ".join(x["w"] for x in cur) + " " + w["w"]) if cur else len(w["w"])
    is_short_end = w["w"][-1] in ".?!," and len(w["w"]) <= 6 and len(cur) <= 3 and next_len <= 28
    if cur and not is_short_end and (len(cur) >= 3 or next_len > 24 or gap >= 0.24):
        groups.append(cur)
        cur = []
    cur.append(w)
    if w["w"][-1] in ".?!,":
        groups.append(cur)
        cur = []
if cur:
    groups.append(cur)

cap_divs = []
cap_js_lines = []
for gi, g in enumerate(groups):
    g_start = max(0.02, round(g[0]["s"] - 0.03, 3))
    nxt_start = groups[gi + 1][0]["s"] - 0.03 if gi + 1 < len(groups) else g[-1]["e"] + 0.45
    g_end = round(min(nxt_start, g[-1]["e"] + 0.28), 3)
    if g_end <= g_start + 0.16:
        g_end = round(g_start + 0.18, 3)

    spans = []
    for wi, w in enumerate(g):
        spans.append(f'<span id="cw-{gi}-{wi}" class="cw">{H.escape(w["w"])}</span>')
    cap_divs.append(f'<div id="cg-{gi}" class="cap-group"><div class="cap-pill">{" ".join(spans)}</div></div>')

    cap_js_lines.append(f'      tl.set("#cg-{gi}", {{ opacity: 0, visibility: "hidden" }}, 0);')
    cap_js_lines.append(f'      tl.set("#cg-{gi}", {{ visibility: "visible" }}, {g_start:.3f});')
    cap_js_lines.append(f'      tl.fromTo("#cg-{gi}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.08, ease: "power2.out" }}, {g_start:.3f});')
    for wi, w in enumerate(g):
        ws = max(g_start, round(w["s"], 3))
        we = min(g_end - 0.04, round(w["e"], 3))
        if we <= ws + 0.05:
            we = round(ws + 0.055, 3)
        in_dur = round(min(0.045, (we - ws) * 0.45), 3)
        out_at = round(max(ws + in_dur + 0.005, we), 3)
        cap_js_lines.append(f'      tl.to("#cw-{gi}-{wi}", {{ color: "#22D3EE", scale: 1.04, duration: {in_dur:.3f}, ease: "power2.out" }}, {ws:.3f});')
        cap_js_lines.append(f'      tl.to("#cw-{gi}-{wi}", {{ color: "#A1A1AA", scale: 1.0, duration: 0.06, ease: "power2.out" }}, {out_at:.3f});')
    exit_at = max(g_start + 0.08, round(g_end - 0.10, 3))
    cap_js_lines.append(f'      tl.to("#cg-{gi}", {{ opacity: 0, duration: 0.09, ease: "power2.in" }}, {exit_at:.3f});')
    cap_js_lines.append(f'      tl.set("#cg-{gi}", {{ opacity: 0, visibility: "hidden" }}, {g_end:.3f});')

cap_css = """
#root {
  position: absolute;
  inset: 0;
  overflow: visible;
  background: transparent;
}
.cap-stage {
  position: absolute;
  left: 136px;
  width: 736px;
  top: 1094px;
  height: 138px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
}
.cap-group {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: visible;
  opacity: 0;
  visibility: hidden;
}
.cap-pill {
  display: inline-flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 12px;
  padding: 14px 24px;
  border-radius: 14px;
  background: rgba(24, 24, 27, 0.90);
  border: 1px solid #27272A;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
  overflow: visible;
}
.cw {
  display: inline-block;
  font-family: var(--font-sans);
  font-weight: 600;
  font-size: 34px;
  line-height: 1.25;
  color: #F4F4F5;
  letter-spacing: -0.01em;
}
"""

captions_html = f"""<template id="captions-template">
  <style>
{FONTS_CSS}
{BASE_VARS}
{cap_css}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920" data-start="0" data-duration="{TOTAL_DUR:.3f}">
    <div id="cap-stage" class="cap-stage clip" data-start="0" data-duration="{TOTAL_DUR:.3f}" data-track-index="0">
      {chr(10).join("      " + d for d in cap_divs)}
    </div>
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true }});
{chr(10).join(cap_js_lines)}
      window.__timelines = window.__timelines || {{}};
      window.__timelines["captions"] = tl;
    }})();
  </script>
</template>
"""

(COMP / "hook.html").write_text(wrap_scene("hook", 3.55, hook_css, hook_body, hook_js), encoding="utf8")
(COMP / "ditch_old.html").write_text(wrap_scene("ditch_old", 4.13, ditch_css, ditch_body, ditch_js), encoding="utf8")
(COMP / "pipeline.html").write_text(wrap_scene("pipeline", 6.74, pipe_css, pipe_body, pipe_js), encoding="utf8")
(COMP / "features.html").write_text(wrap_scene("features", 6.78, feat_css, feat_body, feat_js), encoding="utf8")
(COMP / "workflow.html").write_text(wrap_scene("workflow", 4.85, wf_css, wf_body, wf_js), encoding="utf8")
(COMP / "finale.html").write_text(wrap_scene("finale", 3.45, fin_css, fin_body, fin_js), encoding="utf8")
(COMP / "captions.html").write_text(captions_html, encoding="utf8")

sfx_events = [
    ("sfx0", "assets/sfx/whoosh.wav", 0.02, 0.28, 0.16),
    ("sfx1", "assets/sfx/pop.wav",    1.36, 0.11, 0.18),
    ("sfx2", "assets/sfx/whoosh.wav", 3.56, 0.28, 0.16),
    ("sfx3", "assets/sfx/click.wav",  4.04, 0.05, 0.20),
    ("sfx4", "assets/sfx/pop.wav",    5.50, 0.11, 0.18),
    ("sfx5", "assets/sfx/whoosh.wav", 7.70, 0.28, 0.16),
    ("sfx6", "assets/sfx/pop.wav",    9.22, 0.11, 0.18),
    ("sfx7", "assets/sfx/ding.wav",   12.30, 0.55, 0.16),
    ("sfx8", "assets/sfx/pop.wav",    14.52, 0.11, 0.16),
    ("sfx9", "assets/sfx/pop.wav",    16.08, 0.11, 0.16),
    ("sfx10", "assets/sfx/pop.wav",   17.28, 0.11, 0.16),
    ("sfx11", "assets/sfx/pop.wav",   18.56, 0.11, 0.16),
    ("sfx12", "assets/sfx/click.wav", 19.66, 0.05, 0.20),
    ("sfx13", "assets/sfx/click.wav", 22.12, 0.05, 0.20),
    ("sfx14", "assets/sfx/pop.wav",   23.95, 0.11, 0.18),
    ("sfx15", "assets/sfx/whoosh.wav",26.06, 0.28, 0.16),
    ("sfx16", "assets/sfx/ding.wav",  26.66, 0.55, 0.18),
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
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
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
      <div id="pipeline" class="clip" data-composition-src="compositions/pipeline.html" data-composition-id="pipeline" data-start="7.680" data-duration="6.740" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="features" class="clip" data-composition-src="compositions/features.html" data-composition-id="features" data-start="14.420" data-duration="6.780" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="workflow" class="clip" data-composition-src="compositions/workflow.html" data-composition-id="workflow" data-start="21.200" data-duration="4.850" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="finale" class="clip" data-composition-src="compositions/finale.html" data-composition-id="finale" data-start="26.050" data-duration="3.450" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>
      <div id="captions" class="clip" data-composition-src="compositions/captions.html" data-composition-id="captions" data-start="0.000" data-duration="{TOTAL_DUR:.3f}" data-track-index="2" data-track-kind="captions" data-width="1080" data-height="1920" style="z-index: 20"></div>
      <audio id="vo" class="clip" src="assets/voice_tight.wav" data-start="0" data-duration="28.600" data-track-index="20" data-volume="1.0"></audio>
      <audio id="bgm" class="clip" src="assets/music/ambient_bed.wav" data-start="0" data-duration="{TOTAL_DUR:.3f}" data-track-index="21" data-volume="0.22" data-fade-in="0.8" data-fade-out="1.4"></audio>
{sfx_tags}
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
"""

(P / "index.html").write_text(index_html, encoding="utf8")
print(f"Rebuilt 6 scenes + captions ({len(groups)} groups, {len(ALL_WORDS)} words), total {TOTAL_DUR}s")
