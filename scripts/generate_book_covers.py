#!/usr/bin/env python3
"""Generate museum-grade 600x800 (3:4) Front-Page Book Covers for Books 13..79
matching the royal South Indian Vedic Wisdom Institute aesthetic with HarfBuzz Tamil typography."""
import json
import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path("/home/shishyan/GitHub/GuruKulaDesam-University")
COVERS_DIR = ROOT / "assets" / "covers"
CHAPTERS_DIR = ROOT / "assets" / "chapters"
LOGO_PATH = ROOT / "assets" / "logo.png"

FONT_TA_BLACK = "/usr/share/fonts/truetype/noto/NotoSerifTamil-Black.ttf"
FONT_TA_BOLD = "/usr/share/fonts/truetype/noto/NotoSansTamil-Bold.ttf"
FONT_EN_SERIF_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_EN_SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"

# Jewel-tone royal palettes: (top_rgb, bottom_rgb, accent_gold_rgb, pill_bg_rgb)
PALETTES = {
    "UG":       ((12, 24, 54),  (18, 38, 82),  (245, 198, 92),  (28, 52, 108)),
    "PG":       ((28, 18, 66),  (48, 28, 104), (247, 203, 98),  (62, 38, 130)),
    "PhD":      ((62, 10, 28),  (104, 18, 46), (250, 206, 105), (126, 24, 58)),
    "Res_Teal": ((8, 44, 48),   (14, 78, 76),  (248, 206, 102), (18, 96, 92)),
    "Res_Ruby": ((58, 14, 24),  (92, 24, 36),  (250, 208, 108), (114, 30, 44)),
    "Res_Navy": ((14, 22, 52),  (26, 40, 92),  (248, 204, 98),  (36, 54, 118)),
    "Res_Plum": ((42, 16, 62),  (72, 28, 102), (249, 206, 104), (88, 36, 124)),
    "Res_Saff": ((62, 26, 10),  (98, 42, 14),  (252, 212, 112), (124, 54, 18)),
    "Res_Emer": ((10, 48, 32),  (18, 82, 54),  (248, 206, 102), (24, 102, 68)),
}
RES_CYCLE = ["Res_Teal", "Res_Navy", "Res_Plum", "Res_Saff", "Res_Emer", "Res_Ruby"]

