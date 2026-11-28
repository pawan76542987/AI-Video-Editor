"""Shared multilingual (Hindi, Hinglish, English) and technical-term normalization helpers."""
import re
import subprocess

HINGLISH_MARKERS = frozenset({
    "aap", "aapka", "aapki", "aapko", "apni", "apna", "apne", "aur", "bina", "bas",
    "batana", "chahiye", "deni", "hai", "hain", "ho", "hum", "humne", "is", "jaante",
    "kaise", "kar", "karna", "karke", "karte", "ke", "ki", "kis", "ko", "kuch", "kya",
    "madad", "mein", "nahi", "par", "poori", "puri", "sab", "sakta", "sakte", "se",
    "toh", "woh", "yahi", "yeh", "ye",
})

HINGLISH_STYLE_SEED = "Kya aap jaante ho, aur hai mein se ke ko ki video AI."

TECH_GLOSSARY_SEED = (
    "HyperFrames, Three.js, WebGL2, GLSL, GSAP, 4K60, FFmpeg, FFprobe, "
    "Premiere Pro, Google Antigravity, LUFS, FPS, GPU, CPU, API, MP4, WAV."
)

# Canonical technical casing for transcript display words
TECH_CASE_MAP = {
    "ai": "AI",
    "ui": "UI",
    "ux": "UX",
    "api": "API",
    "cli": "CLI",
    "cpu": "CPU",
    "gpu": "GPU",
    "fps": "FPS",
    "lufs": "LUFS",
    "dbtp": "dBTP",
    "glsl": "GLSL",
    "webgl": "WebGL",
    "webgl2": "WebGL2",
    "threejs": "Three.js",
    "three.js": "Three.js",
    "3js": "Three.js",
    "hyperframes": "HyperFrames",
    "gsap": "GSAP",
    "ffmpeg": "FFmpeg",
    "ffprobe": "FFprobe",
    "mp4": "MP4",
    "wav": "WAV",
    "svg": "SVG",
    "css": "CSS",
    "html": "HTML",
    "json": "JSON",
    "nle": "NLE",
    "4k": "4K",
    "4k60": "4K60",
    "1080p": "1080p",
    "540p": "540p",
}

COMPOUND_WORD_MERGES = {
    ("three", ".js"): "Three.js",
    ("three", "js"): "Three.js",
    ("3", ".js"): "Three.js",
    ("next", ".js"): "Next.js",
    ("node", ".js"): "Node.js",
    ("react", ".js"): "React.js",
    ("vue", ".js"): "Vue.js",
    ("hyper", "frames"): "HyperFrames",
    ("web", "gl"): "WebGL",
    ("web", "gl2"): "WebGL2",
    ("webgl", "2"): "WebGL2",
    ("four", "k"): "4K",
    ("4", "k"): "4K",
}

PHONETIC_SPOKEN_NUMS = {
    "zero": "0", "one": "1", "two": "2", "three": "3", "four": "4",
    "five": "5", "six": "6", "seven": "7", "eight": "8", "nine": "9",
    "ten": "10", "twenty": "20", "thirty": "30", "forty": "40",
    "fifty": "50", "sixty": "60", "hundred": "100",
}

# Devanagari -> Romanized Hinglish transliteration table
_DEVA_CONSONANTS = {
    "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "ng",
    "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "ny",
    "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n",
    "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
    "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m",
    "य": "y", "र": "r", "ल": "l", "व": "v", "श": "sh",
    "ष": "sh", "स": "s", "ह": "h", "ळ": "l",
    "क़": "k", "ख़": "kh", "ग़": "g", "ज़": "z", "ड़": "d", "ढ़": "dh", "फ़": "f",
}
_DEVA_VOWELS = {
    "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo",
    "ऋ": "ri", "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au", "ऑ": "o", "ऍ": "e",
}
_DEVA_MATRAS = {
    "ा": "aa", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri",
    "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ॅ": "e",
}
_DEVA_SIGNS = {"ं": "n", "ँ": "n", "ः": "h", "्": "", "़": ""}
_DEVA_DIGITS = str.maketrans("०१२३४५६७८९", "0123456789")


