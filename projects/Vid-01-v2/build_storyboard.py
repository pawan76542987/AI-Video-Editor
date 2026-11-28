"""Compose a branded 4x2 annotated visual storyboard from captured hero frames."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
SCENES_DIR = ROOT / "storyboard" / "scenes"
OUT = ROOT / "storyboard" / "storyboard.jpg"

FONT_BOLD = ROOT / "project" / "assets" / "fonts" / "spacegrotesk-700.ttf"
FONT_MED = ROOT / "project" / "assets" / "fonts" / "inter-600.ttf"
FONT_MONO = ROOT / "project" / "assets" / "fonts" / "jetbrainsmono-600.ttf"

def load_font(path: Path, size: int):
    try:
        return ImageFont.truetype(str(path), size)
    except Exception:
        return ImageFont.load_default()

f_h1 = load_font(FONT_BOLD, 34)
f_sub = load_font(FONT_MED, 18)
f_badge = load_font(FONT_MONO, 16)
f_title = load_font(FONT_BOLD, 22)
f_vo = load_font(FONT_MED, 16)
f_tag = load_font(FONT_MONO, 14)

PANELS = [
    ("frame-00-at-2.05s.png", "01 // AI PROCESSOR HOOK", "0.00 - 3.55s", "Kya aap jaante ho? Kya AI aapki poori video edit kar sakta hai?", "Three.js Core + 5 Shader Panels"),
    ("frame-01-at-4.35s.png", "02A // MANUAL NLE COMPLEXITY", "3.55 - 5.45s", "Bina Premiere Pro aur bina expensive video editing...", "Three.js 6-Track NLE + 3 Panels"),
    ("frame-02-at-6.65s.png", "02B // $0 AI ENGINE MORPH", "5.45 - 7.68s", "...software ke, 1-pass automated render", "Scan Morph + Orbital Shader Ring"),
    ("frame-03-at-9.55s.png", "03 // EXPLODED TECH STACK", "7.68 - 10.75s", "Google Antigravity aur HyperFrames ki madad se aap", "4-Tier Iso Stack + Glowing Beams"),
    ("frame-04-at-13.75s.png", "04 // 6-STAGE VOICE PIPELINE", "10.75 - 14.42s", "apni voice recording ko ek professional video mein convert...", "MotionPath + Lottie + 3D EQ + Arcs"),
    ("frame-05-at-18.85s.png", "05 // ISOMETRIC 3D UI SUITE", "14.42 - 21.20s", "Automatic captions, transitions, motion graphics, sound effects", "Ortho Iso Cards + Live Textures"),
    ("frame-06-at-24.45s.png", "05B // STYLE & AUDIO FLOW", "21.20 - 26.05s", "Aapko bas apni audio deni hai aur style batana hai.", "3D Waveforms + Conduits + Carousel"),
    ("frame-07-at-28.4s.png", "06 // FINAL 3D ASSEMBLY", "26.05 - 29.50s", "Yahi hai AI powered video editing.", "4 Docking Chips + Halo + Glass Frame"),
]

COLS, ROWS = 4, 2
PAD = 36
GAP = 24
HEADER_H = 112
CARD_W = 460
IMG_W = 420
IMG_H = int(IMG_W * 1920 / 1080)  # 746 px
CARD_PAD = 20
META_H = 152
CARD_H = CARD_PAD + IMG_H + META_H + CARD_PAD

W = PAD * 2 + COLS * CARD_W + (COLS - 1) * GAP
H = HEADER_H + ROWS * CARD_H + (ROWS - 1) * GAP + PAD

canvas = Image.new("RGB", (W, H), "#09090B")
draw = ImageDraw.Draw(canvas)

# Header bar
draw.text((PAD, 28), "VID-01-V2 // 3D MOTION GRAPHICS STORYBOARD", fill="#F4F4F5", font=f_h1)
draw.text((PAD, 72), "1080 x 1920 @ 30fps  |  29.500s  |  6+ Three.js 3D Sequences  |  3 Animated Technical Diagrams  |  Dark Precision Tech", fill="#22D3EE", font=f_sub)
draw.line([(PAD, HEADER_H - 12), (W - PAD, HEADER_H - 12)], fill="#27272A", width=2)

for idx, (fname, title, tc, vo, tech) in enumerate(PANELS):
    r, c = divmod(idx, COLS)
    x0 = PAD + c * (CARD_W + GAP)
    y0 = HEADER_H + r * (CARD_H + GAP)
    draw.rounded_rectangle([x0, y0, x0 + CARD_W, y0 + CARD_H], radius=16, fill="#111114", outline="#27272A", width=2)

    img_path = SCENES_DIR / fname
    im = Image.open(img_path).convert("RGB").resize((IMG_W, IMG_H), Image.Resampling.LANCZOS)
    canvas.paste(im, (x0 + CARD_PAD, y0 + CARD_PAD))
    draw.rectangle([x0 + CARD_PAD, y0 + CARD_PAD, x0 + CARD_PAD + IMG_W, y0 + CARD_PAD + IMG_H], outline="#27272A", width=1)

    ty = y0 + CARD_PAD + IMG_H + 14
    draw.text((x0 + CARD_PAD, ty), title, fill="#F4F4F5", font=f_title)
    draw.text((x0 + CARD_PAD, ty + 30), tc, fill="#22D3EE", font=f_badge)

    # Wrap VO concisely across 2 lines
    words = vo.split()
    l1, l2 = "", ""
    for w in words:
        if len(l1) + len(w) + 1 <= 46:
            l1 = (l1 + " " + w).strip()
        else:
            l2 = (l2 + " " + w).strip()
    if l2:
        draw.text((x0 + CARD_PAD, ty + 56), f'"{l1}', fill="#D4D4D8", font=f_vo)
        draw.text((x0 + CARD_PAD, ty + 78), f'{l2}"', fill="#D4D4D8", font=f_vo)
    else:
        draw.text((x0 + CARD_PAD, ty + 56), f'"{l1}"', fill="#D4D4D8", font=f_vo)

    # Tech pill
    draw.rounded_rectangle([x0 + CARD_PAD, y0 + CARD_H - 42, x0 + CARD_W - CARD_PAD, y0 + CARD_H - 14], radius=8, fill="#18181B", outline="#27272A", width=1)
    draw.text((x0 + CARD_PAD + 10, y0 + CARD_H - 36), tech, fill="#818CF8", font=f_tag)

canvas.save(OUT, "JPEG", quality=92)
print(f"Saved {OUT} ({W}x{H})")
