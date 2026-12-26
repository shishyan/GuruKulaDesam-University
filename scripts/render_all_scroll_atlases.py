#!/usr/bin/env python3
"""Batch-render all .drawio Illuminated Scroll Atlases in parallel using headless draw.io CLI:
- Exports crisp 2000px web JPG (fast GitHub Pages loading, ~250-450 KB each)
- Exports crisp vector PDF (for standalone download & embedding into book PDFs)
- Builds data/scroll_atlases.json manifest mapping every book key -> paths & bonus atlases
"""

from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from PIL import Image

REPO = Path("/home/shishyan/GitHub/GuruKulaDesam-University")
ATLAS_DIR = REPO / "assets" / "diagrams" / "scroll_atlas"
SPEC_DIR = REPO / "data" / "diagrams"
DRAWIO_BIN = "/home/shishyan/.local/bin/drawio"

# Featured bonus atlases linked to relevant books
BONUS_ATLASES = {
    "5": [
        {
            "id": "satya_yuga_earth_kingdom_hierarchy",
            "title_en": "Satya Yuga — Kingdom Hierarchy of Earth (From Brahma's Sons)",
            "title_ta": "சத்ய யுகம் — பிரம்மாவின் புதல்வர்களிலிருந்து பூமியின் அரசு மரபு",
            "jpg": "assets/diagrams/scroll_atlas/satya_yuga_earth_kingdom_hierarchy.jpg",
            "pdf": "assets/diagrams/scroll_atlas/satya_yuga_earth_kingdom_hierarchy.pdf",
            "drawio": "assets/diagrams/scroll_atlas/satya_yuga_earth_kingdom_hierarchy.drawio",
        }
    ],
    "47": [
        {
            "id": "satya_yuga_earth_kingdom_hierarchy",
            "title_en": "Satya Yuga — Kingdom Hierarchy of Earth (From Brahma's Sons)",
            "title_ta": "சத்ய யுகம் — பிரம்மாவின் புதல்வர்களிலிருந்து பூமியின் அரசு மரபு",
            "jpg": "assets/diagrams/scroll_atlas/satya_yuga_earth_kingdom_hierarchy.jpg",
            "pdf": "assets/diagrams/scroll_atlas/satya_yuga_earth_kingdom_hierarchy.pdf",
            "drawio": "assets/diagrams/scroll_atlas/satya_yuga_earth_kingdom_hierarchy.drawio",
        }
    ],
    "56": [
        {
            "id": "satya_yuga_earth_kingdom_hierarchy",
            "title_en": "Satya Yuga — Kingdom Hierarchy of Earth (From Brahma's Sons)",
            "title_ta": "சத்ய யுகம் — பிரம்மாவின் புதல்வர்களிலிருந்து பூமியின் அரசு மரபு",
            "jpg": "assets/diagrams/scroll_atlas/satya_yuga_earth_kingdom_hierarchy.jpg",
            "pdf": "assets/diagrams/scroll_atlas/satya_yuga_earth_kingdom_hierarchy.pdf",
            "drawio": "assets/diagrams/scroll_atlas/satya_yuga_earth_kingdom_hierarchy.drawio",
        }
    ],
}


def render_one(drawio_path: Path, force: bool = False) -> tuple[str, bool, str]:
    jpg_path = drawio_path.with_suffix(".jpg")
    pdf_path = drawio_path.with_suffix(".pdf")
    if not force and jpg_path.exists() and pdf_path.exists() and jpg_path.stat().st_size > 40_000 and pdf_path.stat().st_size > 20_000:
        return (drawio_path.name, True, "cached")

    with tempfile.TemporaryDirectory() as td:
        tmp_png = Path(td) / "out.png"
        env = os.environ.copy()
        env["HOME"] = td  # isolated Electron profile per worker for safe concurrency

        # 1. Export crisp 2200px PNG -> optimize to high-quality 2000px web JPG
        cmd_png = [
            "xvfb-run", "-a", DRAWIO_BIN, "-x", "-f", "png", "--width", "2200",
            "-o", str(tmp_png), str(drawio_path), "--disable-gpu", "--no-sandbox",
        ]
        r1 = subprocess.run(cmd_png, env=env, capture_output=True, text=True, timeout=60)
        if r1.returncode != 0 or not tmp_png.exists():
            return (drawio_path.name, False, f"png failed: {r1.stderr[-200:]}")

        im = Image.open(tmp_png).convert("RGB")
        if im.width > 2000:
            nh = int(im.height * (2000 / im.width))
            im = im.resize((2000, nh), Image.Resampling.LANCZOS)
        im.save(jpg_path, format="JPEG", quality=91, optimize=True, progressive=True)

        # 2. Export crisp vector PDF (for downloads & textbook PDF injection)
        cmd_pdf = [
            "xvfb-run", "-a", DRAWIO_BIN, "-x", "-f", "pdf",
            "-o", str(pdf_path), str(drawio_path), "--disable-gpu", "--no-sandbox",
        ]
        r2 = subprocess.run(cmd_pdf, env=env, capture_output=True, text=True, timeout=60)
        if r2.returncode != 0 or not pdf_path.exists():
            return (drawio_path.name, False, f"pdf failed: {r2.stderr[-200:]}")

    return (drawio_path.name, True, f"jpg={jpg_path.stat().st_size//1024}KB pdf={pdf_path.stat().st_size//1024}KB")


