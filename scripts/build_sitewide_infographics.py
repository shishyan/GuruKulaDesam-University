#!/usr/bin/env python3
"""Build AntV Infographic packs across ALL non-book learning hubs of gurukuladesam.org:
  1. All 108 Life-Mastery & Counseling Courses (/courses/<id>/) -> data/chapter_infographics/course_<id>.json
  2. All 7 Academy Level pages (/levels/level-1-seeker/ .. level-7-fellow/) -> data/chapter_infographics/levels.json
  3. All 7 Site Learning Hubs (/courses/, /levels/, /school/, /college/, /university/, /academy/, /counseling/) -> data/chapter_infographics/site_hubs.json

Uses 100% zero-overlap AntV templates (Flow / Cards / Mind Map / Vertical Roadmap Track) and
meaning-based 4-language (EN / TA / HI / TE) book titles with zero Tamil transliterations.
"""

from __future__ import annotations

import html
import json
import re
from pathlib import Path

from build_chapter_infographics import PALETTES, clean_str, pick_icon, shorten

REPO = Path("/home/shishyan/GitHub/GuruKulaDesam-University")
OUT_DIR = REPO / "data" / "chapter_infographics"


def resolve_course_art(c_item: dict, detail: dict) -> str:
    for cand_dir, fld in [
        ("assets/recovery", detail.get("recovery_image") or c_item.get("recovery_image")),
        ("assets/chapters", detail.get("hero_image")),
        ("assets/chapters", c_item.get("recovery_image")),
    ]:
        if fld:
            stem = Path(fld).stem
            for ext in (".jpg", ".png", ".webp"):
                p = REPO / cand_dir / (stem + ext)
                if p.exists():
                    return f"{cand_dir}/{stem}{ext}"
    return "assets/chapters/temple_bell_morning.jpg"


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    cat = json.loads((REPO / "data" / "catalog.json").read_text(encoding="utf-8"))
    book_map = {str(b["key"]): b for b in cat["books"]}
    academy = json.loads((REPO / "data" / "academy_levels.json").read_text(encoding="utf-8"))
    courses_data = json.loads((REPO / "data" / "character_courses.json").read_text(encoding="utf-8"))
    cert_tracks = json.loads((REPO / "data" / "certification_tracks.json").read_text(encoding="utf-8"))

    hi_raw = {}
    te_raw = {}
    for fn in ("hi_core.json", "hi_books.json"):
        p = REPO / "data" / "i18n" / fn
        if p.exists():
            hi_raw.update(json.loads(p.read_text(encoding="utf-8")))
    for fn in ("te_core.json", "te_books.json"):
        p = REPO / "data" / "i18n" / fn
        if p.exists():
            te_raw.update(json.loads(p.read_text(encoding="utf-8")))
    hi_map = {html.unescape(k).strip(): html.unescape(v).strip() for k, v in hi_raw.items()}
    te_map = {html.unescape(k).strip(): html.unescape(v).strip() for k, v in te_raw.items()}

    def tr_hi(en_s: str) -> str:
        s = clean_str(en_s)
        return hi_map.get(s, s)

    def tr_te(en_s: str) -> str:
        s = clean_str(en_s)
        return te_map.get(s, s)

    # =========================================================================
    # 1. ALL 108 LIFE-MASTERY & COUNSELING COURSES -> course_<id>.json
    # =========================================================================
    courses = courses_data.get("courses", [])
    tpl_cycle = [
        "sequence-roadmap-vertical-simple",
        "sequence-snake-steps-compact-card",
        "list-grid-badge-card",
        "hierarchy-mindmap-branch-gradient-capsule-item",
    ]
    course_count = 0
    for idx, c in enumerate(courses):
        cid = c["id"]
        c_file = REPO / "data" / "counseling" / f"{cid}.json"
        detail = json.loads(c_file.read_text(encoding="utf-8")) if c_file.exists() else {}
        sessions = detail.get("sessions") or []

        title_en = clean_str(detail.get("book_title_en") or c.get("title_en") or cid)
        title_ta = clean_str(detail.get("book_title_ta") or c.get("title_ta") or title_en)
        sub_en = clean_str(detail.get("subtitle_en") or c.get("wish_en") or f"{c.get('duration', '1 Month')} Guided Vedic Transformation")
        sub_ta = clean_str(detail.get("subtitle_ta") or c.get("category_ta") or title_ta)

        items = []
        if sessions:
            for si, s in enumerate(sessions[:7]):
                s_en = clean_str(s.get("title_en") or f"Session {si+1}")
                s_ta = clean_str(s.get("title_ta") or s_en)
                ph_en = clean_str(s.get("phase_en") or s.get("timeline_en") or f"Step {si+1}")
                ph_ta = clean_str(s.get("phase_ta") or s.get("timeline_ta") or f"படி {si+1}")
                icon = pick_icon(f"{s_en} {ph_en} {c.get('category','')}", si)
                items.append({
                    "code": f"S{si+1}",
                    "icon": icon,
                    "label": {
                        "en": shorten(s_en, 34),
                        "ta": shorten(s_ta, 32),
                        "hi": shorten(tr_hi(s_en), 34),
                        "te": shorten(tr_te(s_en), 34),
                    },
                    "desc": {
                        "en": shorten(ph_en, 64),
                        "ta": shorten(ph_ta, 64),
                        "hi": shorten(tr_hi(ph_en), 64),
                        "te": shorten(tr_te(ph_en), 64),
                    },
                })
        else:
            missions_en = c.get("missions_en") or []
            missions_ta = c.get("missions_ta") or []
            for mi, me in enumerate(missions_en[:6]):
                mt = missions_ta[mi] if mi < len(missions_ta) else me
                items.append({
                    "code": f"M{mi+1}",
                    "icon": pick_icon(me, mi),
                    "label": {
                        "en": f"Mission {mi+1}",
                        "ta": f"பயிற்சி {mi+1}",
                        "hi": f"अभ्यास {mi+1}",
                        "te": f"అభ్యాసం {mi+1}",
                    },
                    "desc": {
                        "en": shorten(me, 68),
                        "ta": shorten(mt, 68),
                        "hi": shorten(tr_hi(me), 68),
                        "te": shorten(tr_te(me), 68),
                    },
                })

        # Build visual Transformation Choice Guide (Challenge Trap vs. Dharmic Mastery)
        pain_en = clean_str(c.get("pain_en") or "")
        wish_en = clean_str(c.get("wish_en") or "")
        missions_en = c.get("missions_en") or []
        compare_obj = None
        if pain_en and wish_en:
            left_items = [{"label": shorten(pain_en, 68), "desc": clean_str(c.get("archetype_en") or "Starting Challenge")}]
            right_items = [{"label": shorten(wish_en, 68), "desc": clean_str(c.get("duration") or "Honest Transformation")}]
            for mi, m_txt in enumerate(missions_en[:2]):
                right_items.append({"label": shorten(m_txt, 68), "desc": f"Daily Action {mi+1}"})
            if detail.get("no_shortcut_vow_en"):
                left_items.append({"label": "Seeking quick shortcuts or surface fixes", "desc": "Old habit loop"})
                right_items.append({"label": shorten(detail["no_shortcut_vow_en"], 68), "desc": "Vedic No-Shortcut Vow"})
            compare_obj = {
                "left_label": {"en": "Habit Trap", "ta": "தடைப் பழக்கம்", "hi": "बाधक आदत", "te": "అడ్డుపడే అలవాటు"},
                "right_label": {"en": "Vedic Mastery", "ta": "வேத மீட்பு", "hi": "वैदिक रूपांतरण", "te": "వైదిక మార్పు"},
                "left_items": left_items,
                "right_items": right_items,
            }

        pack = {
            "pack_id": f"course_{cid}",
            "palette": PALETTES[idx % len(PALETTES)],
            "chapters": [{
                "ch_num": c.get("num", idx + 1),
                "template": tpl_cycle[idx % len(tpl_cycle)],
                "art_path": resolve_course_art(c, detail),
                "kicker": {
                    "en": f"Course Visual Roadmap · {c.get('duration', 'Guided')} · {c.get('category', 'Life Mastery')}",
                    "ta": f"பயிற்சி காட்சி வரைபடம் · {c.get('category_ta', 'வாழ்வியல் மீட்பு')}",
                    "hi": f"पाठ्यक्रम दृश्य मानचित्र · {tr_hi(c.get('category', 'Life Mastery'))}",
                    "te": f"కోర్సు దృశ్య మార్గదర్శి · {tr_te(c.get('category', 'Life Mastery'))}",
                },
                "title": {
                    "en": title_en,
                    "ta": title_ta,
                    "hi": tr_hi(title_en),
                    "te": tr_te(title_en),
                },
                "big_idea": {
                    "en": shorten(sub_en, 96),
                    "ta": shorten(sub_ta, 96),
                    "hi": shorten(tr_hi(sub_en), 96),
                    "te": shorten(tr_te(sub_en), 96),
                },
                "items": items,
                "compare": compare_obj,
            }],
        }
        (OUT_DIR / f"course_{cid}.json").write_text(json.dumps(pack, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        course_count += 1

    # =========================================================================
    # 2. ALL 7 ACADEMY LEVEL PAGES -> levels.json
    # =========================================================================
    levels_pack = {"pack_id": "levels", "palette": PALETTES[0], "chapters": []}
    for li, lv in enumerate(academy["levels"]):
        ln = lv["level"]
        book_keys = [str(k) for k in lv.get("mandatory_books", [])] + [str(k) for k in lv.get("elective_books", [])]
        items = []
        for bi, bk in enumerate(book_keys[:7]):
            b = book_map.get(bk)
            if not b:
                continue
            is_core = bk in [str(x) for x in lv.get("mandatory_books", [])]
            role_en = "Mandatory Core Book" if is_core else "Recommended Elective"
            role_ta = "கட்டாய அடிப்படை நூல்" if is_core else "விருப்ப நூல்"
            role_hi = "अनिवार्य मुख्य पुस्तक" if is_core else "वैकल्पिक पुस्तक"
            role_te = "తప్పనిసరి మూల గ్రంథం" if is_core else "ఐచ్ఛిక గ్రంథం"
            s_en = b.get("short_en") or b["title_en"].split("—")[0].strip()
            s_ta = b.get("title_ta", s_en)
            s_hi = b.get("short_hi") or tr_hi(s_en)
            s_te = b.get("short_te") or tr_te(s_en)
            items.append({
                "code": f"B{bk}",
                "icon": pick_icon(f"{s_en} {b.get('title_en','')}", bi),
                "label": {"en": shorten(s_en, 32), "ta": shorten(s_ta, 30), "hi": shorten(s_hi, 32), "te": shorten(s_te, 32)},
                "desc": {
                    "en": f"{role_en} · {b.get('chapters', 7)} Chapters",
                    "ta": f"{role_ta} · {b.get('chapters', 7)} இயல்கள்",
                    "hi": f"{role_hi} · {b.get('chapters', 7)} अध्याय",
                    "te": f"{role_te} · {b.get('chapters', 7)} అధ్యాయాలు",
                },
            })
        levels_pack["chapters"].append({
            "ch_num": ln,
            "template": ["sequence-roadmap-vertical-simple", "list-grid-badge-card", "hierarchy-mindmap-branch-gradient-capsule-item", "sequence-snake-steps-compact-card"][li % 4],
            "art_path": f"assets/covers/en/book_{book_keys[0]}_en.jpg" if book_keys else "assets/chapters/temple_bell_morning.jpg",
            "kicker": {
                "en": f"Level {ln} Curriculum Infographic · {lv['color_name']} Crest · {lv['duration_en']}",
                "ta": f"நிலை {ln} பாடத்திட்ட வரைபடம் · {lv['color_ta']} · {lv['duration_ta']}",
                "hi": f"स्तर {ln} पाठ्यक्रम मानचित्र · {lv['duration_en']}",
                "te": f"స్థాయి {ln} పాఠ్యాంశ చిత్రపటం · {lv['duration_en']}",
            },
            "title": {
                "en": f"Level {ln}: {lv['rank_en']}",
                "ta": f"நிலை {ln}: {lv['rank_ta'].split('(')[0].strip()}",
                "hi": f"स्तर {ln}: {tr_hi(lv['rank_en'])}",
                "te": f"స్థాయి {ln}: {tr_te(lv['rank_en'])}",
            },
            "big_idea": {
                "en": shorten(lv["meaning_en"], 96),
                "ta": shorten(lv.get("rank_ta", lv["meaning_en"]), 96),
                "hi": shorten(tr_hi(lv["meaning_en"]), 96),
                "te": shorten(tr_te(lv["meaning_en"]), 96),
            },
            "items": items,
            "compare": None,
        })
    (OUT_DIR / "levels.json").write_text(json.dumps(levels_pack, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    # =========================================================================
    # 3. ALL SITE HUBS -> site_hubs.json
    #   Index 0: /levels/ & /academy/ (7-Level Maturation Roadmap)
    #   Index 1: /courses/ (108 Life-Mastery & Counseling Categories)
    #   Index 2: /school/ (Vedic School — Levels 1–4)
    #   Index 3: /college/ (Vedic College — Levels 5–6)
    #   Index 4: /university/ (Vedic University — Level 7 + Research & Livelihood)
    # =========================================================================
    # Hub 0: 7 Levels Roadmap
    h0_items = []
    for li, lv in enumerate(academy["levels"]):
        h0_items.append({
            "code": f"L{lv['level']}",
            "icon": ["sparkles", "book open", "compass", "flame", "crown", "brain", "sun"][li % 7],
            "label": {
                "en": f"L{lv['level']}: {lv['rank_en'].replace('Vedic Wisdom ', '')}",
                "ta": f"நிலை {lv['level']}: {lv['rank_ta'].split('(')[0].strip()}",
                "hi": f"स्तर {lv['level']}: {shorten(tr_hi(lv['rank_en']), 26)}",
                "te": f"స్థాయి {lv['level']}: {shorten(tr_te(lv['rank_en']), 26)}",
            },
            "desc": {
                "en": f"{lv['color_name']} · {lv['duration_en']} · {len(lv['mandatory_books'])} Core Books",
                "ta": f"{lv['color_ta']} · {lv['duration_ta']} · {len(lv['mandatory_books'])} கட்டாய நூல்கள்",
                "hi": f"{lv['duration_en']} · {len(lv['mandatory_books'])} मुख्य पुस्तकें",
                "te": f"{lv['duration_en']} · {len(lv['mandatory_books'])} మూల గ్రంథాలు",
            },
        })

    # Hub 1: 108 Courses grouped by category
    cat_counts: dict[str, tuple[str, int]] = {}
    for c in courses:
        ce = c.get("category", "Life Mastery")
        ct = c.get("category_ta", ce)
        prev = cat_counts.get(ce, (ct, 0))
        cat_counts[ce] = (ct, prev[1] + 1)
    h1_items = []
    for ci, (ce, (ct, cnt)) in enumerate(list(cat_counts.items())[:7]):
        h1_items.append({
            "code": f"C{ci+1}",
            "icon": pick_icon(ce, ci),
            "label": {"en": shorten(ce, 30), "ta": shorten(ct, 28), "hi": shorten(tr_hi(ce), 30), "te": shorten(tr_te(ce), 30)},
            "desc": {
                "en": f"{cnt} guided 1–3 month Vedic mini-books & recovery crests",
                "ta": f"{cnt} வேத வழிகாட்டிச் சிறுநூல்கள் & மீட்புப் பதக்கங்கள்",
                "hi": f"{cnt} मार्गदर्शित वैदिक लघु-पुस्तकें व अभ्यास",
                "te": f"{cnt} మార్గదర్శక వైదిక లఘు గ్రంథాలు & అభ్యాసాలు",
            },
        })

    # Hubs 2, 3, 4: School / College / University certifications
    def build_cert_hub(cert_idx: int, tpl: str, art: str) -> dict:
        cert = academy["certifications"][cert_idx]
        c_items = []
        # Gather mandatory books across this cert's levels (or tracks for university)
        seen = []
        for ln in cert["levels"]:
            lv = next(x for x in academy["levels"] if x["level"] == ln)
            for bk in lv["mandatory_books"]:
                if str(bk) not in seen:
                    seen.append(str(bk))
        for bi, bk in enumerate(seen[:7]):
            b = book_map.get(bk)
            if not b:
                continue
            s_en = b.get("short_en") or b["title_en"].split("—")[0].strip()
            s_ta = b.get("title_ta", s_en)
            c_items.append({
                "code": f"B{bk}",
                "icon": pick_icon(s_en, bi),
                "label": {"en": shorten(s_en, 30), "ta": shorten(s_ta, 28), "hi": shorten(b.get("short_hi") or tr_hi(s_en), 30), "te": shorten(b.get("short_te") or tr_te(s_en), 30)},
                "desc": {
                    "en": shorten(b["title_en"].split("—", 1)[-1].strip(), 60),
                    "ta": f"{b.get('chapters', 7)} இயல்கள் · {b.get('lessons', 49)} பாடங்கள்",
                    "hi": f"{b.get('chapters', 7)} अध्याय · {b.get('lessons', 49)} पाठ",
                    "te": f"{b.get('chapters', 7)} అధ్యాయాలు · {b.get('lessons', 49)} పాఠాలు",
                },
            })
        return {
            "ch_num": cert_idx + 1,
            "template": tpl,
            "art_path": art,
            "kicker": {
                "en": f"Certification Visual Pathway · {cert['duration_label']}",
                "ta": f"சான்றிதழ் காட்சிப் பாதை · {cert['duration_label']}",
                "hi": f"प्रमाणन दृश्य पथ · {cert['duration_label']}",
                "te": f"ధృవీకరణ దృశ్య మార్గం · {cert['duration_label']}",
            },
            "title": {
                "en": cert["name_en"],
                "ta": cert["name_ta"],
                "hi": tr_hi(cert["name_en"]),
                "te": tr_te(cert["name_en"]),
            },
            "big_idea": {
                "en": shorten(cert["summary_en"], 96),
                "ta": shorten(cert["name_ta"], 96),
                "hi": shorten(tr_hi(cert["summary_en"]), 96),
                "te": shorten(tr_te(cert["summary_en"]), 96),
            },
            "items": c_items,
            "compare": None,
        }

    hubs_pack = {
        "pack_id": "site_hubs",
        "palette": PALETTES[1],
        "chapters": [
            {
                "ch_num": 1,
                "template": "sequence-roadmap-vertical-simple",
                "art_path": "assets/chapters/temple_bell_morning.jpg",
                "kicker": {
                    "en": "Academy Progression Infographic · 7 Sacred Levels",
                    "ta": "7 நிலை வேதக் கல்விப் பயண வரைபடம்",
                    "hi": "7-स्तरीय वैदिक शिक्षा यात्रा मानचित्र",
                    "te": "7-స్థాయిల వైదిక విద్యా మార్గదర్శి",
                },
                "title": {
                    "en": "7-Level Gurukula Maturation Journey",
                    "ta": "குருகுல 7 நிலை முன்னேற்றப் பாதை",
                    "hi": "7-स्तरीय गुरुकुल विकास यात्रा",
                    "te": "7-స్థాయిల గురుకుల ప్రగతి యాత్ర",
                },
                "big_idea": {
                    "en": "From Level 1 Seeker (Pre-KG) to Level 7 Fellow (PhD Research & Living Mastery)",
                    "ta": "நிலை 1 முதல் நிலை 7 பேரறிஞர் வரையிலான படிப்படியான முழுமைப் பயணம்",
                    "hi": "स्तर 1 साधक से स्तर 7 शोध अध्येता तक की संपूर्ण वैदिक यात्रा",
                    "te": "స్థాయి 1 సాధకుని నుండి స్థాయి 7 పరిశోధక విద్వాంసుని వరకు ప్రయాణం",
                },
                "items": h0_items,
                "compare": None,
            },
            {
                "ch_num": 2,
                "template": "list-grid-badge-card",
                "art_path": "assets/chapters/universal_anjali_prayer.jpg",
                "kicker": {
                    "en": "Life-Mastery & Counseling Visual Map · 108 Mini-Books",
                    "ta": "வாழ்வியல் & ஆலோசனைச் சிறுநூல்கள் காட்சி வரைபடம்",
                    "hi": "जीवन-कौशल व परामर्श पाठ्यक्रम मानचित्र",
                    "te": "జీవన నైపుణ్య & కౌన్సెలింగ్ కోర్సుల పటం",
                },
                "title": {
                    "en": "Guided Vedic Recovery & Character Tracks",
                    "ta": "வேத வாழ்வியல் மீட்பு & நற்பண்புப் பிரிவுகள்",
                    "hi": "वैदिक चरित्र निर्माण एवं जीवन परामर्श शाखाएँ",
                    "te": "వైదిక వ్యక్తిత్వ వికాస & కౌన్సెలింగ్ విభాగాలు",
                },
                "big_idea": {
                    "en": "Choose your real-life challenge and follow a zero-shortcut 1–3 month Vedic transformation track",
                    "ta": "உங்கள் வாழ்வியல் சவாலுக்கு ஏற்ற 1–3 மாத குறுக்குவழியற்ற வேத மீட்புப் பாதை",
                    "hi": "अपनी वास्तविक चुनौती चुनें और 1–3 माह के प्रामाणिक वैदिक मार्ग पर चलें",
                    "te": "మీ జీవిత సవాలును ఎంచుకొని 1–3 నెలల ప్రామాణిక వైదిక మార్గాన్ని అనుసరించండి",
                },
                "items": h1_items,
                "compare": None,
            },
            build_cert_hub(0, "sequence-snake-steps-compact-card", "assets/chapters/dharma_03_bird_water_pot_summer.jpg"),
            build_cert_hub(1, "hierarchy-mindmap-branch-gradient-capsule-item", "assets/chapters/grade3_pancha_bhuta_temples.jpg"),
            build_cert_hub(2, "sequence-roadmap-vertical-simple", "assets/chapters/thirukkural_valluvar.jpg"),
        ],
    }
    (OUT_DIR / "site_hubs.json").write_text(json.dumps(hubs_pack, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    print(f"Generated sitewide infographics: {course_count} courses + {len(levels_pack['chapters'])} levels + {len(hubs_pack['chapters'])} hubs = {course_count + len(levels_pack['chapters']) + len(hubs_pack['chapters'])} infographics!")


if __name__ == "__main__":
    main()
