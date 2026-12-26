#!/usr/bin/env python3
"""
Render all 4-language (EN | TA | HI | TE) museum-grade 3D chiseled-gold book covers
from bespoke 2K textless Nano Banana 3 full-bleed paintings (assets/covers/raw_nano3/).

Outputs (600x900 crisp 2:3 hardcover aspect):
  - assets/covers/en/book_<key>_en.jpg
  - assets/covers/ta/book_<key>_ta.jpg
  - assets/covers/hi/book_<key>_hi.jpg
  - assets/covers/te/book_<key>_te.jpg

Usage:
  python3 scripts/render_4lang_covers.py --keys A,1,5,6,12
  python3 scripts/render_4lang_covers.py
"""
import argparse
import base64
import html
import io
import json
import shutil
from pathlib import Path
from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
META_PATH = ROOT / "data" / "book_covers_meta.json"
RAW_DIR = ROOT / "assets" / "covers" / "raw_nano3"

OUT_DIRS = {
    "en": ROOT / "assets" / "covers" / "en",
    "ta": ROOT / "assets" / "covers" / "ta",
    "hi": ROOT / "assets" / "covers" / "hi",
    "te": ROOT / "assets" / "covers" / "te",
}

PUBLISHERS = {
    "en": "GURU KULA DESAM",
    "ta": "குரு குல தேசம்",
    "hi": "गुरु कुल देशम",
    "te": "గురు కుల దేశం",
}

LANG_FONTS = {
    "en": {"family": "'Cinzel', serif", "pub": "'Cinzel', serif", "weight": "800", "ls": "0.07em", "pub_ls": "0.18em"},
    "ta": {"family": "'Noto Serif Tamil', serif", "pub": "'Noto Serif Tamil', serif", "weight": "800", "ls": "0.02em", "pub_ls": "0.06em"},
    "hi": {"family": "'Noto Serif Devanagari', serif", "pub": "'Noto Serif Devanagari', serif", "weight": "800", "ls": "0.01em", "pub_ls": "0.05em"},
    "te": {"family": "'Noto Serif Telugu', serif", "pub": "'Noto Serif Telugu', serif", "weight": "800", "ls": "0.01em", "pub_ls": "0.05em"},
}


def auto_trim_mockup_margin(img: Image.Image) -> Image.Image:
    """Safely trim accidental pure-white mockup borders (leaving intentional warm ivory art untouched)."""
    rgb = img.convert("RGB")
    w, h = rgb.size
    px = rgb.load()

    def is_pure_white(x, y):
        r, g, b = px[x, y]
        return r > 246 and g > 246 and b > 246

    if not (is_pure_white(4, 4) and is_pure_white(w - 5, 4) and is_pure_white(4, h - 5) and is_pure_white(w - 5, h - 5)):
        return rgb

    left, right, top, bot = 0, w - 1, 0, h - 1
    while left < w // 5 and is_pure_white(left, h // 2):
        left += 1
    while right > 4 * w // 5 and is_pure_white(right, h // 2):
        right -= 1
    while top < h // 5 and is_pure_white(w // 2, top):
        top += 1
    while bot > 4 * h // 5 and is_pure_white(w // 2, bot):
        bot -= 1

    # Only crop if a real margin was found (not a bright white marble image)
    if left > 14 and (w - 1 - right) > 14 and top > 14 and (h - 1 - bot) > 14:
        return rgb.crop((left + 6, top + 6, right - 6, bot - 6))
    return rgb


def analyze_and_encode(path: Path) -> tuple[str, float, float]:
    """Return (data_uri, top_luma_0_255, bottom_luma_0_255)."""
    img = auto_trim_mockup_margin(Image.open(path))
    # Resize smoothly to exact 600x900 2:3 book cover resolution (center-crop preserving aspect)
    tw, th = 600, 900
    w, h = img.size
    target_ratio = tw / th
    cur_ratio = w / h
    if cur_ratio > target_ratio:
        new_w = int(h * target_ratio)
        x0 = (w - new_w) // 2
        img = img.crop((x0, 0, x0 + new_w, h))
    elif cur_ratio < target_ratio:
        new_h = int(w / target_ratio)
        y0 = (h - new_h) // 2
        img = img.crop((0, y0, w, y0 + new_h))
    img = img.resize((tw, th), Image.Resampling.LANCZOS)

    top_crop = img.crop((60, 40, 540, 260)).convert("L")
    bot_crop = img.crop((120, 800, 480, 885)).convert("L")
    top_luma = ImageStat.Stat(top_crop).mean[0]
    bot_luma = ImageStat.Stat(bot_crop).mean[0]

    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=92)
    uri = "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii")
    return uri, top_luma, bot_luma