def main() -> None:
    force = "--force" in sys.argv
    workers = 4

    # Convert Satya Yuga featured PNG -> optimized web JPG (remove oversized .png/.svg from git repo)
    sy_png = ATLAS_DIR / "satya_yuga_earth_kingdom_hierarchy.png"
    sy_jpg = ATLAS_DIR / "satya_yuga_earth_kingdom_hierarchy.jpg"
    if sy_png.exists():
        im = Image.open(sy_png).convert("RGB")
        if im.width > 2200:
            im = im.resize((2200, int(im.height * (2200 / im.width))), Image.Resampling.LANCZOS)
        im.save(sy_jpg, format="JPEG", quality=92, optimize=True, progressive=True)
        sy_png.unlink(missing_ok=True)
    (ATLAS_DIR / "satya_yuga_earth_kingdom_hierarchy.svg").unlink(missing_ok=True)

    drawios = sorted(p for p in ATLAS_DIR.glob("book_*.drawio"))
    print(f"Rendering {len(drawios)} book Scroll Atlases with {workers} parallel workers...")

    ok_count = 0
    failed = []
    with ThreadPoolExecutor(max_workers=workers) as ex:
        futs = {ex.submit(render_one, p, force): p for p in drawios}
        for i, fut in enumerate(as_completed(futs), 1):
            name, ok, msg = fut.result()
            if ok:
                ok_count += 1
                if i % 10 == 0 or i == len(drawios):
                    print(f"[{i}/{len(drawios)}] OK {name}: {msg}", flush=True)
            else:
                failed.append((name, msg))
                print(f"[{i}/{len(drawios)}] FAIL {name}: {msg}", flush=True)

    # Build manifest data/scroll_atlases.json
    cat = json.loads((REPO / "data" / "catalog.json").read_text(encoding="utf-8"))
    manifest = {"version": "2026.1", "total_books": 0, "books": {}}
    for b in cat["books"]:
        key = str(b["key"])
        slug = b["slug"]
        base = f"book_{key}_{slug}"
        drawio_f = ATLAS_DIR / f"{base}.drawio"
        jpg_f = ATLAS_DIR / f"{base}.jpg"
        pdf_f = ATLAS_DIR / f"{base}.pdf"
        spec_f = SPEC_DIR / f"book_{key}.json"
        if jpg_f.exists() and pdf_f.exists():
            title = b.get("title_en", slug)
            if spec_f.exists():
                try:
                    title = json.loads(spec_f.read_text(encoding="utf-8")).get("title", title)
                except Exception:
                    pass
            manifest["books"][key] = {
                "key": key,
                "slug": slug,
                "title_en": title,
                "title_ta": b.get("title_ta", ""),
                "jpg": f"assets/diagrams/scroll_atlas/{base}.jpg",
                "pdf": f"assets/diagrams/scroll_atlas/{base}.pdf",
                "drawio": f"assets/diagrams/scroll_atlas/{base}.drawio" if drawio_f.exists() else "",
                "bonus": BONUS_ATLASES.get(key, []),
            }
    manifest["total_books"] = len(manifest["books"])
    out_manifest = REPO / "data" / "scroll_atlases.json"
    out_manifest.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Done: {ok_count}/{len(drawios)} rendered, {len(failed)} failed. Manifest: {out_manifest} ({manifest['total_books']} books)")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
