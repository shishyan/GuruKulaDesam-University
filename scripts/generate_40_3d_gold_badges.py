#!/usr/bin/env python3
"""
Generate 40 bespoke ultra-modern 3D sculpted 24K gold & gemstone Vedic Recovery Badges
via gflow-headless (--model nano2, 10 clean 2x2 studio plates = 40 distinct emblems, ZERO text).
Splits each 1024x1024 plate into 4 quadrants, flood-fill removes only outer white background
to crisp anti-aliased RGBA transparency, tight-crops, saves 360x360 PNGs to assets/badges/<id>.png,
and builds a 5x8 visual QA contact sheet.
"""
import os
import shutil
import subprocess
from collections import deque
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path("/home/shishyan/GitHub/GuruKulaDesam-University")
PLATES_DIR = Path("/home/shishyan/.gemini/antigravity/brain/1e9a0eeb-2dd9-42d3-bf0e-485070e1ffe1/scratch/badge_plates_v7")
OUT_DIR = ROOT / "assets/badges"
PLATES_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)

PROJECT_ID = "997e6680-92ab-4b19-9855-14421557386b"

# Reuse already-verified Plate 1!
P1_EXISTING = Path("/home/shishyan/.gemini/antigravity/brain/1e9a0eeb-2dd9-42d3-bf0e-485070e1ffe1/scratch/test_plate_nano2.jpg")
if P1_EXISTING.exists() and not (PLATES_DIR / "plate_01.jpg").exists():
    shutil.copy2(P1_EXISTING, PLATES_DIR / "plate_01.jpg")

HEADER = (
    "Clean 2x2 studio arrangement of 4 widely separated, distinct luxury 3D sculpted 24K gold "
    "and gemstone Vedic award medallions on a pure solid snow-white background (#FFFFFF), "
    "zero grid lines, zero borders, zero text, zero letters, zero numbers anywhere, "
    "rich 3D metallic jewelry relief and polished specular gold reflections: "
)
FOOTER = " Pure solid #FFFFFF snow-white background, generous white space between all 4 medallions, strictly NO text, NO words, NO letters, NO numbers."

