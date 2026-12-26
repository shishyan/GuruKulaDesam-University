#!/usr/bin/env python3
"""Insert each book's Illuminated Scroll Atlas vector PDF page cleanly into:
1. All 31 pre-built Color PDFs (Final_15_Book_K12_Iyal_Series & University_UG_PG_PhD_Series)
2. All 28 Clean B&W Print PDFs (BW_Print_Editions — converted cleanly to grayscale print-ready PDF page)

Safety & Idempotency:
- Stamps PDF metadata /GKD_Scroll_Atlas_Page with exact 0-based index inserted, so re-running
  replaces the previous atlas page in-place instead of ever duplicating pages!
- Inserts right after Front Matter / Table of Contents (just before Chapter 1, or page index 2),
  preserving 100% of existing textbook pages.
- Also injects the featured Satya Yuga Earth Kingdom Hierarchy page into Book 5 (Andaviyal).
"""

from __future__ import annotations

import io
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from PIL import Image, ImageOps
from pypdf import PdfReader, PdfWriter

REPO = Path("/home/shishyan/GitHub/GuruKulaDesam-University")
V777 = Path("/home/shishyan/GoogleDrive_GuruKulaDesam/Vedic_777_Books")
K12_DIR = V777 / "Final_15_Book_K12_Iyal_Series"
UNI_DIR = V777 / "University_UG_PG_PhD_Series"

COLOR_PDF_MAP = {
    "A": K12_DIR / "GradeA_Anbiyal_PreKG_Final.pdf",
    "B": K12_DIR / "GradeB_Ezhuthiyal_LKG_Final.pdf",
    "C": K12_DIR / "GradeC_Enniyal_UKG_Final.pdf",
    "1": K12_DIR / "Grade01_Panbiyal_Final.pdf",
    "2": K12_DIR / "Grade02_Gunaviyal_Final.pdf",
    "3": K12_DIR / "Grade03_Kanmaviyal_Final.pdf",
    "4": K12_DIR / "Grade04_Thanmaviyal_Final.pdf",
    "5": K12_DIR / "Grade05_Andaviyal_Final.pdf",
    "6": K12_DIR / "Grade06_Bhakthiyiyal_Final.pdf",
    "7": K12_DIR / "Grade07_Vazhviyal_Final.pdf",
    "8": K12_DIR / "Grade08_Poruliyal_Final.pdf",
    "9": K12_DIR / "Grade09_Inbaviyal_Final.pdf",
    "10": K12_DIR / "Grade10_Meiyiyal_Final.pdf",
    "11": K12_DIR / "Grade11_Gnanaviyal_Final.pdf",
    "12": K12_DIR / "Grade12_Yogaviyal_Final.pdf",
    "13": UNI_DIR / "UG01_Book13_Sutraviyal_Final.pdf",
    "14": UNI_DIR / "UG02_Book14_Vedangaviyal_Final.pdf",
    "15": UNI_DIR / "UG03_Book15_Ramayanaviyal_Final.pdf",
    "16": UNI_DIR / "UG04_Book16_Bharataviyal_Final.pdf",
    "17": UNI_DIR / "UG05_Book17_Ilakkanaviyal_Final.pdf",
    "18": UNI_DIR / "UG06_Book18_Shastraviyal_Final.pdf",
    "19": UNI_DIR / "PG01_Book19_VedaMantraviyal_Final.pdf",
    "20": UNI_DIR / "PG02_Book20_Agamaviyal_Final.pdf",
    "21": UNI_DIR / "PG03_Book21_Bhashyaviyal_Final.pdf",
    "22": UNI_DIR / "PG04_Book22_Upavedaviyal_Final.pdf",
    "23": UNI_DIR / "PG05_Book23_PuranaVasishthaviyal_Final.pdf",
    "24": UNI_DIR / "PG06_Book24_MadalayaMarabiyal_Final.pdf",
    "25": UNI_DIR / "PhD01_Book25_VadaShastra_Final.pdf",
    "26": UNI_DIR / "PhD02_Book26_OlaiChuvadiyiyal_Final.pdf",
    "27": UNI_DIR / "PhD03_Book27_SamarasaSampradaya_Final.pdf",
    "28": UNI_DIR / "PhD04_Book28_KovilAgamaDharma_Final.pdf",
}


def find_bw_pdf(color_pdf: Path) -> Path | None:
    bw_dir = color_pdf.parent / "BW_Print_Editions"
    if not bw_dir.exists():
        return None
    stem_base = color_pdf.stem.replace("_Final", "")
    for cand in sorted(bw_dir.glob("*.pdf")):
        if stem_base.lower() in cand.stem.lower():
            return cand
    return None


