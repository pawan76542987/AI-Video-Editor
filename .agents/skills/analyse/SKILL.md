---
name: analyse
description: Full research breakdown of one YouTube video saved as a local Markdown report in `research/analyses/` (executive summary, timestamped breakdown table, summary table, key takeaways, conclusion), with the report path linked in that video's row of `research/ideas_table.md`. Use when the creator says "analyse this", "analyze this video", "break this down" on a video link (for a chat-only breakdown with no saved file, use `video-breakdown`), or asks to analyse a row that's already in the ideas table. Works with the `research` skill, which builds the table.
---

# Analyse: one video → local Markdown breakdown, linked from the ideas table

## 1. Make sure the video has a row
- Open `research/ideas_table.md` (see the `research` skill; create it if missing).
- If the video isn't in the table yet, run the `research` steps for it first (row + thumbnail).

## 2. Watch it, don't only read it
- `.venv/bin/python tools/yt.py watch <url>`: frames every 2 s, contact sheets and transcript in `research/<id>/`. **Read every contact sheet in order** and line it up with the transcript, so the "Visual & Retention Strategy" column comes from what's really on screen.
- `.venv/bin/python tools/yt.py video <url>` for views, length and date. *(optional: needs the free API key in `tools/.env`; if missing, note "no stats (no API key)" and do not invent numbers)*
- Sound: Antigravity/Gemini can't hear by default. Infer it from transcript tags like [music] and say it's inferred.

## 3. The local Markdown report
Create `research/analyses/<video_id>_<slug>.md` named **"YouTube Research Breakdown: <video title>"**, in this order:

1. **Header & Metadata**: `# YouTube Research Breakdown: <video title>`, then `<channel> · <views> views · <length> · <link>` and thumbnail reference (`../thumbnails/<video_id>.jpg` if downloaded).
2. **Executive Summary**: one paragraph (4-6 sentences): the core thesis, what the video argues, and why it matters.
3. **Comprehensive Structured Research Breakdown**: one Markdown table, one row per part of the video:
   | Timestamp | Section / Stage | Core Insight & Problem | Visual & Retention Strategy | Actionable Takeaway |
   - Timestamp as `[0:00 - 0:40]`, from the transcript. Cover the whole video, hook to outro.
4. **Summary Table: `<the video's main framework>`**: a second table built around the video's own structure. Pick the columns that fit the video (for example a habits video: `Habit | Old Habit | New Habit | Implementation Tool`; a tools video: `Tool | What it does | Cost | When to use it`).
5. **Key Takeaways & Action Plan**: 4-6 numbered, short action lines.
6. **Conclusion**: 1-2 sentences.

Then put the relative Markdown link (`[Analysis](analyses/<video_id>_<slug>.md)`) in the **Analysis** column of that video's row in `research/ideas_table.md`, and reply with both file paths.

## 4. What stays local
Frames, contact sheets, the downloaded video and the full transcript stay in `research/<id>/`. Don't upload them to Canva. Short quotes only (under 15 words), and only when needed.

## Rules
- Never invent numbers, timestamps or facts; say what's missing (for example no API key).
- Ideas and structure can be borrowed. Wording and clips can't.
- Videos are downloaded only for private analysis.
