#!/usr/bin/env python3
"""
Resumable multi-profile parallel batch generator for all 82 bespoke 2K textless
Nano Banana 3 (nano3, 2:3) book cover paintings.

Outputs:
  assets/covers/raw_nano3/book_<key>.jpg  (82 files, 1664x2496 native 2K)

Usage:
  python3 scripts/generate_82_nano3_paintings.py --keys A,1
  python3 scripts/generate_82_nano3_paintings.py --profiles sashanaga,gurukuladesam,shishyan,influenzian
"""
import argparse
import json
import os
import queue
import subprocess
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
META_PATH = ROOT / "data" / "book_covers_meta.json"
RAW_DIR = ROOT / "assets" / "covers" / "raw_nano3"

DEFAULT_PROFILES = ["sashanaga", "gurukuladesam", "shishyan", "influenzian", "lotusnaga"]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--keys", default="", help="Comma-separated book keys (default: all 82)")
    parser.add_argument("--profiles", default=",".join(DEFAULT_PROFILES), help="Comma-separated gflow profiles")
    parser.add_argument("--force", action="store_true", help="Overwrite existing paintings")
    args = parser.parse_args()

    RAW_DIR.mkdir(parents=True, exist_ok=True)
    meta = json.loads(META_PATH.read_text(encoding="utf-8"))
    keys = [k.strip() for k in args.keys.split(",") if k.strip()] if args.keys else list(meta.keys())
    profiles = [p.strip() for p in args.profiles.split(",") if p.strip()]

    work_q: queue.Queue = queue.Queue()
    todo = 0
    for k in keys:
        out_path = RAW_DIR / f"book_{k}.jpg"
        if not args.force and out_path.exists() and out_path.stat().st_size > 30000:
            continue
        work_q.put((k, meta[k]))
        todo += 1

    print(f"Total keys requested: {len(keys)} | Remaining to generate: {todo} | Profiles: {profiles}", flush=True)
    if todo == 0:
        print("All paintings already exist!", flush=True)
        return

    env = os.environ.copy()
    env["GFLOW_CLI_FLOW_HOST"] = "auto"
    env["GFLOW_CLI_AGENT_CENTRIC_COMPOSER"] = "1"

    stats = {"done": 0, "failed": [], "active_profiles": set(profiles)}
    lock = threading.Lock()
    t0 = time.time()

    def worker(prof: str):
        consecutive_fails = 0
        while True:
            try:
                key, entry = work_q.get_nowait()
            except queue.Empty:
                return
            out_path = RAW_DIR / f"book_{key}.jpg"
            prompt = entry["nano3_prompt"]
            # Safety guard: enforce pure textless full-bleed
            if "zero text" not in prompt.lower():
                prompt = prompt + " Pure textless edge-to-edge full-bleed fine-art cover artwork with strictly zero text, zero letters, zero words, zero white borders."

            cmd = [
                "gflow-headless", "image", "t2i", prompt,
                "--profile", prof,
                "--model", "nano3",
                "--aspect", "2:3",
                "--out-file", str(out_path),
            ]
            ok = False
            rc = -1
            err_tail = ""
            try:
                res = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=145)
                rc = res.returncode
                err_tail = (res.stderr or res.stdout or "")[-220:].replace("\n", " ")
                if rc == 0 and out_path.exists() and out_path.stat().st_size > 30000:
                    ok = True
            except subprocess.TimeoutExpired:
                rc = 124
                err_tail = "TIMEOUT 145s"

            with lock:
                if ok:
                    consecutive_fails = 0
                    stats["done"] += 1
                    elapsed = time.time() - t0
                    rate = stats["done"] / max(1.0, elapsed) * 60.0
                    print(
                        f"[OK {stats['done']}/{todo}] book_{key} ({entry['slug']} | style {entry['style_id']}) "
                        f"via {prof} | {out_path.stat().st_size // 1024} KB | {rate:.1f}/min",
                        flush=True,
                    )
                else:
                    consecutive_fails += 1
                    print(f"[FAIL] book_{key} via {prof} (rc={rc}, streak={consecutive_fails}): {err_tail}", flush=True)
                    # Put job back in queue if another healthy profile can pick it up
                    if len(stats["active_profiles"]) > 1 and consecutive_fails >= 2:
                        stats["active_profiles"].discard(prof)
                        work_q.put((key, entry))
                        work_q.task_done()
                        print(f"[RETIRE] Retiring unhealthy profile '{prof}'. Remaining active: {sorted(stats['active_profiles'])}", flush=True)
                        return
                    elif consecutive_fails < 3:
                        work_q.put((key, entry))
                    else:
                        stats["failed"].append(key)
                        stats["active_profiles"].discard(prof)
                        work_q.task_done()
                        return
            work_q.task_done()
            # Brief jitter between calls per profile
            time.sleep(1.5)

    threads = []
    for prof in profiles:
        th = threading.Thread(target=worker, args=(prof,), daemon=True)
        th.start()
        threads.append(th)
        time.sleep(2.5)  # Stagger browser launches gently

    for th in threads:
        th.join()

    elapsed = time.time() - t0
    print(f"\nFINISHED in {elapsed/60:.1f} min | Generated: {stats['done']}/{todo} | Failed: {stats['failed']}", flush=True)


if __name__ == "__main__":
    main()
