#!/usr/bin/env python3
"""
Split all 31 oversized (>100MB) Vedic Wisdom Academy Color PDFs into fast,
Google-Drive-previewable per-chapter PDFs (<80MB each), upload to Google Drive
(gdrive:GuruKulaDesam/Vedic_777_Books/Chapter_PDFs/), and write exact Drive IDs
into data/chapter_pdfs.json.
"""
import json
import re
import subprocess
import sys
from pathlib import Path
from pypdf import PdfReader, PdfWriter

REPO = Path("/home/shishyan/GitHub/GuruKulaDesam-University")
BASE = Path("/home/shishyan/GoogleDrive_GuruKulaDesam/Vedic_777_Books")
OUT_TMP = Path("/tmp/vwa_chapter_pdfs")
OUT_TMP.mkdir(parents=True, exist_ok=True)
GDRIVE_DEST = "gdrive:GuruKulaDesam/Vedic_777_Books/Chapter_PDFs"

PDF_MAP = {
    "A": BASE / "Final_15_Book_K12_Iyal_Series/GradeA_Anbiyal_PreKG_Final.pdf",
    "B": BASE / "Final_15_Book_K12_Iyal_Series/GradeB_Ezhuthiyal_LKG_Final.pdf",
    "C": BASE / "Final_15_Book_K12_Iyal_Series/GradeC_Enniyal_UKG_Final.pdf",
    "1": BASE / "Final_15_Book_K12_Iyal_Series/Grade01_Panbiyal_Final.pdf",
    "2": BASE / "Final_15_Book_K12_Iyal_Series/Grade02_Gunaviyal_Final.pdf",
    "3": BASE / "Final_15_Book_K12_Iyal_Series/Grade03_Kanmaviyal_Final.pdf",
    "4": BASE / "Final_15_Book_K12_Iyal_Series/Grade04_Thanmaviyal_Final.pdf",
    "5": BASE / "Final_15_Book_K12_Iyal_Series/Grade05_Andaviyal_Final.pdf",
    "6": BASE / "Final_15_Book_K12_Iyal_Series/Grade06_Bhakthiyiyal_Final.pdf",
    "7": BASE / "Final_15_Book_K12_Iyal_Series/Grade07_Vazhviyal_Final.pdf",
    "8": BASE / "Final_15_Book_K12_Iyal_Series/Grade08_Poruliyal_Final.pdf",
    "9": BASE / "Final_15_Book_K12_Iyal_Series/Grade09_Inbaviyal_Final.pdf",
    "10": BASE / "Final_15_Book_K12_Iyal_Series/Grade10_Meiyiyal_Final.pdf",
    "11": BASE / "Final_15_Book_K12_Iyal_Series/Grade11_Gnanaviyal_Final.pdf",
    "12": BASE / "Final_15_Book_K12_Iyal_Series/Grade12_Yogaviyal_Final.pdf",
    "13": BASE / "University_UG_PG_PhD_Series/UG01_Book13_Sutraviyal_Final.pdf",
    "14": BASE / "University_UG_PG_PhD_Series/UG02_Book14_Vedangaviyal_Final.pdf",
    "15": BASE / "University_UG_PG_PhD_Series/UG03_Book15_Ramayanaviyal_Final.pdf",
    "16": BASE / "University_UG_PG_PhD_Series/UG04_Book16_Bharataviyal_Final.pdf",
    "17": BASE / "University_UG_PG_PhD_Series/UG05_Book17_Ilakkanaviyal_Final.pdf",
    "18": BASE / "University_UG_PG_PhD_Series/UG06_Book18_Shastraviyal_Final.pdf",
    "19": BASE / "University_UG_PG_PhD_Series/PG01_Book19_VedaMantraviyal_Final.pdf",
    "20": BASE / "University_UG_PG_PhD_Series/PG02_Book20_Agamaviyal_Final.pdf",
    "21": BASE / "University_UG_PG_PhD_Series/PG03_Book21_Bhashyaviyal_Final.pdf",
    "22": BASE / "University_UG_PG_PhD_Series/PG04_Book22_Upavedaviyal_Final.pdf",
    "23": BASE / "University_UG_PG_PhD_Series/PG05_Book23_PuranaVasishthaviyal_Final.pdf",
    "24": BASE / "University_UG_PG_PhD_Series/PG06_Book24_MadalayaMarabiyal_Final.pdf",
    "25": BASE / "University_UG_PG_PhD_Series/PhD01_Book25_VadaShastra_Final.pdf",
    "26": BASE / "University_UG_PG_PhD_Series/PhD02_Book26_OlaiChuvadiyiyal_Final.pdf",
    "27": BASE / "University_UG_PG_PhD_Series/PhD03_Book27_SamarasaSampradaya_Final.pdf",
    "28": BASE / "University_UG_PG_PhD_Series/PhD04_Book28_KovilAgamaDharma_Final.pdf",
}