PLATES = [
    (
        "plate_01",
        ["reduce-gaming-addiction", "physical-social-interest", "learn-and-earn-respect", "learn-golden-virtues"],
        "top-left brushed 24K gold scalloped lotus octagon with deep sapphire crystal; "
        "top-right sculpted 24K gold sunburst lotus medallion with emerald jewel over golden mountains; "
        "bottom-left ornate 3D sculpted 24K gold temple filigree shield with ruby lotus and white jasmine; "
        "bottom-right 3D sculpted 24K gold 16-petal lotus-wreath with glowing amber heart."
    ),
    (
        "plate_02",
        ["learn-sacred-mantras", "anger-reset-calmness", "study-focus-discipline", "gratitude-over-entitlement"],
        "top-left ornate 3D 24K gold lotus-ring medallion enclosing a glowing royal amethyst crystal conch and concentric sound-wave gold rings; "
        "top-right sculpted 3D 24K gold circular filigree emblem framing a tranquil turquoise aquamarine lotus floating over calm sculpted gold waves; "
        "bottom-left beveled 24K gold faceted octagonal crest framing a deep teal emerald crystal with a single-pointed radiant golden oil-lamp flame; "
        "bottom-right sculpted 3D 24K gold sunburst medallion holding an overflowing golden sacred vessel (kalasha) crowned with warm citrine jewels and lotus buds."
    ),
    (
        "plate_03",
        ["peer-pressure-courage", "diaspora-cultural-pride", "karma-accountability", "sleep-morning-acara"],
        "top-left ornate 3D 24K gold royal fortress shield emblem framing a cobalt-indigo faceted crystal with a crisp sculpted golden compass star; "
        "top-right sculpted 3D 24K gold temple-arch medallion enclosing a gleaming golden South Indian temple gopuram rising over glowing coral-amber roots and lotus petals; "
        "bottom-left beveled 24K gold octagonal crest holding a deep royal-blue sapphire center with sculpted golden balanced scales of Dharma; "
        "bottom-right radiant 3D sculpted 24K gold sunburst award coin framing a warm orange-topaz rising dawn sun above sculpted gold lotus clouds."
    ),
    (
        "plate_04",
        ["sibling-family-teamwork", "overcome-exam-anxiety", "mindful-money-stewardship", "compassionate-speech-listening"],
        "top-left ornate 3D 24K gold ceremonial shield framing a rose-magenta ruby crystal with three interlocked sculpted golden temple pillars under one golden arch; "
        "top-right sleek 3D 24K gold scalloped lotus medallion enclosing a luminous sky-cyan diamond crystal radiating calm golden lotus petals; "
        "bottom-left faceted 24K gold octagonal medallion framing a forest-emerald gemstone with a sprouting golden lotus leaf and delicate pearl accents; "
        "bottom-right sculpted 3D 24K gold 12-petal lotus wreath enclosing a glowing purple amethyst lotus flower with delicate golden acoustic petals."
    ),
    (
        "plate_05",
        ["cosmos-nature-wonder", "guru-mentor-coachability", "teen-purpose-identity", "mindful-vedic-parenting"],
        "top-left sculpted 3D 24K gold celestial mandala medallion framing a deep cerulean star-sapphire center with a radiant 8-point golden star and five tiny gemstones; "
        "top-right ornate 3D 24K gold scalloped lotus shield framing a deep violet amethyst center with two sculpted golden brass oil lamps illuminating each other; "
        "bottom-left modern 3D sculpted 24K gold faceted hexagonal diamond crest with midnight-indigo crystal and an ascending golden mountain path pointing to a north star; "
        "bottom-right warm 3D sculpted 24K gold banyan-leaf sunburst medallion enclosing a glowing crimson garnet hearth lamp surrounded by delicate white blossoms."
    ),
    (
        "plate_06",
        ["social-media-short-video-addiction", "vaping-smoking-substance-recovery", "pornography-lust-brahmacharya", "junk-food-sugar-night-bingeing"],
        "top-left modern 3D sculpted 24K gold octagonal crest framing an electric-indigo crystal with a luminous golden unchained radiant eye of clarity; "
        "top-right ornate 3D 24K gold ceremonial shield enclosing a crimson-coral ruby jewel with sculpted golden soaring phoenix-lotus wings of pure breath; "
        "bottom-left sculpted 3D 24K gold diamond-shield crest framing a royal purple amethyst center with a pure crystalline white-diamond ascending flame inside a lotus; "
        "bottom-right sculpted 3D 24K gold lotus-petal circular medallion enclosing a fresh jade-emerald carved sacred leaf with a glistening dewdrop diamond."
    ),
    (
        "plate_07",
        ["online-gambling-betting-lootboxes", "toxic-validation-fomo-comparison", "chronic-lying-secrecy-double-life", "loneliness-despair-spiritual-anchor"],
        "top-left beveled 24K gold octagonal award crest framing a burnished amber-citrine crystal with sculpted golden ascending temple steps leading to a crown star; "
        "top-right sculpted 3D 24K gold circular filigree medallion framing a radiant azure-blue faceted diamond shining independently with delicate gold sun-rays; "
        "bottom-left ultra-modern 3D 24K gold hexagonal crest enclosing a crystal-clear teal-emerald prism jewel refracting warm golden rays of truth; "
        "bottom-right ornate 3D 24K gold scalloped lotus sanctuary medallion framing a warm ruby-rose center holding a glowing golden temple lantern illuminated by a gentle golden ray from above."
    ),
    (
        "plate_08",
        ["entrepreneur-stress-ethical-wealth", "workaholism-family-neglect", "marital-harmony-ego-dissolution", "parental-burnout-anger-guilt"],
        "top-left ornate 3D 24K gold royal shield framing a rich emerald-green crystal with an intricate sculpted golden Dharma wheel crowned by a diamond spire; "
        "top-right warm 3D sculpted 24K gold sunburst medallion enclosing a sunset-amber gemstone with a welcoming sculpted golden home archway and warm hearth glow; "
        "bottom-left sculpted 3D 24K gold double-lotus medallion framing a rose-pink tourmaline jewel with two intertwined golden rings embracing one blooming lotus heart; "
        "bottom-right serene 3D sculpted 24K gold scalloped medallion enclosing a tranquil aqua-cyan crystal with a graceful sculpted golden dove gliding over calm ripples."
    ),
    (
        "plate_09",
        ["debt-greed-financial-peace", "alcohol-coping-adult-habits", "leadership-ego-betrayal-calm", "midlife-emptiness-higher-purpose"],
        "top-left sculpted 3D 24K gold sunburst lotus coin framing a warm honey-gold topaz crystal holding a serene golden lotus resting calmly on smooth water; "
        "top-right beveled 24K gold octagonal medallion framing a deep purple amethyst crystal with a brilliant luminous golden morning star rising clear and radiant; "
        "bottom-left ornate 3D sculpted 24K gold royal fortress shield framing a deep navy-sapphire crystal with a steadfast sculpted golden temple citadel crest; "
        "bottom-right radiant 3D sculpted 24K gold 16-petal lotus-sunburst medallion framing a glowing vermilion-gold sunrise over a straight ascending golden highway."
    ),
    (
        "plate_10",
        ["inlaws-extended-family-grace", "bridging-teen-parent-generation-gap", "elderly-parent-care-pithru-seva", "family-grief-crisis-resilience"],
        "top-left ornate 3D 24K gold scalloped lotus medallion framing a deep magenta-ruby jewel with three harmonious golden blooming lotus buds united on one golden stem; "
        "top-right sculpted 3D 24K gold circular filigree award emblem enclosing a bright sky-blue sapphire center with an elegant sculpted golden arched bridge crowned with a star; "
        "bottom-left warm 3D sculpted 24K gold sunburst ceremonial crest framing a rich amber-gold gemstone with two sculpted golden sheltering hands cradling a glowing temple flame; "
        "bottom-right deeply sculpted 3D 24K gold temple shield medallion framing a regal violet amethyst crystal with a protective golden lotus arch, tiny white jasmine flowers, and a serene eternal light."
    ),
]