def has_devanagari(text: str) -> bool:
    return any("\u0900" <= ch <= "\u097f" for ch in text)


def detect_script_lang(text: str) -> str:
    """Detect whether a script/caption text is 'hi' (Devanagari), 'hinglish', or 'en'."""
    if not text or not text.strip():
        return "auto"
    if has_devanagari(text):
        return "hi"
    tokens = re.findall(r"[a-zA-Z']+", text.lower())
    if not tokens:
        return "en"
    hits = sum(1 for tok in tokens if tok in HINGLISH_MARKERS)
    if hits >= 2 or (len(tokens) >= 4 and hits / len(tokens) >= 0.14):
        return "hinglish"
    return "en"


def devanagari_to_roman(text: str) -> str:
    """Best-effort phonetic Romanization of Devanagari words for Hinglish comparison."""
    text = text.translate(_DEVA_DIGITS)
    out = []
    n = len(text)
    i = 0
    while i < n:
        ch = text[i]
        if ch in _DEVA_CONSONANTS:
            base = _DEVA_CONSONANTS[ch]
            nxt = text[i + 1] if i + 1 < n else ""
            if nxt == "्":
                out.append(base)
                i += 2
            elif nxt in _DEVA_MATRAS:
                out.append(base + _DEVA_MATRAS[nxt])
                i += 2
            elif nxt == "़":
                i += 1
                nxt2 = text[i + 1] if i + 1 < n else ""
                if nxt2 in _DEVA_MATRAS:
                    out.append(base + _DEVA_MATRAS[nxt2])
                    i += 2
                else:
                    out.append(base + ("a" if i + 1 < n and text[i + 1] not in " \t\n.,?!" else ""))
                    i += 1
            else:
                # Omit trailing schwa at word end
                end_word = (i + 1 >= n) or not ("\u0900" <= text[i + 1] <= "\u097f")
                out.append(base + ("" if end_word else "a"))
                i += 1
        elif ch in _DEVA_VOWELS:
            out.append(_DEVA_VOWELS[ch])
            i += 1
        elif ch in _DEVA_MATRAS:
            out.append(_DEVA_MATRAS[ch])
            i += 1
        elif ch in _DEVA_SIGNS:
            out.append(_DEVA_SIGNS[ch])
            i += 1
        else:
            out.append(ch)
            i += 1
    return "".join(out)


def _split_trailing_punct(token: str):
    m = re.match(r"^([^\w]*)([\w.\-]+?)([.,!?;:'\"%]*)$", token)
    if not m:
        return "", token, ""
    return m.group(1), m.group(2), m.group(3)


def normalize_transcript_words(words: list) -> list:
    """Merge split technical compounds (e.g. 'Three' + '.js' -> 'Three.js') & apply tech casing."""
    if not words:
        return []
    merged = []
    i = 0
    while i < len(words):
        cur = dict(words[i])
        if i + 1 < len(words):
            nxt = words[i + 1]
            _, c_core, c_p = _split_trailing_punct(cur["w"])
            n_pre, n_core, n_p = _split_trailing_punct(nxt["w"])
            n_raw = nxt["w"].strip()
            gap = nxt["s"] - cur["e"]
            key_dot = (c_core.lower(), n_raw.rstrip(".,!?;:").lower())
            key_core = (c_core.lower(), n_core.lower())
            if gap <= 0.16 and not c_p:
                rep = COMPOUND_WORD_MERGES.get(key_dot) or COMPOUND_WORD_MERGES.get(key_core)
                if rep:
                    trail = n_raw[len(n_raw.rstrip(".,!?;:")):]
                    merged.append({"w": rep + trail, "s": cur["s"], "e": nxt["e"]})
                    i += 2
                    continue
        pre, core, post = _split_trailing_punct(cur["w"])
        canon = TECH_CASE_MAP.get(core.lower())
        if canon:
            cur["w"] = f"{pre}{canon}{post}"
        merged.append(cur)
        i += 1
    return merged


