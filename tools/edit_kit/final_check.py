"""Final check on a rendered video: verifies multilingual (Hindi / Hinglish / English) word clarity,
technical-term normalization, caption-to-audio timing alignment, and loudness.

Usage:
  .venv/bin/python tools/edit_kit/final_check.py <video folder> <render.mp4> [--lang auto|en|hi|hinglish] [--model auto|small|base]
"""
import argparse
import difflib
import json
import pathlib
import re
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

TOOLS_DIR = pathlib.Path(__file__).resolve().parents[1]
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from text_norm import (
    HINGLISH_STYLE_SEED,
    TECH_GLOSSARY_SEED,
    apple_silicon_whisper_model,
    detect_script_lang,
    normalize_stream_for_verification,
)


def main():
    p = argparse.ArgumentParser(description="Verify spoken intelligibility, Hinglish/tech caption sync, and loudness.")
    p.add_argument("video_dir")
    p.add_argument("render_mp4")
    p.add_argument("--lang", choices=["auto", "en", "hi", "hinglish"], default="auto")
    p.add_argument("--model", default="auto")
    args = p.parse_args()

    v_dir = pathlib.Path(args.video_dir).resolve()
    wf = v_dir / "audio" / ("words_tight.json" if (v_dir / "audio" / "words_tight.json").exists() else "words.json")
    segs_in = json.loads(wf.read_text(encoding="utf8"))
    raw_words = [w for s in segs_in for w in s["words"]]
    raw_text = " ".join(w["w"] for w in raw_words)

    lang_mode = args.lang if args.lang != "auto" else detect_script_lang(raw_text)
    if lang_mode == "auto":
        lang_mode = "en"

    model_name, model_reason = apple_silicon_whisper_model(args.model)
    print(f"Audit Whisper: {model_name} ({model_reason}) | mode: {lang_mode}")

    pcm = np.frombuffer(
        subprocess.run(
            ["ffmpeg", "-v", "error", "-i", args.render_mp4, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
            capture_output=True, check=True,
        ).stdout,
        np.float32,
    )

    model = WhisperModel(model_name, device="cpu", compute_type="int8")
    kw = {"word_timestamps": True, "beam_size": 5, "condition_on_previous_text": False}
    if lang_mode == "hinglish":
        # Use neutral Hinglish style + generic tech terms ONLY (never leak target script words)
        kw.update({"language": "en", "vad_filter": False, "initial_prompt": f"{HINGLISH_STYLE_SEED} {TECH_GLOSSARY_SEED}"})
    elif lang_mode == "hi":
        kw.update({"language": "hi", "vad_filter": True})
    else:
        kw.update({"language": "en", "vad_filter": False, "initial_prompt": TECH_GLOSSARY_SEED})

    segs, _ = model.transcribe(pcm, **kw)
    heard_tokens = []
    heard_times = []
    for s in segs:
        for w in (s.words or []):
            tok = w.word.strip()
            if tok:
                heard_tokens.append(tok)
                heard_times.append(w.start)

    want = normalize_stream_for_verification([w["w"] for w in raw_words])
    got = normalize_stream_for_verification(heard_tokens)

    sm = difflib.SequenceMatcher(None, want, got, autojunk=False)
    lost = []
    for op, a, b, c, d in sm.get_opcodes():
        if op in ("delete", "replace"):
            t_at = heard_times[min(c, len(heard_times) - 1)] if heard_times else 0.0
            lost.append((" ".join(want[a:b]), t_at))

    # Measure timing drift on matching blocks when lengths align closely
    deltas = []
    if len(raw_words) == len(want) and len(heard_times) == len(got):
        for blk in sm.get_matching_blocks():
            for off in range(blk.size):
                deltas.append(abs(raw_words[blk.a + off]["s"] - heard_times[blk.b + off]))

    print(f"words in the voice: {len(want)}, heard in the render: {len(got)}, match {sm.ratio() * 100:.1f}%")
    if deltas:
        deltas_sorted = sorted(deltas)
        med = deltas_sorted[len(deltas_sorted) // 2]
        print(f"word timing alignment: median delta {med * 1000:.0f} ms, max delta {max(deltas_sorted) * 1000:.0f} ms ({len(deltas)} matched words)")
    for txt, t in lost[:40]:
        print(f"  {int(t // 60)}:{t % 60:05.2f}  missing or changed: {txt}")
    if not lost:
        print("  every word is clear")

    loud = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", args.render_mp4, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", loud)
    pk = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", loud)
    if m:
        print(f"loudness {m[-1]} LUFS (YouTube target about -14), true peak {pk[-1] if pk else '?'} dBFS")
    print("Whisper mishears some words on its own: check each listed spot by ear before changing the edit.")


if __name__ == "__main__":
    main()