# Planned 63..79 metadata so covers can be pre-generated cleanly even before wave finishes
PLANNED_63_79 = [
    {"key": "63", "tier": "Research", "title_ta": "சைவவியல்", "title_en": "Saivaviyal — Complete Shaivism & Twelve Thirumurais", "cover_image": "shiva_tripundram.jpg"},
    {"key": "64", "tier": "Research", "title_ta": "வைணவவியல்", "title_en": "Vaishnavaviyal — Twelve Azhwars, Pancharatra & Prapatti", "cover_image": "universal_anjali_prayer.jpg"},
    {"key": "65", "tier": "Research", "title_ta": "கௌமாரவியல்", "title_en": "Kaumaraviyal — Lord Murugan, Arupadaiveedu & Kanda Puranam", "cover_image": "sacred_peacock_grove.jpg"},
    {"key": "66", "tier": "Research", "title_ta": "காணாபத்தியவியல்", "title_en": "Ganapathiyaviyal — Vinayagar Agaval & 32 Forms of Ganapati", "cover_image": "temple_bell_morning.jpg"},
    {"key": "67", "tier": "Research", "title_ta": "சௌரவியல்", "title_en": "Sauraviyal — Vedic Surya, Gayatri & Aditya Hridayam", "cover_image": "grade12_vallalar_light_dissolution.jpg"},
    {"key": "68", "tier": "Research", "title_ta": "குருஞானவியல்", "title_en": "Gurugnanaviyal — Adi Shankara, Maha Periyava, Siddhars & Ramana", "cover_image": "dharma_09_guru_dakshina_reverence.jpg"},
    {"key": "69", "tier": "Research", "title_ta": "யாகவியல்", "title_en": "Yagaviyal — Vedic Yajna, Agnihotra & Pancha Maha Yajna", "cover_image": "grade6_pancha_maha_yajna.jpg"},
    {"key": "70", "tier": "Research", "title_ta": "சாதகவியல்", "title_en": "Sathakaviyal — Jataka Alankaram, Nadi & Tamil Jyotisha", "cover_image": "grade11_pancha_koshas.jpg"},
    {"key": "71", "tier": "Research", "title_ta": "விண்ணியல்", "title_en": "Vinniyal — Surya Siddhanta, Aryabhata & Cosmic Time Cycles", "cover_image": "mountain_cave_tapas.jpg"},
    {"key": "72", "tier": "Research", "title_ta": "கணிதவியல்", "title_en": "Kanithaviyal — Shulba Geometry, Zero, Lilavati & Tamil Kanitham", "cover_image": "scholar_palm_manuscript.jpg"},
    {"key": "73", "tier": "Research", "title_ta": "அகத்தியல்", "title_en": "Agathiyiyal — Maharishi Agastya, Pothigai & Father of Muttamil", "cover_image": "western_ghats_hermitage.jpg"},
    {"key": "74", "tier": "Research", "title_ta": "மனையியல்", "title_en": "Manaiyiyal — Manaiyadi Shastram, Mayamata & Tamil Vastu", "cover_image": "gurukulam_sacred_refuge.jpg"},
    {"key": "75", "tier": "Research", "title_ta": "தீர்த்தமியல்", "title_en": "Theerthamiyal — Sacred Rivers, Jyotirlingas & Pushkarinis", "cover_image": "wildlife_stream_harmony.jpg"},
    {"key": "76", "tier": "Research", "title_ta": "விரதமியல்", "title_en": "Virathamiyal — Ekadashi, Shivaratri, Skanda Sashti & Festivals", "cover_image": "grade10_temple_chariot_festival.jpg"},
    {"key": "77", "tier": "Research", "title_ta": "பண்பாட்டியல்", "title_en": "Panpattiyal — Hospitality, 16 Samskaras, Kolam & Tamil Civilization", "cover_image": "dharma_05_annadhanam_guest_feeding.jpg"},
    {"key": "78", "tier": "Research", "title_ta": "பூதவியல்", "title_en": "Boothaviyal — Five Great Elements, Pancha Bhuta Temples & Ecology", "cover_image": "grade3_pancha_bhuta_temples.jpg"},
    {"key": "79", "tier": "Research", "title_ta": "ஆட்சியியல்", "title_en": "Atchiyiyal — Sengonmai, Arthashastra, Vidura Niti & Kudavolai", "cover_image": "royal_administration_dharma.jpg"},
]

W, H = 600, 800

def make_gradient(top_rgb, bot_rgb):
    img = Image.new("RGB", (W, H))
    px = img.load()
    for y in range(H):
        t = y / (H - 1)
        # Subtle brighter middle sheen
        mid = math.sin(t * math.pi) * 0.14
        r = int(min(255, top_rgb[0] * (1 - t) + bot_rgb[0] * t + 28 * mid))
        g = int(min(255, top_rgb[1] * (1 - t) + bot_rgb[1] * t + 22 * mid))
        b = int(min(255, top_rgb[2] * (1 - t) + bot_rgb[2] * t + 14 * mid))
        for x in range(W):
            px[x, y] = (r, g, b)
    return img

def fit_font(draw, text, font_path, max_w, start_sz, min_sz=18):
    for sz in range(start_sz, min_sz - 1, -2):
        f = ImageFont.truetype(font_path, sz)
        bbox = draw.textbbox((0, 0), text, font=f)
        if (bbox[2] - bbox[0]) <= max_w:
            return f
    return ImageFont.truetype(font_path, min_sz)