def split_title_lines(title: str, lang: str) -> list[str]:
    text = title.strip()
    if lang == "en":
        text = text.upper()
    words = text.split()
    if len(words) <= 1:
        return [text]
    if lang == "en":
        if len(text) <= 11:
            return [text]
        # Balance into 2 lines
        best_i, best_diff = 1, 999
        for i in range(1, len(words)):
            l1 = " ".join(words[:i])
            l2 = " ".join(words[i:])
            diff = abs(len(l1) - len(l2))
            if diff < best_diff:
                best_diff = diff
                best_i = i
        return [" ".join(words[:best_i]), " ".join(words[best_i:])]
    else:
        if len(text) <= 13:
            return [text]
        best_i, best_diff = 1, 999
        for i in range(1, len(words)):
            l1 = " ".join(words[:i])
            l2 = " ".join(words[i:])
            diff = abs(len(l1) - len(l2))
            if diff < best_diff:
                best_diff = diff
                best_i = i
        return [" ".join(words[:best_i]), " ".join(words[best_i:])]


def choose_font_size(lines: list[str], lang: str) -> int:
    longest = max(len(ln) for ln in lines)
    if lang == "en":
        if len(lines) == 1:
            return 52 if longest <= 8 else (44 if longest <= 11 else 36)
        return 48 if longest <= 9 else (41 if longest <= 12 else (35 if longest <= 15 else 30))
    elif lang == "ta":
        if len(lines) == 1:
            return 62 if longest <= 8 else (52 if longest <= 11 else (44 if longest <= 14 else 38))
        return 50 if longest <= 10 else (42 if longest <= 13 else 36)
    elif lang == "hi":
        if len(lines) == 1:
            return 60 if longest <= 9 else (50 if longest <= 12 else 42)
        return 50 if longest <= 10 else (42 if longest <= 13 else 36)
    else:  # te
        if len(lines) == 1:
            return 56 if longest <= 9 else (46 if longest <= 12 else 38)
        return 46 if longest <= 10 else (38 if longest <= 13 else 33)


