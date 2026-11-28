"""Pre-render disk space & Apple Silicon memory preflight guard + safe HyperFrames render runner.

Defaults to 2 workers (-w 2) on Apple M2 / <=16 GB Macs for 4K renders, checks workspace and
temp-cache disk headroom against estimated 4K footprint, warns clearly when storage/RAM is low,
and blocks unsafe renders before Chrome/FFmpeg exhaust memory or disk.

Usage:
  .venv/bin/python .agents/skills/premium-3d-motion-editor/scripts/render_preflight.py projects/<slug>/project --resolution landscape-4k --fps 60 --check-only
  .venv/bin/python .agents/skills/premium-3d-motion-editor/scripts/render_preflight.py projects/<slug>/project --resolution portrait-4k --fps 60 --out renders/raw.mp4 --master exports/9x16/final.mp4 --run
"""
import argparse
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parents[4]
CLI_JS = ROOT / ".agents" / "skills" / "hyperframes" / "scripts" / "plugin-cli.mjs"
MASTER_PY = pathlib.Path(__file__).resolve().parent / "master_audio_export.py"
VENV_PY = ROOT / ".venv" / "bin" / "python"


def get_system_metrics(proj_dir: pathlib.Path) -> dict:
    cpu_brand = subprocess.run(
        ["sysctl", "-n", "machdep.cpu.brand_string"],
        capture_output=True, text=True,
    ).stdout.strip() or "unknown"
    mem_bytes = int(subprocess.run(
        ["sysctl", "-n", "hw.memsize"],
        capture_output=True, text=True,
    ).stdout.strip() or "0")
    total_ram_gb = mem_bytes / (1024 ** 3)

    vm_out = subprocess.run(["vm_stat"], capture_output=True, text=True).stdout
    page_sz_m = re.search(r"page size of (\d+) bytes", vm_out)
    page_sz = int(page_sz_m.group(1)) if page_sz_m else 16384

    def pages(label: str) -> int:
        m = re.search(rf"{re.escape(label)}:\s+(\d+)", vm_out)
        return int(m.group(1)) if m else 0

    free_gb = pages("Pages free") * page_sz / (1024 ** 3)
    inactive_gb = pages("Pages inactive") * page_sz / (1024 ** 3)
    purgeable_gb = pages("Pages purgeable") * page_sz / (1024 ** 3)
    avail_ram_gb = free_gb + inactive_gb + purgeable_gb

    swap_out = subprocess.run(["sysctl", "vm.swapusage"], capture_output=True, text=True).stdout.strip()
    swap_used_m = re.search(r"used\s*=\s*([\d.]+)M", swap_out)
    swap_used_gb = float(swap_used_m.group(1)) / 1024.0 if swap_used_m else 0.0

    ws_disk = shutil.disk_usage(proj_dir if proj_dir.exists() else ROOT)
    tmp_dir = pathlib.Path(os.environ.get("HYPERFRAMES_EXTRACT_CACHE_DIR") or tempfile.gettempdir())
    tmp_disk = shutil.disk_usage(tmp_dir if tmp_dir.exists() else ROOT)

    return {
        "cpu_brand": cpu_brand,
        "is_apple_silicon": "Apple" in cpu_brand,
        "total_ram_gb": round(total_ram_gb, 2),
        "free_ram_gb": round(free_gb, 2),
        "avail_ram_gb": round(avail_ram_gb, 2),
        "swap_used_gb": round(swap_used_gb, 2),
        "workspace_free_gb": round(ws_disk.free / (1024 ** 3), 2),
        "temp_free_gb": round(tmp_disk.free / (1024 ** 3), 2),
        "temp_dir": str(tmp_dir),
    }


def parse_composition(proj_dir: pathlib.Path) -> dict:
    idx = proj_dir / "index.html"
    if not idx.exists():
        return {"duration": 10.0, "width": 1080, "height": 1920}
    txt = idx.read_text(encoding="utf8")
    dur_m = re.search(r'data-duration="([\d.]+)"', txt)
    w_m = re.search(r'data-width="(\d+)"', txt)
    h_m = re.search(r'data-height="(\d+)"', txt)
    return {
        "duration": float(dur_m.group(1)) if dur_m else 10.0,
        "width": int(w_m.group(1)) if w_m else 1080,
        "height": int(h_m.group(1)) if h_m else 1920,
    }


