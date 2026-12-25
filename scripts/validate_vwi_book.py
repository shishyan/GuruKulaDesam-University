#!/usr/bin/env python3
"""Strict schema validator for Vedic Wisdom Institute book JSONs (data/books/book<KEY>.json)."""
import json
import sys
from pathlib import Path

ROOT = Path("/home/shishyan/GitHub/GuruKulaDesam-University")
CHAPTER_IMG_DIR = ROOT / "assets" / "chapters"
VALID_IMAGES = {p.name for p in CHAPTER_IMG_DIR.glob("*.jpg")} | {p.name for p in CHAPTER_IMG_DIR.glob("*.png")}

REQ_TOP = [
    "grade", "book_num", "tier", "tier_ta", "title_ta", "title_en",
    "stage_ta", "sources_line", "cover_image", "curriculum_profile", "chapters",
]
REQ_CH = ["num", "ch_num", "neri_badge", "title_ta", "title_en", "hero_image", "intro", "learning_outcomes", "lessons"]
REQ_LES = [
    "code", "title_ta", "title_en", "verse_ta", "translit", "source",
    "padavurai", "meaning", "exposition_paragraphs", "key_takeaway",
    "story_placement", "story_title", "story_source", "story_paragraphs",
    "story_moral", "story_questions", "image", "image_2",
    "questions", "question_answers", "duty_3ds", "activity", "parent_note",
    "sacred_text_study", "scholarly_reading",
]
Q_KEYS = ["what", "how", "who", "when", "where", "why", "while"]
D3_KEYS = ["kadamai", "kattuppadu", "kanniyam"]
STS_KEYS = ["text_type_ta", "tradition_ta", "stanzas_ta", "stanzas_en", "word_by_word", "deep_commentary", "recitation_note"]


def validate_book(path: Path) -> list[str]:
    errs = []
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except Exception as ex:
        return [f"JSON parse error: {ex}"]

    for k in REQ_TOP:
        if k not in data:
            errs.append(f"Missing top-level key: {k}")

    if data.get("cover_image") not in VALID_IMAGES:
        errs.append(f"Invalid cover_image: {data.get('cover_image')}")

    chapters = data.get("chapters", [])
    if not isinstance(chapters, list) or len(chapters) != 7:
        errs.append(f"Expected 7 chapters, got {len(chapters) if isinstance(chapters, list) else type(chapters)}")
        return errs

    total_lessons = 0
    for ci, ch in enumerate(chapters, 1):
        for k in REQ_CH:
            if k not in ch:
                errs.append(f"Ch{ci} missing key: {k}")
        if ch.get("hero_image") not in VALID_IMAGES:
            errs.append(f"Ch{ci} invalid hero_image: {ch.get('hero_image')}")
        lessons = ch.get("lessons", [])
        if not isinstance(lessons, list) or len(lessons) != 7:
            errs.append(f"Ch{ci} expected 7 lessons, got {len(lessons) if isinstance(lessons, list) else type(lessons)}")
            continue
        for li, ls in enumerate(lessons, 1):
            total_lessons += 1
            for k in REQ_LES:
                if k not in ls:
                    errs.append(f"Ch{ci}.L{li} missing key: {k}")
            for ik in ("image", "image_2"):
                if ls.get(ik) not in VALID_IMAGES:
                    errs.append(f"Ch{ci}.L{li} invalid {ik}: {ls.get(ik)}")
            for qd in ("questions", "question_answers"):
                d = ls.get(qd, {})
                for qk in Q_KEYS:
                    if not isinstance(d, dict) or not str(d.get(qk, "")).strip():
                        errs.append(f"Ch{ci}.L{li} missing {qd}.{qk}")
            d3 = ls.get("duty_3ds", {})
            for dk in D3_KEYS:
                if not isinstance(d3, dict) or not str(d3.get(dk, "")).strip():
                    errs.append(f"Ch{ci}.L{li} missing duty_3ds.{dk}")
            sts = ls.get("sacred_text_study", {})
            for sk in STS_KEYS:
                if not isinstance(sts, dict) or not sts.get(sk):
                    errs.append(f"Ch{ci}.L{li} missing sacred_text_study.{sk}")
            sr = ls.get("scholarly_reading", [])
            if not isinstance(sr, list) or len(sr) < 2:
                errs.append(f"Ch{ci}.L{li} scholarly_reading must have >=2 sections")
            if not isinstance(ls.get("exposition_paragraphs"), list) or len(ls.get("exposition_paragraphs", [])) < 2:
                errs.append(f"Ch{ci}.L{li} exposition_paragraphs must have >=2 paragraphs")
    if total_lessons != 49:
        errs.append(f"Total lessons expected 49, got {total_lessons}")
    return errs


if __name__ == "__main__":
    paths = [Path(a) for a in sys.argv[1:]]
    bad = 0
    for p in paths:
        es = validate_book(p)
        if es:
            bad += 1
            print(f"FAIL {p.name}: {len(es)} errors (first 8):")
            for e in es[:8]:
                print("  -", e)
        else:
            sz = p.stat().st_size // 1024
            print(f"PASS {p.name}: 7 chapters, 49 lessons, {sz} KB, 0 errors")
    sys.exit(1 if bad else 0)
