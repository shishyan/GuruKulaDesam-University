#!/usr/bin/env python3
"""
Generate two distinct, ultra-professional engraved hardcover book cover images
for every Guru Kula Desam book:
  - assets/covers/en/<slug>_en.jpg  (English-only, Cinzel monumental engraved serif,
                                     Royal Sanctum Sapphire + 16-petal Padma Chakra Mandala)
  - assets/covers/ta/<slug>_ta.jpg  (Tamil-only, Noto Serif Tamil Black 900 engraved Chola relief
                                     + Tiro Tamil classical seal, Deep Temple Sanctum + Sri Chakra Mandala)

Usage:
  python3 scripts/generate_bilingual_covers.py --sample 2
  python3 scripts/generate_bilingual_covers.py
"""
import argparse
import base64
import html
import io
import json
import shutil
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "data" / "catalog.json"
OUT_EN = ROOT / "assets" / "covers" / "en"
OUT_TA = ROOT / "assets" / "covers" / "ta"

# Sacred 16-Petal Padma + Sri Chakra Mandala SVG (mild non-distracting sacred geometry)
MANDALA_EN_SVG = '''<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
  <g fill="none" stroke="#E8C266" stroke-width="0.9">
    <circle cx="200" cy="200" r="186" stroke-dasharray="3 5" opacity="0.55"/>
    <circle cx="200" cy="200" r="172" opacity="0.65"/>
    <circle cx="200" cy="200" r="142" opacity="0.55"/>
    <circle cx="200" cy="200" r="108" opacity="0.5"/>
    <circle cx="200" cy="200" r="72" opacity="0.55"/>
    <circle cx="200" cy="200" r="34" opacity="0.7"/>
    <circle cx="200" cy="200" r="5" fill="#E8C266"/>
    <!-- 16 Lotus Petals -->
    <g opacity="0.65">
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(22.5 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(45 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 200Z" transform="rotate(67.5 200 200)" opacity="0"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(67.5 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(90 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(112.5 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(135 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(157.5 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(180 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(202.5 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(225 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(247.5 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(270 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(292.5 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(315 200 200)"/>
      <path d="M200 28 C216 74 216 112 200 142 C184 112 184 74 200 28Z" transform="rotate(337.5 200 200)"/>
    </g>
    <!-- Interlocking Sacred Triangles (Shatkona / Yantra) -->
    <polygon points="200,92 294,254 106,254" opacity="0.7"/>
    <polygon points="200,308 294,146 106,146" opacity="0.7"/>
    <polygon points="200,126 264,236 136,236" opacity="0.5"/>
    <polygon points="200,274 264,164 136,164" opacity="0.5"/>
  </g>
</svg>'''

# Distinct Sacred Sri Chakra / Bhupura Temple Mandala SVG for Tamil Editions
MANDALA_TA_SVG = '''<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
  <g fill="none" stroke="#F4CF74" stroke-width="0.95">
    <!-- Bhupura Sacred Temple Square Gates -->
    <rect x="26" y="26" width="348" height="348" rx="4" opacity="0.45"/>
    <rect x="36" y="36" width="328" height="328" rx="3" opacity="0.35"/>
    <circle cx="200" cy="200" r="158" opacity="0.65"/>
    <circle cx="200" cy="200" r="130" stroke-dasharray="4 4" opacity="0.55"/>
    <circle cx="200" cy="200" r="96" opacity="0.6"/>
    <circle cx="200" cy="200" r="58" opacity="0.6"/>
    <!-- 12 Sacred Temple Petals -->
    <g opacity="0.7">
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(30 200 200)"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(60 200 200)"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(90 200 200)"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(120 200 200)"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(150 200 200)"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(180 200 200)"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(210 200 200)"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(240 200 200)"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(270 200 200)"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(300 200 200)"/>
      <path d="M200 42 Q224 94 200 142 Q176 94 200 42Z" transform="rotate(330 200 200)"/>
    </g>
    <!-- Sri Yantra 9-Triangle Core -->
    <polygon points="200,82 296,252 104,252" opacity="0.75"/>
    <polygon points="200,318 296,148 104,148" opacity="0.75"/>
    <polygon points="200,114 272,240 128,240" opacity="0.6"/>
    <polygon points="200,286 272,160 128,160" opacity="0.6"/>
    <circle cx="200" cy="200" r="6" fill="#F4CF74"/>
  </g>
</svg>'''