def evaluate_preflight(proj_dir: pathlib.Path, resolution: str, fps: int, quality: str, requested_workers: str | None) -> dict:
    sys_m = get_system_metrics(proj_dir)
    comp = parse_composition(proj_dir)
    is_4k = "4k" in resolution.lower() or resolution == "auto-4k"

    # Estimate required temporary + output disk footprint (raw MP4 + master copy + frame buffers)
    mb_per_sec = 4.5 if is_4k else 1.5
    est_output_gb = (comp["duration"] * mb_per_sec * 2.2) / 1024.0
    est_cache_gb = 1.2 if is_4k else 0.4
    est_needed_gb = round(est_output_gb + est_cache_gb, 2)

    warn_disk_gb = max(est_needed_gb * 2.0, 8.0 if is_4k else 3.0)
    hard_min_gb = max(est_needed_gb * 1.1, 2.0 if is_4k else 0.8)

    low_memory_mode = False
    if requested_workers and requested_workers != "auto":
        workers = int(requested_workers)
    elif sys_m["avail_ram_gb"] < 2.5:
        workers = 1
        low_memory_mode = True
    elif sys_m["is_apple_silicon"] or sys_m["total_ram_gb"] <= 16.5:
        workers = 2
    else:
        workers = 4 if not is_4k else 2

    warnings = []
    blockers = []

    if sys_m["workspace_free_gb"] < hard_min_gb or sys_m["temp_free_gb"] < hard_min_gb:
        blockers.append(
            f"INSUFFICIENT STORAGE: only {min(sys_m['workspace_free_gb'], sys_m['temp_free_gb']):.2f} GB free "
            f"(need >= {hard_min_gb:.2f} GB minimum for {resolution} @ {fps}fps; est. output+cache {est_needed_gb:.2f} GB)."
        )
    elif sys_m["workspace_free_gb"] < warn_disk_gb or sys_m["temp_free_gb"] < warn_disk_gb:
        warnings.append(
            f"LOW DISK HEADROOM: {sys_m['workspace_free_gb']:.2f} GB free on workspace / "
            f"{sys_m['temp_free_gb']:.2f} GB free on temp ({warn_disk_gb:.1f} GB recommended for safe 4K headroom)."
        )

    if sys_m["avail_ram_gb"] < 3.0:
        warnings.append(
            f"TIGHT MEMORY: {sys_m['avail_ram_gb']:.2f} GB available RAM — pinning to -w 1 --low-memory-mode."
        )
    elif sys_m["avail_ram_gb"] < 4.5 and is_4k:
        warnings.append(
            f"MODERATE MEMORY HEADROOM: {sys_m['avail_ram_gb']:.2f} GB available RAM — keeping -w {workers} cap."
        )

    if sys_m["swap_used_gb"] > 3.0:
        warnings.append(
            f"HIGH SWAP USAGE: {sys_m['swap_used_gb']:.2f} GB swap in use; close heavy desktop apps before long 4K renders."
        )

    if is_4k and workers > 2 and (sys_m["is_apple_silicon"] or sys_m["total_ram_gb"] <= 16.5):
        warnings.append(f"Workers ({workers}) exceed Apple M2 safe 4K limit (2); consider -w 2.")

    return {
        "ok": len(blockers) == 0,
        "system": sys_m,
        "composition": comp,
        "render_plan": {
            "resolution": resolution,
            "fps": fps,
            "quality": quality,
            "recommended_workers": workers,
            "low_memory_mode": low_memory_mode,
            "est_required_gb": est_needed_gb,
            "warn_threshold_gb": round(warn_disk_gb, 2),
            "hard_min_gb": round(hard_min_gb, 2),
        },
        "warnings": warnings,
        "blockers": blockers,
    }


def main():
    p = argparse.ArgumentParser(description="Apple M2 disk/RAM preflight guard & safe HyperFrames render runner.")
    p.add_argument("project_dir", help="Path to HyperFrames project folder (containing index.html)")
    p.add_argument("--resolution", default="portrait-4k", help="HyperFrames resolution preset (portrait-4k, landscape-4k, etc.)")
    p.add_argument("--fps", type=int, default=60)
    p.add_argument("-q", "--quality", default="delivery")
    p.add_argument("-w", "--workers", default="auto", help="Worker count (default: auto -> 2 on Apple M2)")
    p.add_argument("-o", "--out", default=None, help="Raw rendered MP4 path")
    p.add_argument("--master", default=None, help="Optional final mastered MP4 output path (-14.0 LUFS)")
    p.add_argument("--start", type=float, default=None)
    p.add_argument("--end", type=float, default=None)
    p.add_argument("--check-only", action="store_true", help="Print preflight report without rendering")
    p.add_argument("--json", action="store_true", help="Emit JSON preflight report")
    p.add_argument("--force", action="store_true", help="Proceed despite low-storage blocker")
    p.add_argument("--run", action="store_true", help="Execute render after passing preflight")
    args = p.parse_args()

    proj_dir = (ROOT / args.project_dir).resolve() if not os.path.isabs(args.project_dir) else pathlib.Path(args.project_dir)
    report = evaluate_preflight(proj_dir, args.resolution, args.fps, args.quality, args.workers)

    if args.json:
        print(json.dumps(report, indent=2))
    else:
        s = report["system"]
        rp = report["render_plan"]
        print(f"[Preflight] CPU: {s['cpu_brand']} | RAM: {s['avail_ram_gb']}/{s['total_ram_gb']} GB avail | Swap: {s['swap_used_gb']} GB")
        print(f"[Preflight] Disk: {s['workspace_free_gb']} GB free (workspace) | {s['temp_free_gb']} GB free (tmp)")
        print(f"[Preflight] Plan: {rp['resolution']} @ {rp['fps']}fps ({rp['quality']}) | workers={rp['recommended_workers']} | est_footprint={rp['est_required_gb']} GB")
        for w in report["warnings"]:
            print(f"[Preflight] WARNING: {w}")
        for b in report["blockers"]:
            print(f"[Preflight] BLOCKER: {b}")

    if not report["ok"] and not args.force:
        sys.exit(2)

    if args.check_only or not args.run:
        return

    out_path = pathlib.Path(args.out).resolve() if args.out else (proj_dir.parent / "renders" / "render_raw.mp4")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    rp = report["render_plan"]

    cmd = [
        "node", str(CLI_JS), "render", str(proj_dir),
        "--fps", str(args.fps),
        "-q", args.quality,
        "-w", str(rp["recommended_workers"]),
        "-o", str(out_path),
    ]
    if args.resolution and args.resolution != "native":
        cmd.append(f"--resolution={args.resolution}")
    if rp["low_memory_mode"]:
        cmd.append("--low-memory-mode")
    if args.start is not None:
        cmd.extend(["--start", str(args.start)])
    if args.end is not None:
        cmd.extend(["--end", str(args.end)])

    print("[Preflight] Launching:", " ".join(cmd))
    subprocess.run(cmd, check=True)

    if args.master:
        master_path = pathlib.Path(args.master).resolve()
        subprocess.run([str(VENV_PY), str(MASTER_PY), str(out_path), str(master_path)], check=True)


if __name__ == "__main__":
    main()