def wrap_lines(draw, text, font, max_w, max_lines=2):
    words = text.split()
    lines, cur = [], ""
    for w in words:
        cand = (cur + " " + w).strip()
        bbox = draw.textbbox((0, 0), cand, font=font)
        if (bbox[2] - bbox[0]) <= max_w or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
            if len(lines) >= max_lines - 1:
                break
    if cur:
        lines.append(cur)
    # Append remaining words cleanly if truncated
    used = sum(len(l.split()) for l in lines)
    if used < len(words):
        rem = " ".join(words[used:])
        last = lines[-1] + " " + rem
        while len(last) > 10 and (draw.textbbox((0, 0), last + "…", font=font)[2] > max_w):
            last = last.rsplit(" ", 1)[0] if " " in last else last[:-2]
        lines[-1] = last.rstrip(" ,•—-") + "…"
    return lines[:max_lines]

def draw_centered(draw, text, y, font, fill, shadow=(0, 0, 0, 190)):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    x = (W - tw) // 2 - bbox[0]
    if shadow:
        draw.text((x + 2, y + 3), text, font=font, fill=shadow[:3])
    draw.text((x, y), text, font=font, fill=fill)
    return bbox[3] - bbox[1]

def render_cover(book_key: str, tier: str, title_ta: str, title_en: str, art_name: str, out_path: Path):
    if tier in ("UG", "PG", "PhD"):
        pal = PALETTES[tier]
    else:
        pal = PALETTES[RES_CYCLE[int(book_key) % len(RES_CYCLE)]]
    top_rgb, bot_rgb, gold_rgb, pill_rgb = pal

    canvas = make_gradient(top_rgb, bot_rgb).convert("RGBA")

    # Artwork plate in lush center window (y=134..512 -> 536x378)
    art_path = CHAPTERS_DIR / art_name
    if not art_path.exists():
        art_path = CHAPTERS_DIR / "scholar_palm_manuscript.jpg"
    art = Image.open(art_path).convert("RGB")
    # Crop bottom-right 5% slightly to strip any stray watermark corner if present, then center-crop to 532x372
    aw, ah = art.size
    art = art.crop((0, 0, int(aw * 0.96), int(ah * 0.95)))
    target_w, target_h = 532, 372
    scale = max(target_w / art.width, target_h / art.height)
    nw, nh = int(art.width * scale), int(art.height * scale)
    art = art.resize((nw, nh), Image.Resampling.LANCZOS)
    cx = (nw - target_w) // 2
    cy = (nh - target_h) // 2
    art = art.crop((cx, cy, cx + target_w, cy + target_h))
    art = ImageEnhance.Contrast(art).enhance(1.06)
    art = ImageEnhance.Color(art).enhance(1.08)

    # Soft vignette mask on artwork edges so it melts richly into the royal jacket
    mask = Image.new("L", (target_w, target_h), 255)
    md = ImageDraw.Draw(mask)
    fade = 28
    for i in range(fade):
        alpha = int(255 * (i / fade) ** 0.7)
        md.line([(0, i), (target_w, i)], fill=alpha)
        md.line([(0, target_h - 1 - i), (target_w, target_h - 1 - i)], fill=alpha)
        md.line([(i, 0), (i, target_h)], fill=min(255, alpha + 80))
        md.line([(target_w - 1 - i, 0), (target_w - 1 - i, target_h)], fill=min(255, alpha + 80))

    art_rgba = art.convert("RGBA")
    art_rgba.putalpha(mask)

    # Subtle golden halo behind art frame
    halo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    hd = ImageDraw.Draw(halo)
    hd.rounded_rectangle([30, 146, W - 30, 526], radius=14, fill=(gold_rgb[0], gold_rgb[1], gold_rgb[2], 38))
    halo = halo.filter(ImageFilter.GaussianBlur(14))
    canvas = Image.alpha_composite(canvas, halo)
    canvas.alpha_composite(art_rgba, dest=(34, 150))

    # Draw royal gold frames & corner ornaments
    draw = ImageDraw.Draw(canvas)
    gold = (*gold_rgb, 255)
    gold_soft = (*gold_rgb, 155)
    cream = (252, 246, 232, 255)
    ivory = (224, 214, 192, 255)

    # Outer double filigree border
    draw.rounded_rectangle([14, 14, W - 14, H - 14], radius=14, outline=gold, width=3)
    draw.rounded_rectangle([22, 22, W - 22, H - 22], radius=10, outline=gold_soft, width=1)

    # Inner hairline frame around art window
    draw.rounded_rectangle([34, 150, W - 34, 522], radius=10, outline=gold_soft, width=2)

    # Ornate corner diamonds
    for (cx0, cy0) in [(24, 24), (W - 24, 24), (24, H - 24), (W - 24, H - 24)]:
        draw.polygon([(cx0, cy0 - 7), (cx0 + 7, cy0), (cx0, cy0 + 7), (cx0 - 7, cy0)], fill=gold)

    # Top emblem + institute header
    if LOGO_PATH.exists():
        logo = Image.open(LOGO_PATH).convert("RGBA").resize((48, 48), Image.Resampling.LANCZOS)
        lmask = Image.new("L", (48, 48), 0)
        ImageDraw.Draw(lmask).ellipse([0, 0, 47, 47], fill=255)
        draw.ellipse([W // 2 - 27, 31, W // 2 + 27, 85], fill=pill_rgb + (255,), outline=gold, width=2)
        canvas.paste(logo, (W // 2 - 24, 34), lmask)

    f_inst = ImageFont.truetype(FONT_EN_SERIF_BOLD, 14)
    draw_centered(draw, "VEDIC WISDOM INSTITUTE  •  GURU KULA DESAM", 92, f_inst, cream, shadow=None)

    # Tier + Book Number Pill
    tier_lbl = {"UG": "CLASSICAL UG", "PG": "ACHARYA PG", "PhD": "DOCTORAL PhD", "Research": "RESEARCH EDITION"}.get(tier, "OPEN LIBRARY")
    pill_txt = f"{tier_lbl}  •  BOOK {book_key}"
    f_pill = ImageFont.truetype(FONT_EN_SERIF_BOLD, 12)
    pb = draw.textbbox((0, 0), pill_txt, font=f_pill)
    pw = (pb[2] - pb[0]) + 32
    px0 = (W - pw) // 2
    draw.rounded_rectangle([px0, 114, px0 + pw, 138], radius=12, fill=pill_rgb + (240,), outline=gold_soft, width=1)
    draw_centered(draw, pill_txt, 118, f_pill, gold, shadow=None)

    # Bottom Title Plate
    # Ornamental gold divider above title
    draw.line([(96, 542), (W // 2 - 14, 542)], fill=gold_soft, width=2)
    draw.line([(W // 2 + 14, 542), (W - 96, 542)], fill=gold_soft, width=2)
    draw.polygon([(W // 2, 535), (W // 2 + 7, 542), (W // 2, 549), (W // 2 - 7, 542)], fill=gold)

    # Primary Tamil Title (cleanly fitted, 1 line if <= 520px, else 2 lines)
    short_ta = title_ta.strip()
    f_ta = fit_font(draw, short_ta, FONT_TA_BLACK, 515, start_sz=44, min_sz=24)
    ta_bbox = draw.textbbox((0, 0), short_ta, font=f_ta)
    if (ta_bbox[2] - ta_bbox[0]) <= 515:
        h_ta = draw_centered(draw, short_ta, 562, f_ta, gold)
        next_y = 562 + h_ta + 22
    else:
        f_ta = ImageFont.truetype(FONT_TA_BLACK, 28)
        ta_lines = wrap_lines(draw, short_ta, f_ta, 515, max_lines=2)
        next_y = 556
        for ln in ta_lines:
            h_ln = draw_centered(draw, ln, next_y, f_ta, gold)
            next_y += h_ln + 10
        next_y += 10

    # English Short Title + Subtitle
    parts = [p.strip() for p in title_en.split("—", 1)]
    en_head = parts[0]
    en_sub = parts[1] if len(parts) > 1 else ""
    f_en = fit_font(draw, en_head, FONT_EN_SERIF_BOLD, 510, start_sz=23, min_sz=16)
    h_en = draw_centered(draw, en_head, max(next_y, 624), f_en, cream)

    if en_sub:
        f_sub = ImageFont.truetype(FONT_EN_SERIF, 13)
        sub_lines = wrap_lines(draw, en_sub, f_sub, 516, max_lines=2)
        sy = max(next_y, 624) + h_en + 14
        for sl in sub_lines:
            sh = draw_centered(draw, sl, sy, f_sub, ivory, shadow=None)
            sy += sh + 6

    # Footer bar (clean mixed Tamil + Latin rendering so zero missing glyphs ever!)
    draw.line([(70, 744), (W - 70, 744)], fill=gold_soft, width=1)
    f_foot_ta = ImageFont.truetype(FONT_TA_BOLD, 13)
    f_foot_en = ImageFont.truetype(FONT_EN_SERIF_BOLD, 12)
    seg_ta = f"நூல் {book_key}  |  7 இயல்கள்  |  49 பாடங்கள்"
    seg_en = "   •   gurukuladesam.org"
    b1 = draw.textbbox((0, 0), seg_ta, font=f_foot_ta)
    b2 = draw.textbbox((0, 0), seg_en, font=f_foot_en)
    w1, w2 = b1[2] - b1[0], b2[2] - b2[0]
    fx = (W - (w1 + w2)) // 2
    draw.text((fx, 753), seg_ta, font=f_foot_ta, fill=gold)
    draw.text((fx + w1, 755), seg_en, font=f_foot_en, fill=cream)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(out_path, "JPEG", quality=92, optimize=True)


def main():
    cat = json.loads((ROOT / "data" / "catalog.json").read_text(encoding="utf-8"))
    generated = 0
    # Generate for all numeric books >= 13 currently in catalog (13..62)
    seen = set()
    for b in cat["books"]:
        key = str(b["key"])
        if key in ("A", "B", "C") or (key.isdigit() and int(key) <= 12):
            continue
        bpath = ROOT / "data" / "books" / f"book{key}.json"
        art = "scholar_palm_manuscript.jpg"
        if bpath.exists():
            bj = json.loads(bpath.read_text(encoding="utf-8"))
            art = bj.get("cover_image") or art
        elif b.get("cover_thumb") and (CHAPTERS_DIR / b["cover_thumb"]).exists():
            art = b["cover_thumb"]
        out = COVERS_DIR / f"cover_book{key}.jpg"
        render_cover(key, b.get("tier", "Research"), b["title_ta"], b.get("title_en", ""), art, out)
        seen.add(key)
        generated += 1

    # Also pre-generate for Books 63..79
    for item in PLANNED_63_79:
        key = item["key"]
        if key in seen:
            continue
        bpath = ROOT / "data" / "books" / f"book{key}.json"
        if bpath.exists():
            bj = json.loads(bpath.read_text(encoding="utf-8"))
            title_ta, title_en, art, tier = bj["title_ta"], bj["title_en"], bj.get("cover_image", item["cover_image"]), bj.get("tier", "Research")
        else:
            title_ta, title_en, art, tier = item["title_ta"], item["title_en"], item["cover_image"], item["tier"]
        out = COVERS_DIR / f"cover_book{key}.jpg"
        render_cover(key, tier, title_ta, title_en, art, out)
        generated += 1

    print(f"Generated {generated} professional 600x800 book covers in {COVERS_DIR}")


if __name__ == "__main__":
    main()