def img_to_data_uri(path: Path) -> str:
    """Auto-trim any solid/flat monochrome top or bottom letterbox bands from legacy covers."""
    img = Image.open(path).convert("RGB")
    w, h = img.size
    px = img.load()

    def row_variance(y: int) -> float:
        step = max(1, w // 48)
        rs, gs, bs = [], [], []
        for x in range(0, w, step):
            r, g, b = px[x, y]
            rs.append(r); gs.append(g); bs.append(b)
        def var(arr):
            m = sum(arr) / len(arr)
            return sum((v - m) ** 2 for v in arr) / len(arr)
        return var(rs) + var(gs) + var(bs)

    top = 0
    max_trim = int(h * 0.24)
    while top < max_trim and row_variance(top) < 180.0:
        top += 2
    bottom = h
    while (h - bottom) < max_trim and row_variance(bottom - 1) < 180.0:
        bottom -= 2
    if top > 6 or (h - bottom) > 6:
        img = img.crop((0, top, w, bottom))

    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=92)
    return f"data:image/jpeg;base64,{base64.b64encode(buf.getvalue()).decode('ascii')}"


def short_en_parts(book: dict) -> tuple[str, str]:
    raw = book.get("title_en", "")
    parts = [p.strip() for p in raw.split("—", 1)]
    main = parts[0] if parts else raw
    sub = parts[1] if len(parts) > 1 else ""
    if len(sub) > 54:
        sub = sub[:51].rsplit(" ", 1)[0].rstrip(",;:-") + "…"
    return main, sub


