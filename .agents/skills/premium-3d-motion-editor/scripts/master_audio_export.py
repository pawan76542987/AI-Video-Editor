"""Two-pass EBU R128 loudness mastering + AAC 48kHz 320k + FFprobe audit.
Stream-copies video (-c:v copy) so HyperFrames 4K60 H.264 pixels are never re-encoded.
Usage:
  .venv/bin/python master_audio_export.py <input_raw.mp4> <output_master.mp4> [--target-lufs -14] [--target-tp -1]
"""
import argparse
import json
import os
import subprocess
import sys


def main():
    p = argparse.ArgumentParser()
    p.add_argument("input_mp4")
    p.add_argument("output_mp4")
    p.add_argument("--target-lufs", type=float, default=-14.0)
    p.add_argument("--target-tp", type=float, default=-1.0)
    args = p.parse_args()

    # Pass 1: measure
    cmd1 = [
        "ffmpeg", "-i", args.input_mp4,
        "-af", f"loudnorm=I={args.target_lufs}:TP={args.target_tp}:LRA=11:print_format=json",
        "-f", "null", "-",
    ]
    res1 = subprocess.run(cmd1, capture_output=True, text=True, check=True)
    stderr = res1.stderr
    stats = json.loads(stderr[stderr.rfind("{"):stderr.rfind("}") + 1])
    print("Measured:", stats)

    # Pass 2: linear loudnorm + stream copy video + AAC 48kHz 320k
    os.makedirs(os.path.dirname(os.path.abspath(args.output_mp4)), exist_ok=True)
    cmd2 = [
        "ffmpeg", "-y", "-i", args.input_mp4,
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "320k", "-ar", "48000",
        "-af", (
            f"loudnorm=I={args.target_lufs}:TP={args.target_tp}:LRA=11:"
            f"measured_I={stats['input_i']}:"
            f"measured_TP={stats['input_tp']}:"
            f"measured_LRA={stats['input_lra']}:"
            f"measured_thresh={stats['input_thresh']}:"
            f"offset={stats['target_offset']}:linear=true"
        ),
        args.output_mp4,
    ]
    subprocess.run(cmd2, check=True)

    # Verify with ffprobe + ebur128
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", args.output_mp4],
        capture_output=True, text=True, check=True,
    )
    info = json.loads(probe.stdout)
    ebur = subprocess.run(
        ["ffmpeg", "-i", args.output_mp4, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    )
    print("Master streams:", [(s["codec_type"], s.get("codec_name"), s.get("width"), s.get("height"), s.get("r_frame_rate"), s.get("nb_frames")) for s in info["streams"]])
    for ln in ebur.stderr.splitlines():
        if "I:" in ln or "Peak:" in ln or "LRA:" in ln:
            print(" ", ln.strip())


if __name__ == "__main__":
    main()