def build_cover_html(art_uri: str, lang: str, title: str, top_luma: float, bot_luma: float) -> str:
    lf = LANG_FONTS[lang]
    lines = split_title_lines(title, lang)
    fs = choose_font_size(lines, lang)
    pub = PUBLISHERS[lang]
    is_light_top = top_luma >= 158
    is_light_bot = bot_luma >= 158

    line_h = int(fs * 1.24)
    svg_h = 120 if len(lines) == 1 else (line_h * 2 + 48)
    y_start = 74 if len(lines) == 1 else (fs + 24)

    if is_light_top:
        # Museum Debossed Burnished Dark-Bronze & Antique Gold on Bright Ivory / Marble Paper
        grad_defs = '''
          <linearGradient id="titleFace" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3E2508"/>
            <stop offset="42%" stop-color="#754D14"/>
            <stop offset="78%" stop-color="#9A6B1C"/>
            <stop offset="100%" stop-color="#4A2E09"/>
          </linearGradient>
          <filter id="titleFx" x="-10%" y="-25%" width="120%" height="150%">
            <feOffset in="SourceAlpha" dx="0" dy="1.4" result="lipOff"/>
            <feFlood flood-color="#FFFDF5" flood-opacity="0.72" result="lipCol"/>
            <feComposite in="lipCol" in2="lipOff" operator="in" result="lip"/>
            <feDropShadow dx="0" dy="2" stdDeviation="2.5" flood-color="#1E1204" flood-opacity="0.22"/>
            <feMerge>
              <feMergeNode in="lip"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>'''
        depth_layers = []
        top_stroke = "#2A1704"
        top_stroke_w = "0.55"
        top_vignette = "none"
    else:
        # Monumental Sculpted 3D Solid Gold on Deep Atmospheric Paintings
        grad_defs = '''
          <linearGradient id="titleFace" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFCE4"/>
            <stop offset="22%" stop-color="#FFE68B"/>
            <stop offset="48%" stop-color="#F2BD3A"/>
            <stop offset="74%" stop-color="#C28114"/>
            <stop offset="90%" stop-color="#F7CF64"/>
            <stop offset="100%" stop-color="#8C5608"/>
          </linearGradient>
          <filter id="titleFx" x="-14%" y="-28%" width="128%" height="165%">
            <feDropShadow dx="0" dy="7" stdDeviation="7" flood-color="#000000" flood-opacity="0.78"/>
            <feDropShadow dx="0" dy="0" stdDeviation="3.5" flood-color="#FFD45E" flood-opacity="0.26"/>
          </filter>'''
        depth_layers = [
            (4.8, "#261301"),
            (3.6, "#4A2A03"),
            (2.4, "#6E4307"),
            (1.2, "#96620E"),
        ]
        top_stroke = "#FFF8D4"
        top_stroke_w = "0.7"
        # Gentle protective dark scrim only if upper background is mid-bright (105..157)
        top_vignette = (
            "linear-gradient(180deg, rgba(6,9,18,0.52) 0%, rgba(6,9,18,0.22) 26%, rgba(6,9,18,0) 44%)"
            if top_luma > 95
            else "linear-gradient(180deg, rgba(6,9,18,0.28) 0%, rgba(6,9,18,0) 36%)"
        )

    bot_vignette = (
        "none"
        if is_light_bot
        else "linear-gradient(0deg, rgba(5,8,16,0.62) 0%, rgba(5,8,16,0.22) 11%, rgba(5,8,16,0) 20%)"
    )
    pub_color = "#3E260A" if is_light_bot else "#F3D37E"
    pub_shadow = "0 1px 0 rgba(255,255,255,0.55)" if is_light_bot else "0 2px 10px rgba(0,0,0,0.85)"

    svg_texts = []
    for dy, col in depth_layers:
        for idx, ln in enumerate(lines):
            y = y_start + idx * line_h + dy
            svg_texts.append(
                f'<text x="276" y="{y:.1f}" text-anchor="middle" '
                f'font-family="{lf["family"]}" font-size="{fs}" font-weight="{lf["weight"]}" '
                f'letter-spacing="{lf["ls"]}" fill="{col}">{html.escape(ln)}</text>'
            )
    for idx, ln in enumerate(lines):
        y = y_start + idx * line_h
        svg_texts.append(
            f'<text x="276" y="{y:.1f}" text-anchor="middle" '
            f'font-family="{lf["family"]}" font-size="{fs}" font-weight="{lf["weight"]}" '
            f'letter-spacing="{lf["ls"]}" fill="url(#titleFace)" '
            f'stroke="{top_stroke}" stroke-width="{top_stroke_w}" stroke-opacity="0.72">{html.escape(ln)}</text>'
        )

    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="UTF-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Noto+Serif+Devanagari:wght@700;800;900&family=Noto+Serif+Tamil:wght@700;800;900&family=Noto+Serif+Telugu:wght@700;800;900&display=swap" rel="stylesheet">
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{ width: 600px; height: 900px; overflow: hidden; background: #0A0D16; }}
  .cover {{ position: relative; width: 600px; height: 900px; overflow: hidden; }}
  .bg-art {{ position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; }}
  .top-scrim {{ position: absolute; inset: 0; background: {top_vignette}; pointer-events: none; z-index: 4; }}
  .bot-scrim {{ position: absolute; inset: 0; background: {bot_vignette}; pointer-events: none; z-index: 4; }}
  /* Subtle book spine shadow on left 16px for tactile hardcover depth without any border */
  .spine {{
    position: absolute; inset: 0 auto 0 0; width: 18px; z-index: 14; pointer-events: none;
    background: linear-gradient(90deg, rgba(255,255,255,0.14) 0px, rgba(0,0,0,0.34) 4px, rgba(0,0,0,0.48) 8px, rgba(255,255,255,0.06) 11px, transparent 18px);
  }}
  .title-zone {{
    position: absolute;
    top: 44px;
    left: 24px;
    right: 24px;
    z-index: 10;
    text-align: center;
  }}
  .title-svg {{ width: 100%; height: {svg_h}px; display: block; overflow: visible; }}
  .publisher {{
    position: absolute;
    bottom: 30px;
    left: 32px;
    right: 32px;
    z-index: 10;
    text-align: center;
    font-family: {lf["pub"]};
    font-size: 16.5px;
    font-weight: 700;
    letter-spacing: {lf["pub_ls"]};
    color: {pub_color};
    text-shadow: {pub_shadow};
  }}
</style>
</head>
<body>
  <div class="cover">
    <img class="bg-art" src="{art_uri}">
    <div class="top-scrim"></div>
    <div class="bot-scrim"></div>
    <div class="spine"></div>
    <div class="title-zone">
      <svg class="title-svg" viewBox="0 0 552 {svg_h}" xmlns="http://www.w3.org/2000/svg">
        <defs>{grad_defs}</defs>
        <g filter="url(#titleFx)">{''.join(svg_texts)}</g>
      </svg>
    </div>
    <div class="publisher">{html.escape(pub)}</div>
  </div>
</body>
</html>'''


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--keys", default="", help="Comma-separated book keys to render (default: all available raw paintings)")
    parser.add_argument("--force", action="store_true", help="Re-render even if output jpg exists")
    args = parser.parse_args()

    meta = json.loads(META_PATH.read_text(encoding="utf-8"))
    for d in OUT_DIRS.values():
        d.mkdir(parents=True, exist_ok=True)

    keys = [k.strip() for k in args.keys.split(",") if k.strip()] if args.keys else list(meta.keys())
    chrome_bin = shutil.which("google-chrome") or "/home/shishyan/.local/bin/google-chrome"

    rendered_books = 0
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=chrome_bin)
        page = browser.new_page(viewport={"width": 600, "height": 900}, device_scale_factor=1)
        # Pre-warm all 4 historic serif families once
        page.set_content(
            '<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Noto+Serif+Devanagari:wght@700;800;900&family=Noto+Serif+Tamil:wght@700;800;900&family=Noto+Serif+Telugu:wght@700;800;900&display=swap" rel="stylesheet">'
            '<div style="font-family:Cinzel;font-weight:800">NOBLE CHARACTER</div>'
            '<div style="font-family:Noto Serif Tamil;font-weight:800">பண்பியல் குரு குல தேசம்</div>'
            '<div style="font-family:Noto Serif Devanagari;font-weight:800">सद्गुण शास्त्र गुरु कुल देशम</div>'
            '<div style="font-family:Noto Serif Telugu;font-weight:800">సద్గుణ శాస్త్రం గురు కుల దేశం</div>',
            wait_until="networkidle",
        )
        page.evaluate("() => document.fonts.ready")

        for k in keys:
            if k not in meta:
                continue
            raw_path = RAW_DIR / f"book_{k}.jpg"
            if not raw_path.exists():
                continue
            entry = meta[k]
            need_any = args.force or any(not (OUT_DIRS[l] / f"book_{k}_{l}.jpg").exists() for l in ("en", "ta", "hi", "te"))
            if not need_any:
                rendered_books += 1
                continue
            art_uri, top_luma, bot_luma = analyze_and_encode(raw_path)
            for lang in ("en", "ta", "hi", "te"):
                out_file = OUT_DIRS[lang] / f"book_{k}_{lang}.jpg"
                if not args.force and out_file.exists():
                    continue
                doc = build_cover_html(art_uri, lang, entry[f"title_{lang}"], top_luma, bot_luma)
                page.set_content(doc, wait_until="domcontentloaded")
                page.evaluate("() => document.fonts.ready")
                page.screenshot(path=str(out_file), type="jpeg", quality=90)
            rendered_books += 1
            if rendered_books % 10 == 0 or rendered_books == len(keys):
                print(f"Composited {rendered_books} books ({rendered_books * 4} 4-language covers)", flush=True)
        browser.close()
    print(f"DONE: {rendered_books} books composited across EN/TA/HI/TE.")


if __name__ == "__main__":
    main()
