"""Multilingual (Hindi, Hinglish, English) word-level transcriber for tighten.py.

Writes words.json = [{start, end, text, words: [{w, s, e}]}].
Usage (inside audio/ folder):
  .venv/bin/python ../../tools/transcribe.py voice.mp3 [script.txt] [--lang auto|en|hi|hinglish] [--model auto|small|base]
"""
import argparse
import json
import pathlib
import re
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

TOOLS_DIR = pathlib.Path(__file__).resolve().parent
if str(TOOLS_DIR) not in sys.path:
    sys.path.insert(0, str(TOOLS_DIR))

from text_norm import (
    HINGLISH_STYLE_SEED,
    TECH_GLOSSARY_SEED,
    apple_silicon_whisper_model,
    detect_script_lang,
    normalize_transcript_words,
)


def main():
    p = argparse.ArgumentParser(description="Multilingual word-level Whisper transcriber (Hindi / Hinglish / English).")
    p.add_argument("audio", help="Input audio/video file")
    p.add_argument("script", nargs="?", default=None, help="Optional script.txt for spelling/language detection")
    p.add_argument("--lang", choices=["auto", "en", "hi", "hinglish"], default="auto")
    p.add_argument("--model", default="auto", help="Whisper model (auto, small, base, medium)")
    args = p.parse_args()

    # Decode with ffmpeg (installed PyAV is newer than faster-whisper's built-in decoder)
    src = np.frombuffer(
        subprocess.run(
            ["ffmpeg", "-v", "error", "-i", args.audio, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
            capture_output=True, check=True,
        ).stdout,
        np.float32,
    )

    script_text = pathlib.Path(args.script).read_text(encoding="utf8") if args.script else ""
    clean_script = re.sub(r"<[^>]+>", " ", script_text).strip()

    lang_mode = args.lang
    if lang_mode == "auto":
        detected = detect_script_lang(clean_script)
        lang_mode = detected if detected != "auto" else "auto"

    model_name, model_reason = apple_silicon_whisper_model(args.model)
    print(f"Whisper model: {model_name} ({model_reason}) | mode: {lang_mode}")

    model = WhisperModel(model_name, device="cpu", compute_type="int8")

    # Configure decoding strategy per language mode:
    # - hinglish: language="en" + Latin Hinglish/tech prompt avoids Devanagari/Urdu loops (~5-7x faster)
    # - hi: language="hi" + vad_filter=True + condition_on_previous_text=False yields Devanagari cleanly
    # - en: language="en" + script/tech glossary prompt
    # - auto: let Whisper auto-detect; if Hindi/Urdu detected without Devanagari script, re-run Romanized Hinglish
    transcribe_kwargs = {
        "word_timestamps": True,
        "beam_size": 5,
        "condition_on_previous_text": False,
    }
    if lang_mode == "hinglish":
        transcribe_kwargs["language"] = "en"
        transcribe_kwargs["vad_filter"] = False
        prompt_body = clean_script[:700] if clean_script else HINGLISH_STYLE_SEED
        transcribe_kwargs["initial_prompt"] = f"{prompt_body} {TECH_GLOSSARY_SEED}"[:850]
    elif lang_mode == "hi":
        transcribe_kwargs["language"] = "hi"
        transcribe_kwargs["vad_filter"] = True
        if clean_script:
            transcribe_kwargs["initial_prompt"] = clean_script[:800]
    elif lang_mode == "en":
        transcribe_kwargs["language"] = "en"
        transcribe_kwargs["vad_filter"] = False
        prompt_body = clean_script[:700] if clean_script else ""
        transcribe_kwargs["initial_prompt"] = f"{prompt_body} {TECH_GLOSSARY_SEED}".strip()[:850]
    else:
        transcribe_kwargs["vad_filter"] = True
        transcribe_kwargs["initial_prompt"] = TECH_GLOSSARY_SEED

    segs, info = model.transcribe(src, **transcribe_kwargs)
    segs = list(segs)

    if lang_mode == "auto" and info.language in ("hi", "ur", "pa"):
        print(f"Detected {info.language} ({info.language_probability:.2f}) without Devanagari script -> Romanized Hinglish pass")
        segs, info = model.transcribe(
            src,
            language="en",
            word_timestamps=True,
            beam_size=5,
            vad_filter=False,
            condition_on_previous_text=False,
            initial_prompt=f"{HINGLISH_STYLE_SEED} {TECH_GLOSSARY_SEED}",
        )
        segs = list(segs)

    out = []
    for s in segs:
        raw_ws = [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for w in (s.words or []) if w.word.strip()]
        ws = normalize_transcript_words(raw_ws)
        if ws:
            out.append({
                "start": ws[0]["s"],
                "end": ws[-1]["e"],
                "text": " ".join(w["w"] for w in ws),
                "words": ws,
            })

    pathlib.Path("words.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf8")
    dur = len(src) / 16000.0
    print(len(out), "segments,", sum(len(s["words"]) for s in out), f"words ({dur:.1f}s audio)")
    for a, b in zip(out, out[1:]):
        gap = b["start"] - a["end"]
        if gap > 4.0:
            print(f"  ! warning: {gap:.1f}s gap ({a['end']:.1f}s -> {b['start']:.1f}s) -- Whisper may have skipped speech; check audio and re-transcribe slice if needed")
    if not out:
        print("  ! warning: 0 words transcribed")
    elif dur - out[-1]["end"] > 5.0:
        print(f"  ! warning: transcript ends at {out[-1]['end']:.1f}s but audio is {dur:.1f}s -- Whisper may have skipped the end")


if __name__ == "__main__":
    main()