def find_chapter_starts(pdf_path: Path, num_chapters: int, total_pages: int):
    """Detect exact 0-based start pages of இயல் 1..N via pdftotext form-feed split, with clean fallback."""
    try:
        res = subprocess.run(["pdftotext", str(pdf_path), "-"], capture_output=True, text=True, timeout=60)
        pages_txt = res.stdout.split("\x0c")
    except Exception:
        pages_txt = []

    starts = {}
    # Skip front matter (first ~8 pages) where TOC lists all chapter titles
    skip = min(8, max(2, total_pages // 30))
    for p_idx in range(skip, min(len(pages_txt), total_pages)):
        txt = pages_txt[p_idx].strip()
        if not txt or len(txt) > 900:
            # Chapter full-page cover cards are concise (<900 chars)
            continue
        m = re.search(r"இயல்\s*(\d+)", txt)
        if m:
            ch_num = int(m.group(1))
            if 1 <= ch_num <= num_chapters and ch_num not in starts:
                # Ensure strictly monotonic order
                prev_p = starts.get(ch_num - 1, -1)
                if p_idx > prev_p:
                    starts[ch_num] = p_idx

    if len(starts) == num_chapters:
        return [starts[i] for i in range(1, num_chapters + 1)]

    # Proportional fallback after front matter
    body_start = min(8, total_pages - num_chapters)
    span = max(1, total_pages - body_start)
    return [body_start + int(i * span / num_chapters) for i in range(num_chapters)]


def compress_if_large(pdf_file: Path, max_mb: float = 75.0):
    if pdf_file.stat().st_size <= max_mb * 1024 * 1024:
        return
    tmp_out = pdf_file.with_suffix(".opt.pdf")
    cmd = [
        "gs", "-sDEVICE=pdfwrite", "-dCompatibilityLevel=1.4",
        "-dPDFSETTINGS=/ebook", "-dNOPAUSE", "-dQUIET", "-dBATCH",
        f"-sOutputFile={tmp_out}", str(pdf_file),
    ]
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode == 0 and tmp_out.exists() and tmp_out.stat().st_size > 100_000:
        tmp_out.replace(pdf_file)
    elif tmp_out.exists():
        tmp_out.unlink()


def main():
    cat = json.loads((REPO / "data/catalog.json").read_text(encoding="utf-8"))
    books_by_key = {str(b["key"]): b for b in cat["books"]}

    # Support optional subset via CLI args (e.g., priority books first)
    keys = sys.argv[1:] if len(sys.argv) > 1 else list(PDF_MAP.keys())
    meta_ranges = {}

    for k in keys:
        src = PDF_MAP.get(k)
        if not src or not src.exists():
            print(f"[SKIP] Book {k}: source missing")
            continue
        bmeta = books_by_key.get(k, {})
        num_ch = int(bmeta.get("chapters") or 7)
        book_out = OUT_TMP / f"Book_{k}"
        book_out.mkdir(parents=True, exist_ok=True)

        reader = PdfReader(str(src))
        total_pages = len(reader.pages)
        starts = find_chapter_starts(src, num_ch, total_pages)
        meta_ranges[k] = []

        for ci in range(num_ch):
            # Include cover + TOC pages only in Ch1? No: keep Ch1 starting at its chapter opener (plus cover page 0!)
            p_start = starts[ci]
            p_end = starts[ci + 1] if ci + 1 < num_ch else total_pages
            out_file = book_out / f"Book_{k}_Ch{ci+1:02d}.pdf"
            if not out_file.exists():
                writer = PdfWriter()
                if ci == 0 and p_start > 0:
                    writer.add_page(reader.pages[0])  # Cover page
                for pi in range(p_start, p_end):
                    writer.add_page(reader.pages[pi])
                with open(out_file, "wb") as fh:
                    writer.write(fh)
                compress_if_large(out_file, max_mb=72.0)
            sz = out_file.stat().st_size / (1024 * 1024)
            meta_ranges[k].append({
                "ch": ci + 1,
                "filename": out_file.name,
                "pages": f"{p_start+1}-{p_end}",
                "size_mb": round(sz, 1),
            })
        print(f"[OK] Book {k}: split {total_pages}p -> {num_ch} chapter PDFs ({sum(x['size_mb'] for x in meta_ranges[k]):.1f} MB total)", flush=True)

        # Upload this book immediately so progress is persisted incrementally!
        subprocess.run(
            ["rclone", "copy", str(book_out), f"{GDRIVE_DEST}/Book_{k}", "--transfers", "4", "--fast-list"],
            check=False,
        )
        # Clean local /tmp PDFs for this book right after upload to keep SSD tidy
        for f in book_out.glob("*.pdf"):
            f.unlink()

    # Fetch all Drive File IDs cleanly via rclone lsjson
    ls_res = subprocess.run(["rclone", "lsjson", "-R", "--files-only", GDRIVE_DEST], capture_output=True, text=True, check=True)
    items = json.loads(ls_res.stdout or "[]")
    out_json_path = REPO / "data/chapter_pdfs.json"
    existing = json.loads(out_json_path.read_text(encoding="utf-8")) if out_json_path.exists() else {}

    for it in items:
        m = re.match(r"Book_([^/]+)/Book_[^_]+_Ch(\d+)\.pdf$", it.get("Path", ""))
        if not m:
            continue
        bk, ch_i = m.group(1), int(m.group(2))
        existing.setdefault(bk, {})
        existing[bk][str(ch_i)] = {
            "id": it["ID"],
            "name": it["Name"],
            "size_mb": round(it.get("Size", 0) / (1024 * 1024), 1),
            "preview_url": f"https://drive.google.com/file/d/{it['ID']}/preview",
            "view_url": f"https://drive.google.com/file/d/{it['ID']}/view",
        }
    out_json_path.write_text(json.dumps(existing, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"SAVED {out_json_path}: {len(existing)} books indexed with chapter PDFs!")


if __name__ == "__main__":
    main()