def find_plate_file(plate_name: str):
    for ext in (".jpg", ".png", ".webp"):
        p = PLATES_DIR / f"{plate_name}{ext}"
        if p.exists() and p.stat().st_size > 15000:
            return p
    return None


def generate_plate(plate_name: str, desc: str) -> Path:
    existing = find_plate_file(plate_name)
    if existing:
        print(f"[SKIP] {plate_name} already exists: {existing.name}", flush=True)
        return existing

    out_target = PLATES_DIR / f"{plate_name}.png"
    prompt = HEADER + desc + FOOTER
    env = os.environ.copy()
    env["GFLOW_CLI_AGENT_CENTRIC_COMPOSER"] = "1"
    cmd = [
        "gflow-headless", "image", "t2i",
        "--model", "nano2",
        "--aspect", "1:1",
        "-n", "1",
        "--project", PROJECT_ID,
        "--out-file", str(out_target),
        prompt,
    ]
    print(f"[GEN] {plate_name} ...", flush=True)
    res = subprocess.run(cmd, env=env, capture_output=True, text=True, timeout=180)
    found = find_plate_file(plate_name)
    if not found:
        raise RuntimeError(f"Failed generating {plate_name}: rc={res.returncode}\n{res.stdout}\n{res.stderr}")
    print(f"[OK] {plate_name} -> {found.name} ({found.stat().st_size // 1024} KB)", flush=True)
    return found


def remove_outer_white_bg(im: Image.Image) -> Image.Image:
    """Edge-floodfill removal of pure snow-white background while preserving interior white blossoms & specular highlights."""
    rgba = im.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    def is_bg_like(r, g, b):
        # High brightness and low saturation = studio white / soft white shadow edge
        mx, mn = max(r, g, b), min(r, g, b)
        return mn >= 228 and (mx - mn) <= 22

    visited = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg_like(r, g, b):
                visited[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if not visited[y][x]:
                r, g, b, _ = px[x, y]
                if is_bg_like(r, g, b):
                    visited[y][x] = True
                    q.append((x, y))

    while q:
        x, y = q.popleft()
        px[x, y] = (255, 255, 255, 0)
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg_like(r, g, b):
                    visited[ny][nx] = True
                    q.append((nx, ny))

    # Soften 1-2px halo fringe adjacent to transparent pixels for crisp anti-aliased edges
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a > 0:
                mn = min(r, g, b)
                mx = max(r, g, b)
                if mn >= 200 and (mx - mn) <= 28:
                    # Check if touching transparent background
                    if any(px[nx, ny][3] == 0 for nx, ny in ((x-1,y),(x+1,y),(x,y-1),(x,y+1))):
                        new_a = max(0, min(255, int((235 - mn) * 7.5)))
                        px[x, y] = (r, g, b, new_a)

    # Tight bounding-box crop with 6% clean breathing margin on square canvas
    bbox = rgba.getbbox()
    if bbox:
        crop = rgba.crop(bbox)
        cw, ch = crop.size
        side = int(max(cw, ch) * 1.10)
        canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
        canvas.paste(crop, ((side - cw) // 2, (side - ch) // 2), crop)
        rgba = canvas

    return rgba.resize((360, 360), Image.Resampling.LANCZOS)


def main():
    extracted = []
    for plate_name, slugs, desc in PLATES:
        pf = generate_plate(plate_name, desc)
        im = Image.open(pf).convert("RGBA")
        w, h = im.size
        hw, hh = w // 2, h // 2
        quads = [
            im.crop((0, 0, hw, hh)),
            im.crop((hw, 0, w, hh)),
            im.crop((0, hh, hw, h)),
            im.crop((hw, hh, w, h)),
        ]
        for slug, qim in zip(slugs, quads):
            badge = remove_outer_white_bg(qim)
            out_png = OUT_DIR / f"{slug}.png"
            badge.save(out_png, format="PNG", optimize=True)
            extracted.append((slug, out_png))
        print(f"  -> Extracted 4 transparent 3D PNG badges from {plate_name}", flush=True)

    # Build 8x5 QA contact sheet (all 40 badges at a glance!)
    cols, rows = 8, 5
    cell = 180
    sheet = Image.new("RGB", (cols * cell, rows * cell), (248, 250, 252))
    draw = ImageDraw.Draw(sheet)
    for idx, (slug, pth) in enumerate(extracted):
        r, c = divmod(idx, cols)
        bi = Image.open(pth).convert("RGBA").resize((146, 146), Image.Resampling.LANCZOS)
        sheet.paste(bi, (c * cell + 17, r * cell + 10), bi)
        draw.text((c * cell + 10, r * cell + 160), f"#{idx+1:02d} {slug[:16]}", fill=(30, 41, 59))
    qa_path = PLATES_DIR / "contact_sheet_40_3d_badges.png"
    sheet.save(qa_path)
    print(f"SUCCESS: Extracted {len(extracted)}/40 sculpted 3D badges! Contact sheet: {qa_path}", flush=True)


if __name__ == "__main__":
    main()