def make_bw_pdf_page(jpg_path: Path) -> PdfReader:
    """Create a crisp high-contrast print-ready grayscale PDF page from the Scroll Atlas JPG."""
    im = Image.open(jpg_path).convert("L")
    im = ImageOps.autocontrast(im, cutoff=0.5)
    buf = io.BytesIO()
    im.save(buf, format="PDF", resolution=200.0)
    buf.seek(0)
    return PdfReader(buf)


def inject_atlas_pages(target_pdf: Path, atlas_pdf_paths: list[Path], is_bw: bool = False, jpg_paths: list[Path] | None = None) -> tuple[bool, str]:
    if not target_pdf.exists():
        return (False, "missing")
    reader = PdfReader(str(target_pdf))
    total = len(reader.pages)
    if total < 2:
        return (False, "too_short")

    # Idempotency: check if we previously injected atlas pages
    meta = reader.metadata or {}
    prev_tag = str(meta.get("/GKD_Scroll_Atlas_Range", ""))
    skip_indices: set[int] = set()
    if prev_tag and ":" in prev_tag:
        try:
            a, b = map(int, prev_tag.split(":"))
            skip_indices = set(range(a, b))
        except Exception:
            pass

    # Insert cleanly right after front cover + title/TOC (index 2)
    insert_at = min(2, total)
    writer = PdfWriter()
    if reader.metadata:
        writer.add_metadata({k: str(v) for k, v in reader.metadata.items() if isinstance(k, str) and v is not None})

    inserted_pages = []
    if is_bw and jpg_paths:
        for jp in jpg_paths:
            if jp.exists():
                bw_r = make_bw_pdf_page(jp)
                inserted_pages.append(bw_r.pages[0])
    else:
        for ap in atlas_pdf_paths:
            if ap.exists():
                ar = PdfReader(str(ap))
                inserted_pages.append(ar.pages[0])

    if not inserted_pages:
        return (False, "no_atlas_pages")

    out_idx = 0
    orig_written = 0
    ins_start = None
    ins_end = None
    for idx in range(total):
        if idx in skip_indices:
            continue
        if orig_written == insert_at and ins_start is None:
            ins_start = out_idx
            for pg in inserted_pages:
                writer.add_page(pg)
                out_idx += 1
            ins_end = out_idx
        writer.add_page(reader.pages[idx])
        out_idx += 1
        orig_written += 1

    if ins_start is None:
        ins_start = out_idx
        for pg in inserted_pages:
            writer.add_page(pg)
            out_idx += 1
        ins_end = out_idx

    writer.add_metadata({
        "/GKD_Scroll_Atlas_Version": "2026.1",
        "/GKD_Scroll_Atlas_Range": f"{ins_start}:{ins_end}",
    })

    # Write safely to temp file on SSD then atomically replace target
    with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tf:
        tmp_path = Path(tf.name)
    try:
        with open(tmp_path, "wb") as fh:
            writer.write(fh)
        # Validate resulting PDF opens cleanly
        vr = PdfReader(str(tmp_path))
        assert len(vr.pages) == out_idx
        subprocess.run(["cp", str(tmp_path), str(target_pdf)], check=True)
    finally:
        tmp_path.unlink(missing_ok=True)

    return (True, f"pages {total}->{out_idx} (atlas@{ins_start}:{ins_end})")


def main() -> None:
    manifest = json.loads((REPO / "data" / "scroll_atlases.json").read_text(encoding="utf-8"))
    books_map = manifest.get("books", {})
    keys = sys.argv[1:] if len(sys.argv) > 1 else list(COLOR_PDF_MAP.keys())

    color_ok, bw_ok = 0, 0
    for key in keys:
        entry = books_map.get(key)
        color_pdf = COLOR_PDF_MAP.get(key)
        if not entry or not color_pdf:
            continue

        pdf_list = [REPO / entry["pdf"]]
        jpg_list = [REPO / entry["jpg"]]
        for bonus in entry.get("bonus", []):
            pdf_list.append(REPO / bonus["pdf"])
            jpg_list.append(REPO / bonus["jpg"])

        ok_c, msg_c = inject_atlas_pages(color_pdf, pdf_list, is_bw=False)
        if ok_c:
            color_ok += 1
        print(f"[COLOR] Book {key:>2} ({color_pdf.name}): {'OK' if ok_c else 'SKIP'} {msg_c}", flush=True)

        bw_pdf = find_bw_pdf(color_pdf)
        if bw_pdf:
            ok_b, msg_b = inject_atlas_pages(bw_pdf, pdf_list, is_bw=True, jpg_paths=jpg_list)
            if ok_b:
                bw_ok += 1
            print(f"[B&W  ] Book {key:>2} ({bw_pdf.name}): {'OK' if ok_b else 'SKIP'} {msg_b}", flush=True)

    print(f"Summary: {color_ok} Color PDFs updated, {bw_ok} B&W Print PDFs updated.")


if __name__ == "__main__":
    main()