def build_cover_html(book: dict, lang: str, art_uri: str) -> str:
    key = html.escape(str(book["key"]))
    main_en, sub_en = short_en_parts(book)
    title_ta = book.get("title_ta", "").strip()

    if lang == "en":
        # Royal Sanctum Sapphire-Indigo edition — English ONLY
        title_len = len(main_en)
        fs = 46 if title_len <= 11 else (38 if title_len <= 16 else (32 if title_len <= 22 else 27))
        return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Cormorant+Garamond:ital,wght@0,600;1,600&family=Inter:wght@600;700&display=swap" rel="stylesheet">
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{ width: 600px; height: 840px; overflow: hidden; background: #081022; }}
  .cover {{
    position: relative;
    width: 600px;
    height: 840px;
    background: radial-gradient(circle at 52% 28%, #16264D 0%, #0B152C 58%, #060B18 100%);
    overflow: hidden;
    font-family: "Cinzel", Georgia, serif;
  }}
  /* Mild Chakra Mandala Background Layer across entire hardcover */
  .bg-mandala {{
    position: absolute;
    inset: -40px -20px auto -20px;
    width: 640px;
    height: 640px;
    opacity: 0.14;
    pointer-events: none;
    z-index: 1;
  }}
  .bg-mandala-bottom {{
    position: absolute;
    left: 50%;
    bottom: -140px;
    transform: translateX(-50%);
    width: 460px;
    height: 460px;
    opacity: 0.13;
    pointer-events: none;
    z-index: 5;
  }}
  /* Left 3D Hardcover Spine Bevel */
  .spine {{
    position: absolute;
    inset: 0 auto 0 0;
    width: 30px;
    background: linear-gradient(90deg,
      rgba(255,255,255,0.22) 0px,
      rgba(0,0,0,0.42) 6px,
      rgba(0,0,0,0.65) 12px,
      rgba(255,255,255,0.16) 17px,
      rgba(0,0,0,0.22) 22px,
      transparent 30px);
    z-index: 20;
  }}
  /* Double Temple-Brass Engraved Frame */
  .frame {{
    position: absolute;
    inset: 16px 16px 16px 32px;
    border: 2px solid rgba(232, 194, 102, 0.78);
    border-radius: 4px 12px 12px 4px;
    z-index: 15;
    pointer-events: none;
  }}
  .frame::after {{
    content: "";
    position: absolute;
    inset: 5px;
    border: 1px solid rgba(232, 194, 102, 0.36);
    border-radius: 2px 8px 8px 2px;
  }}
  .corner {{
    position: absolute;
    color: #F2D07D;
    font-size: 16px;
    line-height: 1;
    z-index: 16;
    text-shadow: 0 2px 6px rgba(0,0,0,0.8);
  }}
  .c-tl {{ top: 22px; left: 39px; }}
  .c-tr {{ top: 22px; right: 24px; }}
  .c-bl {{ bottom: 22px; left: 39px; }}
  .c-br {{ bottom: 22px; right: 24px; }}

  /* Top Sacred Masthead */
  .top-bar {{
    position: relative;
    z-index: 10;
    padding: 34px 36px 14px 52px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #F2D07D;
    font-family: "Inter", sans-serif;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    text-shadow: 0 2px 4px rgba(0,0,0,0.85);
  }}
  .top-om {{
    color: #FFE39B;
    font-size: 17px;
    margin-right: 6px;
  }}

  /* Framed Sacred Artwork Window */
  .art-wrap {{
    position: relative;
    z-index: 6;
    margin: 2px 34px 0 50px;
    height: 452px;
    border-radius: 10px 10px 6px 6px;
    overflow: hidden;
    border: 1.5px solid rgba(232, 194, 102, 0.65);
    box-shadow: 0 18px 36px rgba(0,0,0,0.58), inset 0 0 24px rgba(8,16,34,0.45);
  }}
  .art-wrap img {{
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 22%;
    display: block;
    filter: contrast(1.04) saturate(1.06);
  }}
  /* Mild Sacred Chakra Watermark glazed gently over artwork */
  .art-mandala {{
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 390px;
    height: 390px;
    opacity: 0.12;
    mix-blend-mode: screen;
    pointer-events: none;
  }}
  .art-vignette {{
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(8,16,34,0.12) 0%, rgba(8,16,34,0) 40%, rgba(8,16,34,0.55) 100%);
    pointer-events: none;
  }}

  /* Monumental Engraved Gold Title Plate */
  .title-plate {{
    position: relative;
    z-index: 10;
    padding: 22px 38px 26px 54px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 296px;
  }}
  .ornament-line {{
    display: flex;
    align-items: center;
    gap: 12px;
    width: 78%;
    margin-bottom: 14px;
    color: #E8C266;
    font-size: 13px;
  }}
  .ornament-line::before, .ornament-line::after {{
    content: "";
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(232,194,102,0.85), transparent);
  }}
  .book-title {{
    font-family: "Cinzel", Georgia, serif;
    font-size: {fs}px;
    font-weight: 900;
    line-height: 1.08;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    background: linear-gradient(180deg, #FFF7DC 0%, #F5D47A 38%, #D49E30 74%, #A87416 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 3px 0 rgba(4, 8, 18, 0.95)) drop-shadow(0 6px 14px rgba(0, 0, 0, 0.78));
    margin-bottom: 10px;
    max-width: 100%;
  }}
  .book-sub {{
    font-family: "Cormorant Garamond", Georgia, serif;
    font-size: 21px;
    font-weight: 600;
    font-style: italic;
    line-height: 1.3;
    color: #E6ECF8;
    text-shadow: 0 2px 6px rgba(0,0,0,0.8);
    max-width: 440px;
    margin-bottom: 18px;
  }}
  .motto-seal {{
    margin-top: auto;
    padding-top: 12px;
    width: 86%;
    border-top: 1px solid rgba(232, 194, 102, 0.42);
    font-family: "Inter", sans-serif;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.24em;
    text-transform: uppercase;
    color: #E8C266;
  }}
</style>
</head>
<body>
  <div class="cover">
    <div class="bg-mandala">{MANDALA_EN_SVG}</div>
    <div class="bg-mandala-bottom">{MANDALA_EN_SVG}</div>
    <div class="spine"></div>
    <div class="frame"></div>
    <div class="corner c-tl">✦</div>
    <div class="corner c-tr">✦</div>
    <div class="corner c-bl">✦</div>
    <div class="corner c-br">✦</div>

    <div class="top-bar">
      <span><span class="top-om">ॐ</span> GURU KULA DESAM</span>
      <span>BOOK {key}</span>
    </div>

    <div class="art-wrap">
      <img src="{art_uri}" alt="">
      <div class="art-mandala">{MANDALA_EN_SVG}</div>
      <div class="art-vignette"></div>
    </div>

    <div class="title-plate">
      <div class="ornament-line">☸</div>
      <h1 class="book-title">{html.escape(main_en)}</h1>
      {f'<div class="book-sub">{html.escape(sub_en)}</div>' if sub_en else ''}
      <div class="motto-seal">DUTY · DIGNITY · DISCIPLINE</div>
    </div>
  </div>
</body>
</html>'''

    else:
        # Deep Temple Sanctum Crimson-Indigo edition — Tamil ONLY
        # Historic Engraved Chola / Temple-Inscription Tamil Display Typography:
        # Noto Serif Tamil Black (900) + Tiro Tamil (Harvard Murty Classical Library)
        tlen = len(title_ta)
        fs = 48 if tlen <= 9 else (41 if tlen <= 13 else (34 if tlen <= 18 else 28))
        return f'''<!DOCTYPE html>
<html lang="ta">
<head>
<meta charset="UTF-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Tamil:wght@700;800;900&family=Tiro+Tamil:ital@0;1&display=swap" rel="stylesheet">
<style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{ width: 600px; height: 840px; overflow: hidden; background: #140814; }}
  .cover {{
    position: relative;
    width: 600px;
    height: 840px;
    background: radial-gradient(circle at 52% 26%, #3D1024 0%, #1C0A1E 54%, #0B0714 100%);
    overflow: hidden;
    font-family: "Noto Serif Tamil", "Tiro Tamil", serif;
  }}
  /* Sacred Sri Chakra / Bhupura Mandala Background Layer */
  .bg-mandala {{
    position: absolute;
    inset: -34px -20px auto -20px;
    width: 640px;
    height: 640px;
    opacity: 0.16;
    pointer-events: none;
    z-index: 1;
  }}
  .bg-mandala-bottom {{
    position: absolute;
    left: 50%;
    bottom: -145px;
    transform: translateX(-50%);
    width: 470px;
    height: 470px;
    opacity: 0.15;
    pointer-events: none;
    z-index: 5;
  }}
  /* Left 3D Hardcover Spine Bevel */
  .spine {{
    position: absolute;
    inset: 0 auto 0 0;
    width: 30px;
    background: linear-gradient(90deg,
      rgba(255,230,170,0.22) 0px,
      rgba(0,0,0,0.44) 6px,
      rgba(0,0,0,0.68) 12px,
      rgba(255,230,170,0.16) 17px,
      rgba(0,0,0,0.22) 22px,
      transparent 30px);
    z-index: 20;
  }}
  /* Temple Gopuram Double 24K Gold Frame */
  .frame {{
    position: absolute;
    inset: 16px 16px 16px 32px;
    border: 2.2px solid rgba(244, 207, 116, 0.82);
    border-radius: 4px 12px 12px 4px;
    z-index: 15;
    pointer-events: none;
  }}
  .frame::after {{
    content: "";
    position: absolute;
    inset: 5px;
    border: 1px solid rgba(244, 207, 116, 0.38);
    border-radius: 2px 8px 8px 2px;
  }}
  .corner {{
    position: absolute;
    color: #F7D98B;
    font-size: 16px;
    line-height: 1;
    z-index: 16;
    text-shadow: 0 2px 6px rgba(0,0,0,0.85);
  }}
  .c-tl {{ top: 22px; left: 39px; }}
  .c-tr {{ top: 22px; right: 24px; }}
  .c-bl {{ bottom: 22px; left: 39px; }}
  .c-br {{ bottom: 22px; right: 24px; }}

  /* Top Historic Tamil Temple Masthead */
  .top-bar {{
    position: relative;
    z-index: 10;
    padding: 32px 36px 14px 52px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: #F7D98B;
    font-family: "Tiro Tamil", "Noto Serif Tamil", serif;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-shadow: 0 2px 5px rgba(0,0,0,0.9);
  }}
  .top-om {{
    color: #FFE7A8;
    font-size: 18px;
    margin-right: 6px;
  }}

  /* Arched Temple Sanctum Artwork Window (Distinct silhouette vs EN!) */
  .art-wrap {{
    position: relative;
    z-index: 6;
    margin: 2px 34px 0 50px;
    height: 452px;
    border-radius: 26px 26px 8px 8px;
    overflow: hidden;
    border: 2px solid rgba(244, 207, 116, 0.72);
    box-shadow: 0 18px 38px rgba(0,0,0,0.62), inset 0 0 28px rgba(20,8,20,0.5);
  }}
  .art-wrap img {{
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 22%;
    display: block;
    filter: contrast(1.06) saturate(1.12);
  }}
  .art-mandala {{
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 395px;
    height: 395px;
    opacity: 0.14;
    mix-blend-mode: screen;
    pointer-events: none;
  }}
  .art-vignette {{
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(28,10,30,0.14) 0%, rgba(28,10,30,0) 42%, rgba(20,8,20,0.62) 100%);
    pointer-events: none;
  }}

  /* Strong Historic Chola-Engraved 3D Gold Tamil Title Plate */
  .title-plate {{
    position: relative;
    z-index: 10;
    padding: 20px 34px 26px 50px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 296px;
  }}
  .ornament-line {{
    display: flex;
    align-items: center;
    gap: 12px;
    width: 80%;
    margin-bottom: 16px;
    color: #F4CF74;
    font-size: 16px;
  }}
  .ornament-line::before, .ornament-line::after {{
    content: "";
    flex: 1;
    height: 1.5px;
    background: linear-gradient(90deg, transparent, rgba(244,207,116,0.9), transparent);
  }}
  /* Multi-layer Chiseled Copper/Gold Temple Inscription Relief */
  .engraved-wrap {{
    position: relative;
    display: inline-block;
    margin-bottom: 14px;
  }}
  .book-title-shadow {{
    position: absolute;
    inset: 0;
    font-family: "Noto Serif Tamil", serif;
    font-size: {fs}px;
    font-weight: 900;
    line-height: 1.24;
    color: #16060E;
    transform: translate(0px, 4px);
    -webkit-text-stroke: 2.5px #2A0A14;
    filter: blur(1px);
    user-select: none;
  }}
  .book-title {{
    position: relative;
    font-family: "Noto Serif Tamil", serif;
    font-size: {fs}px;
    font-weight: 900;
    line-height: 1.24;
    background: linear-gradient(180deg, #FFF9E6 0%, #FCE08B 32%, #E2A933 68%, #9B640E 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    filter: drop-shadow(0 1px 0 rgba(255, 248, 220, 0.55)) drop-shadow(0 5px 12px rgba(0, 0, 0, 0.92));
  }}
  .classical-tag {{
    font-family: "Tiro Tamil", "Noto Serif Tamil", serif;
    font-size: 17px;
    color: #F3DEC0;
    letter-spacing: 0.03em;
    opacity: 0.92;
    margin-bottom: 16px;
  }}
  .motto-seal {{
    margin-top: auto;
    padding-top: 12px;
    width: 88%;
    border-top: 1px solid rgba(244, 207, 116, 0.45);
    font-family: "Tiro Tamil", "Noto Serif Tamil", serif;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.06em;
    color: #F7D98B;
  }}
</style>
</head>
<body>
  <div class="cover">
    <div class="bg-mandala">{MANDALA_TA_SVG}</div>
    <div class="bg-mandala-bottom">{MANDALA_TA_SVG}</div>
    <div class="spine"></div>
    <div class="frame"></div>
    <div class="corner c-tl">✦</div>
    <div class="corner c-tr">✦</div>
    <div class="corner c-bl">✦</div>
    <div class="corner c-br">✦</div>

    <div class="top-bar">
      <span><span class="top-om">ஓம்</span> குரு குல தேசம்</span>
      <span>நூல் {key}</span>
    </div>

    <div class="art-wrap">
      <img src="{art_uri}" alt="">
      <div class="art-mandala">{MANDALA_TA_SVG}</div>
      <div class="art-vignette"></div>
    </div>

    <div class="title-plate">
      <div class="ornament-line">☸</div>
      <div class="engraved-wrap">
        <div class="book-title-shadow" aria-hidden="true">{html.escape(title_ta)}</div>
        <h1 class="book-title">{html.escape(title_ta)}</h1>
      </div>
      <div class="classical-tag">வேத மரபுப் பாடநூல் · {book.get('chapters', 7)} இயல்கள் · {book.get('lessons', 49)} பாடங்கள்</div>
      <div class="motto-seal">கடமை · கண்ணியம் · கட்டுப்பாடு</div>
    </div>
  </div>
</body>
</html>'''


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sample", type=int, default=0, help="Only render first N books for QA")
    args = parser.parse_args()

    OUT_EN.mkdir(parents=True, exist_ok=True)
    OUT_TA.mkdir(parents=True, exist_ok=True)

    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    books = catalog["books"]
    if args.sample > 0:
        books = books[:args.sample]

    chrome_bin = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser")
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, executable_path=chrome_bin)
        page = browser.new_page(viewport={"width": 600, "height": 840}, device_scale_factor=1)
        # Pre-warm Google Fonts once so subsequent set_content calls are instant
        page.set_content(
            '<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800;900&family=Cormorant+Garamond:ital,wght@0,600;1,600&family=Inter:wght@600;700&family=Noto+Serif+Tamil:wght@700;800;900&family=Tiro+Tamil:ital@0;1&display=swap" rel="stylesheet">'
            '<div style="font-family:Cinzel;font-weight:900">TEST</div>'
            '<div style="font-family:Noto Serif Tamil;font-weight:900">பண்பியல்</div>'
            '<div style="font-family:Tiro Tamil">கடமை</div>',
            wait_until="networkidle",
        )
        page.evaluate("() => document.fonts.ready")

        for i, book in enumerate(books, 1):
            slug = book["slug"]
            src_cover = ROOT / book["cover"]
            if not src_cover.exists():
                print(f"SKIP missing cover: {src_cover}")
                continue
            art_uri = img_to_data_uri(src_cover)

            key_safe = str(book["key"]).strip()
            for lang, out_dir in (("en", OUT_EN), ("ta", OUT_TA)):
                out_file = out_dir / f"book_{key_safe}_{lang}.jpg"
                doc = build_cover_html(book, lang, art_uri)
                page.set_content(doc, wait_until="domcontentloaded")
                page.evaluate("() => document.fonts.ready")
                page.screenshot(path=str(out_file), type="jpeg", quality=88)

            if i % 10 == 0 or i == len(books):
                print(f"Rendered {i}/{len(books)} bilingual cover pairs ({i*2} images)")
        browser.close()


if __name__ == "__main__":
    main()