def _hinglish_phonetic_stem(tok: str) -> str:
    """Normalize common Hinglish spelling variants (poori/puri, madad/madat, mein/me, krsakta/karsakta)."""
    t = tok.lower()
    if len(t) <= 1:
        return t
    # Devanagari-to-Roman phonetic vowel/consonant equivalence
    t = t.replace("ph", "f").replace("w", "v").replace("q", "k")
    t = t.replace("aa", "a").replace("ee", "i").replace("ii", "i").replace("oo", "u").replace("uu", "u")
    if t.endswith("ey"):
        t = t[:-2] + "e"
    if t in ("mein", "me", "main"):
        return "mein"
    if t in ("hain", "hai", "he"):
        return "hai"
    if t in ("ki", "ke"):
        return "ki"
    if t.endswith("t") and len(t) >= 4 and t[:-1] + "d" == "madad":
        return "madad"
    if t in ("madat", "madad"):
        return "madad"
    if t in ("chahye", "chahiye", "chaheye"):
        return "chahiye"
    if t.startswith("kr") and len(t) >= 4:
        t = "kar" + t[2:]
    return t


def normalize_stream_for_verification(tokens: list[str]) -> list[str]:
    """Canonicalize a token stream (Hindi Devanagari, Hinglish, or English + tech terms) for comparison."""
    cleaned = []
    for raw in tokens:
        if has_devanagari(raw):
            raw = devanagari_to_roman(raw)
        # Split alphanumeric boundaries like "4k60" -> ["4", "k", "60"]? No, keep "4k60" as one canonical token!
        parts = re.findall(r"[a-z0-9]+", raw.lower())
        for p in parts:
            cleaned.append(PHONETIC_SPOKEN_NUMS.get(p, p))

    # Join multi-token technical & Hinglish compounds in a deterministic pass
    out = []
    i = 0
    while i < len(cleaned):
        a = cleaned[i]
        b = cleaned[i + 1] if i + 1 < len(cleaned) else ""
        c = cleaned[i + 2] if i + 2 < len(cleaned) else ""
        if a == "4" and b == "k" and c == "60":
            out.append("4k60")
            i += 3
            continue
        if (a, b) in {("4", "k"), ("4k", "")}:
            if b == "k":
                out.append("4k")
                i += 2
                continue
        if (a, b) in {("three", "js"), ("3", "js"), ("3js", "")}:
            if b == "js":
                out.append("threejs")
                i += 2
                continue
        if a == "3js":
            out.append("threejs")
            i += 1
            continue
        if (a, b) == ("hyper", "frames"):
            out.append("hyperframes")
            i += 2
            continue
        if (a, b) == ("web", "gl"):
            out.append("webgl")
            i += 2
            continue
        if (a, b) == ("web", "gl2") or (a, b) == ("webgl", "2"):
            out.append("webgl2")
            i += 2
            continue
        if (a, b) in {("aap", "ki"), ("aap", "ko"), ("aap", "ka"), ("kar", "sakta"), ("kar", "sakte"), ("kr", "sakta"), ("kr", "sakte")}:
            out.append(_hinglish_phonetic_stem(a + b))
            i += 2
            continue
        out.append(_hinglish_phonetic_stem(a))
        i += 1
    return out


def apple_silicon_whisper_model(preferred: str = "auto") -> tuple[str, str]:
    """Select best local faster-whisper model based on Apple M2 available memory."""
    if preferred and preferred != "auto":
        return preferred, "explicit override"
    try:
        vm = subprocess.run(["vm_stat"], capture_output=True, text=True, check=True).stdout
        free = re.search(r"Pages free:\s+(\d+)", vm)
        inactive = re.search(r"Pages inactive:\s+(\d+)", vm)
        avail_gb = ((int(free.group(1)) if free else 0) + (int(inactive.group(1)) if inactive else 0)) * 16384 / (1024 ** 3)
        if avail_gb >= 2.5:
            return "small", f"multilingual int8 (~1.5 GB RSS; {avail_gb:.1f} GB free+inactive)"
        return "base", f"low-memory fallback int8 (~0.6 GB RSS; {avail_gb:.1f} GB free+inactive)"
    except Exception:
        return "small", "default multilingual int8"
