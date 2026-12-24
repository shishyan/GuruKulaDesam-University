#!/usr/bin/env python3
"""
Vedic Wisdom Academy by Guru Kula Desam — SSOT Multi-Page Editorial Site Generator (v4.0)
Generates 52 clean, focused, uncluttered HTML pages directly from:
  - data/academy_levels.json
  - data/catalog.json
  - data/books/book<key>.json (all 31 books)

Page Map (52 pages total):
  10 Common Editorial & Workspace Pages:
     /, /levels/, /books/, /study-plan/, /classroom/, /enroll/, /about/,
     /reader/, /pdf/, /my-learning/
   7 Dedicated Level Pages:
     /levels/level-1-seeker/ ... /levels/level-7-fellow/
  31 Dedicated Book Pages:
     /books/<slug>/ (one full syllabus & cover page per book A, B, C, 1..28)
   4 Backwards-Compatible Certification Hubs:
     /school/, /college/, /university/, /academy/
"""
import html
import json
from pathlib import Path

ROOT = Path("/home/shishyan/GitHub/GuruKulaDesam-University")
DATA = ROOT / "data"

BOOK_SLUGS = {
    "A": "anbiyal",
    "B": "ezhuthiyal",
    "C": "enniyal",
    "1": "panbiyal",
    "2": "gunaviyal",
    "3": "kanmaviyal",
    "4": "thanmaviyal",
    "5": "andaviyal",
    "6": "bhakthiyiyal",
    "7": "vazhviyal",
    "8": "poruliyal",
    "9": "inbaviyal",
    "10": "meiyiyal",
    "11": "gnanaviyal",
    "12": "yogaviyal",
    "13": "sutraviyal",
    "14": "vedangaviyal",
    "15": "ramayanaviyal",
    "16": "bharataviyal",
    "17": "ilakkanaviyal",
    "18": "shastraviyal",
    "19": "veda-mantraviyal",
    "20": "agamaviyal",
    "21": "bhashyaviyal",
    "22": "upavedaviyal",
    "23": "purana-vasishthaviyal",
    "24": "madalaya-marabiyal",
    "25": "vada-shastra",
    "26": "olai-chuvadiyiyal",
    "27": "samarasa-sampradaya",
    "28": "kovil-agama-dharma",
}

COVER_FILES = {
    "A": "assets/covers/cover_gradeA.jpg",
    "B": "assets/covers/cover_gradeB.jpg",
    "C": "assets/covers/cover_gradeC.jpg",
    "1": "assets/covers/cover_grade1.jpg",
    "2": "assets/covers/cover_grade2.jpg",
    "3": "assets/covers/cover_grade3.jpg",
    "4": "assets/covers/cover_grade4.jpg",
    "5": "assets/covers/cover_grade5.jpg",
    "6": "assets/covers/cover_grade6.jpg",
    "7": "assets/covers/cover_grade7.jpg",
    "8": "assets/covers/cover_grade8_poruliyal.jpg",
    "9": "assets/covers/cover_grade9_inbaviyal.jpg",
    "10": "assets/covers/cover_grade10.jpg",
    "11": "assets/covers/cover_grade11.jpg",
    "12": "assets/covers/cover_grade12.jpg",
}

LEVEL_SLUGS = {
    1: "level-1-seeker",
    2: "level-2-disciple",
    3: "level-3-apprentice",
    4: "level-4-practitioner",
    5: "level-5-master",
    6: "level-6-scholar",
    7: "level-7-fellow",
}

# Light-editorial harmonious ribbon & soft tint colors for the 7 levels
LEVEL_LIGHT_PALETTE = {
    1: {"ribbon": "#7C4A21", "tint": "#FBF4EC", "border": "#D6B89C", "dot_border": "#7C4A21"},  # Brown
    2: {"ribbon": "#1D4ED8", "tint": "#EFF6FF", "border": "#BFDBFE", "dot_border": "#1D4ED8"},  # Blue
    3: {"ribbon": "#047857", "tint": "#ECFDF5", "border": "#A7F3D0", "dot_border": "#047857"},  # Green
    4: {"ribbon": "#B45309", "tint": "#FFFBEB", "border": "#FDE68A", "dot_border": "#B45309"},  # Gold
    5: {"ribbon": "#3730A3", "tint": "#EEF2FF", "border": "#C7D2FE", "dot_border": "#3730A3"},  # Indigo
    6: {"ribbon": "#6D28D9", "tint": "#F5F3FF", "border": "#DDD6FE", "dot_border": "#6D28D9"},  # Violet
    7: {"ribbon": "#F8FAFC", "tint": "#FFFFFF", "border": "#C8C0B2", "dot_border": "#94A3B8"},  # Pure White
}

MONOGRAPH_BG = {
    "UG": "linear-gradient(160deg, #1E293B 0%, #312E81 100%)",
    "PG": "linear-gradient(160deg, #3B0764 0%, #581C87 100%)",
    "PhD": "linear-gradient(160deg, #4C0519 0%, #881337 100%)",
}


def e(s):
    return html.escape("" if s is None else str(s), quote=True)


def write_page(rel_path: str, content: str):
    out = ROOT / rel_path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(content, encoding="utf-8")


def rel_root(rel_path: str) -> str:
    depth = len(Path(rel_path).parent.parts)
    return "." if depth == 0 else "/".join([".."] * depth)


def render_cover_visual(book: dict, r: str, large: bool = False) -> str:
    key = str(book["key"])
    cov = COVER_FILES.get(key)
    if cov and (ROOT / cov).exists():
        return f'<img src="{r}/{cov}" alt="{e(book["title_ta"])} — {e(book.get("title_en", ""))}" loading="lazy">'
    tier = book.get("tier", "UG")
    bg = MONOGRAPH_BG.get(tier, MONOGRAPH_BG["UG"])
    short_en = (book.get("title_en") or "").split("—")[0].strip()
    sub_en = (book.get("title_en") or "").split("—")[1].strip() if "—" in (book.get("title_en") or "") else ""
    tier_lbl = {"UG": "Classical Volume", "PG": "Acharya Monograph", "PhD": "Doctoral Research"}.get(tier, "Academy Volume")
    font_ta = "1.55rem" if large else "1.14rem"
    return f'''<div class="vwa-monograph-plate" style="background:{bg};">
      <div class="vwa-mono-tier">{e(tier_lbl)} • Book {e(key)}</div>
      <div class="vwa-mono-center">
        <div class="vwa-mono-ta" style="font-size:{font_ta};">{e(book["title_ta"])}</div>
        <div class="vwa-mono-en">{e(short_en)}</div>
      </div>
      <div class="vwa-mono-foot">Vedic Wisdom Academy • Guru Kula Desam</div>
    </div>'''


def render_book_card(book: dict, level_by_book: dict, levels_map: dict, r: str, extra_tags=None) -> str:
    key = str(book["key"])
    slug = BOOK_SLUGS[key]
    lvl_num = level_by_book.get(key, 1)
    lvl = levels_map[lvl_num]
    pal = LEVEL_LIGHT_PALETTE[lvl_num]
    cert_id = lvl["cert_id"]
    tags = [book.get("tier", ""), cert_id, f"level-{lvl_num}"]
    if extra_tags:
        tags.extend(extra_tags)
    search_blob = f"{book['title_ta']} {book.get('title_en','')} {book.get('tier','')} {lvl['rank_en']} {lvl['color_name']} book {key}"
    dot_style = f"background:{pal['ribbon']};border:1px solid {pal['dot_border']};"
    return f'''<a class="vwa-book-card" href="{r}/books/{slug}/" data-filter-tags="{e(','.join(tags))}" data-search-text="{e(search_blob)}">
      <div class="vwa-book-cover-wrap">{render_cover_visual(book, r, large=False)}</div>
      <div class="vwa-book-body">
        <div class="vwa-book-kicker">
          <span>Book {e(key)} • {e(book.get("tier",""))}</span>
          <span style="display:inline-flex;align-items:center;gap:5px;"><span class="vwa-dot" style="{dot_style}"></span>L{lvl_num} {e(lvl["color_name"])}</span>
        </div>
        <div class="vwa-book-title-ta">{e(book["title_ta"])}</div>
        <div class="vwa-book-title-en">{e(book.get("title_en",""))}</div>
        <div class="vwa-book-foot">
          <span>{book.get("chapters", 7)} Chapters • {book.get("lessons", 49)} Lessons</span>
          <span class="vwa-open-arrow">View Book →</span>
        </div>
      </div>
    </a>'''


def render_shell(
    rel_path: str,
    title: str,
    description: str,
    active_nav: str,
    body_html: str,
    academy: dict,
    extra_head: str = "",
    extra_scripts: str = "",
    body_class: str = "vwa-site",
) -> str:
    r = rel_root(rel_path)

    def nav_cls(k):
        return ' class="active"' if active_nav == k else ""

    levels_footer = "\n".join(
        f'<li><a href="{r}/levels/{LEVEL_SLUGS[l["level"]]}/">Level {l["level"]}: {e(l["rank_en"].replace("Vedic Wisdom ", ""))} ({e(l["color_name"])} • {e(l["duration_en"])})</a></li>'
        for l in academy["levels"]
    )

    return f'''<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{e(title)}</title>
  <meta name="description" content="{e(description)}">
  <link rel="icon" type="image/png" href="{r}/assets/logo.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,500&family=Noto+Sans+Tamil:wght@400;500;600;700&family=Noto+Serif+Tamil:wght@600;700&display=swap" rel="stylesheet">
  {extra_head}
  <link rel="stylesheet" href="{r}/assets/css/editorial.css?v=4.0">
</head>
<body class="{body_class}">
  <header class="vwa-header no-print">
    <div class="vwa-header-inner">
      <a class="vwa-brand" href="{r}/">
        <img src="{r}/assets/logo.png" alt="Vedic Wisdom Academy by Guru Kula Desam">
        <div>
          <div class="vwa-brand-name">Vedic Wisdom Academy</div>
          <div class="vwa-brand-sub">by Guru Kula Desam • வேத ஞானக் கழகம்</div>
        </div>
      </a>
      <nav class="vwa-nav" aria-label="Primary Navigation">
        <a href="{r}/levels/"{nav_cls("levels")}>Levels (7)</a>
        <a href="{r}/books/"{nav_cls("books")}>Books (31)</a>
        <a href="{r}/study-plan/"{nav_cls("study-plan")}>Study Plan</a>
        <a href="{r}/classroom/"{nav_cls("classroom")}>Classes</a>
        <a href="{r}/about/"{nav_cls("about")}>About</a>
      </nav>
      <div class="vwa-header-actions">
        <a class="vwa-nav-quiet{" active" if active_nav == "my-learning" else ""}" href="{r}/my-learning/">My Learning</a>
        <a class="vwa-btn vwa-btn-primary vwa-btn-sm" href="{r}/enroll/">Enroll Free</a>
      </div>
      <button id="vwaMenuBtn" class="vwa-menu-btn" aria-label="Toggle Menu" aria-expanded="false">☰</button>
    </div>
    <div id="vwaMobileDrawer" class="vwa-mobile-drawer">
      <a href="{r}/">Home</a>
      <a href="{r}/levels/">7-Level Progression</a>
      <a href="{r}/books/">31-Book Open Library</a>
      <a href="{r}/study-plan/">Custom Study Plan</a>
      <a href="{r}/classroom/">Animated Classes &amp; Live Q&amp;A</a>
      <a href="{r}/about/">Mission &amp; Indian Authority</a>
      <a href="{r}/my-learning/">My Learning &amp; Quizzes</a>
      <a class="vwa-btn vwa-btn-primary" href="{r}/enroll/" style="width:100%;">Enroll Free (Voluntary Guru-Dakshina)</a>
    </div>
  </header>

  <main style="flex:1;">
    {body_html}
  </main>

  <footer class="vwa-footer no-print">
    <div class="vwa-container">
      <div class="vwa-footer-grid">
        <div>
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px;">
            <img src="{r}/assets/logo.png" alt="Guru Kula Desam" style="width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,0.2);">
            <div>
              <div style="font-family:var(--font-serif);font-size:1.15rem;color:#FFF;font-weight:600;">Vedic Wisdom Academy</div>
              <div style="font-size:0.75rem;color:#A89F92;">by Guru Kula Desam • வேத ஞானக் கழகம்</div>
            </div>
          </div>
          <p style="margin:0 0 14px;line-height:1.65;color:#B8B0A4;max-width:36ch;">
            Reinforcing good habits, respect, discipline, and timeless Vedic clarity across a 24.5-year lifelong journey. 100% free to browse; supported strictly by voluntary Guru-Dakshina.
          </p>
          <p style="margin:0;font-size:0.79rem;color:#FDE68A;">
            🇮🇳 Standing strictly under Indian Dharmic, Vedic, and Indian statutory traditional scholarly authorities.
          </p>
        </div>
        <div>
          <h4>7-Level Path (24.5 Yrs)</h4>
          <ul>
            {levels_footer}
          </ul>
        </div>
        <div>
          <h4>Academy</h4>
          <ul>
            <li><a href="{r}/books/">31-Book Open Library</a></li>
            <li><a href="{r}/study-plan/">Custom Study Plan Builder</a></li>
            <li><a href="{r}/classroom/">Animated Classes &amp; Live Q&amp;A</a></li>
            <li><a href="{r}/reader/">Web Book Reader</a></li>
            <li><a href="{r}/pdf/">Full-Book PDF Study Room</a></li>
            <li><a href="{r}/my-learning/">My Learning &amp; Assessments</a></li>
          </ul>
        </div>
        <div>
          <h4>Community &amp; Dharma</h4>
          <ul>
            <li><a href="{r}/enroll/">Open Free Enrollment</a></li>
            <li><a href="{r}/enroll/#guru-dakshina">Voluntary Guru-Dakshina</a></li>
            <li><a href="{r}/about/">Mission &amp; Indian Authority</a></li>
            <li><a href="https://www.gurukuladesam.com/" target="_blank" rel="noopener">gurukuladesam.com ↗</a></li>
            <li><a href="https://www.youtube.com/@guru-kula-desam" target="_blank" rel="noopener">YouTube (@guru-kula-desam) ↗</a></li>
          </ul>
        </div>
      </div>
      <div class="vwa-footer-bottom">
        <span>© Vedic Wisdom Academy by Guru Kula Desam • Open Dharmic Education</span>
        <span>4-Language Roadmap: Tamil (Live) • English • Telugu • Hindi</span>
      </div>
    </div>
  </footer>

  <script>window.VWA_ROOT = "{r}";</script>
  <script src="{r}/assets/js/editorial.js?v=4.0"></script>
  {extra_scripts}
</body>
</html>
'''


def main():
    academy = json.loads((DATA / "academy_levels.json").read_text(encoding="utf-8"))
    catalog = json.loads((DATA / "catalog.json").read_text(encoding="utf-8"))
    books = catalog["books"]
    book_map = {str(b["key"]): b for b in books}
    levels = academy["levels"]
    levels_map = {l["level"]: l for l in levels}

    # Build authoritative primary level mapping per book
    level_by_book = {}
    for l in levels:
        for k in l["mandatory_books"]:
            level_by_book.setdefault(str(k), l["level"])
    for l in levels:
        for k in l["elective_books"]:
            level_by_book.setdefault(str(k), l["level"])
    for b in books:
        k = str(b["key"])
        b["slug"] = BOOK_SLUGS[k]
        b["primary_level"] = level_by_book.get(k, 1)
        if k in COVER_FILES:
            b["cover"] = COVER_FILES[k]

    for l in levels:
        l["slug"] = LEVEL_SLUGS[l["level"]]

    # Save enriched SSOT JSON cleanly
    (DATA / "catalog.json").write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (DATA / "academy_levels.json").write_text(json.dumps(academy, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Preload real syllabus data from all 31 book*.json files
    book_details = {}
    for b in books:
        k = str(b["key"])
        bf = DATA / "books" / f"book{k}.json"
        if bf.exists():
            book_details[k] = json.loads(bf.read_text(encoding="utf-8"))

    sample = academy.get("sample_classroom", {})
    generated = []

    # =====================================================================
    # 1. HOMEPAGE (/) — Clean, Spacious, Editorial (Zero Developer Clutter!)
    # =====================================================================
    def build_home_html(rel_path: str):
        r = rel_root(rel_path)
        cert_cards = []
        cert_links = {"foundation": f"{r}/levels/{LEVEL_SLUGS[1]}/", "advanced": f"{r}/levels/{LEVEL_SLUGS[3]}/", "mastery": f"{r}/levels/{LEVEL_SLUGS[5]}/"}
        for c in academy["certifications"]:
            pills = "".join(
                f'<a class="vwa-crest-pill" href="{r}/levels/{LEVEL_SLUGS[ln]}/"><span class="vwa-dot" style="background:{LEVEL_LIGHT_PALETTE[ln]["ribbon"]};border:1px solid {LEVEL_LIGHT_PALETTE[ln]["dot_border"]};"></span>L{ln} {e(levels_map[ln]["color_name"])}</a>'
                for ln in c["levels"]
            )
            cert_cards.append(f'''<article class="vwa-cert-card">
              <div>
                <div class="vwa-cert-tag">{e(c["duration_label"])}</div>
                <h3 class="vwa-h3">{e(c["name_en"])}</h3>
                <div class="vwa-cert-ta">{e(c["name_ta"])}</div>
                <p>{e(c["summary_en"])}</p>
                <div class="vwa-cert-dots">{pills}</div>
              </div>
              <div>
                <a class="vwa-section-link" href="{cert_links[c["id"]]}">Explore {e(c["name_en"].replace("Vedic Wisdom ", ""))} →</a>
              </div>
            </article>''')

        level_tiles = []
        for l in levels:
            pal = LEVEL_LIGHT_PALETTE[l["level"]]
            rib_border = "border:1px solid #CBD5E1;" if l["level"] == 7 else ""
            level_tiles.append(f'''<a class="vwa-level-card" href="{r}/levels/{l["slug"]}/" style="background:{pal["tint"]};border-color:{pal["border"]};">
              <div>
                <div class="vwa-level-ribbon" style="background:{pal["ribbon"]};{rib_border}"></div>
                <div class="vwa-level-kicker"><span>Level {l["level"]}</span><span>{e(l["color_name"])}</span></div>
                <div class="vwa-level-title">{e(l["rank_en"].replace("Vedic Wisdom ", ""))}</div>
                <div class="vwa-level-ta">{e(l["rank_ta"].split("(")[0].strip())}</div>
              </div>
              <div class="vwa-level-dur">{e(l["duration_en"])}</div>
            </a>''')

        featured_keys = ["1", "6", "11", "15"]
        featured_cards = "\n".join(render_book_card(book_map[k], level_by_book, levels_map, r) for k in featured_keys if k in book_map)

        body = f'''
        <!-- Split Editorial Hero -->
        <section class="vwa-hero-split">
          <div class="vwa-container">
            <div class="vwa-hero-grid">
              <div>
                <div class="vwa-invocation"><strong>ஓம் சஹ நாவவது</strong> <span>• Om Saha Nāvavatu — May teacher &amp; student be illumined together</span></div>
                <div class="vwa-eyebrow">Vedic Wisdom Academy • by Guru Kula Desam</div>
                <h1 class="vwa-h1">Timeless Vedic wisdom for focused, dignified living.</h1>
                <p class="vwa-ta-sub">வேத ஞானக் கழகம் — நல்லொழுக்கம், மரியாதை, கட்டுப்பாடு &amp; தெளிவான வாழ்க்கை</p>
                <p class="vwa-lead">
                  We do not compete with conventional schooling—we fill what is truly missing: daily good habits, respect for parents and teachers, inner steadiness, and freedom from constant distraction. Open worldwide across a 7-level, 24.5-year lifelong path.
                </p>
                <p style="margin:12px 0 0;font-size:0.86rem;color:var(--ink-muted);max-width:60ch;">
                  <strong style="color:var(--ink);">Language Readiness:</strong> All 31 books are live in Tamil today with English titles &amp; bilingual parent guidance. Full English, Telugu, and Hindi editions roll out right after Tamil core finalization.
                </p>
                <div class="vwa-hero-cta">
                  <a class="vwa-btn vwa-btn-primary" href="{r}/levels/#placement-finder">Find Your Child's Level</a>
                  <a class="vwa-btn vwa-btn-outline" href="{r}/books/">Browse All 31 Books Free</a>
                </div>
                <div class="vwa-hero-meta">
                  <div><strong>7 Levels</strong>24.5-Year Lifelong Path</div>
                  <div><strong>31 Books</strong>1,488+ Open Lessons</div>
                  <div><strong>1.5–3 hrs/wk</strong>Calm, Exam-Free Pace</div>
                </div>
              </div>
              <div class="vwa-cover-trio" aria-label="Featured Textbooks">
                <a href="{r}/books/panbiyal/" title="Panbiyal — Level 1"><img src="{r}/assets/covers/cover_grade1.jpg" alt="Panbiyal Book Cover"><figcaption>L1 • Panbiyal</figcaption></a>
                <a href="{r}/books/bhakthiyiyal/" title="Bhakthiyiyal — Level 3"><img src="{r}/assets/covers/cover_grade6.jpg" alt="Bhakthiyiyal Book Cover"><figcaption>L3 • Bhakthiyiyal</figcaption></a>
                <a href="{r}/books/gnanaviyal/" title="Gnanaviyal — Level 5"><img src="{r}/assets/covers/cover_grade11.jpg" alt="Gnanaviyal Book Cover"><figcaption>L5 • Gnanaviyal</figcaption></a>
              </div>
            </div>
          </div>
        </section>

        <!-- Quiet 3-Pillar Open Gurukulam Strip -->
        <section class="vwa-section-sm vwa-section-tint">
          <div class="vwa-container">
            <div class="vwa-pillars">
              <div class="vwa-pillar">
                <div class="vwa-pillar-num">01 • Open Access</div>
                <h3>100% Free to Browse &amp; Learn</h3>
                <p>Every book (Web &amp; PDF), pre-recorded animated class, and self-assessment is open worldwide—with zero paywalls and zero credit-card gates.</p>
              </div>
              <div class="vwa-pillar">
                <div class="vwa-pillar-num">02 • Gurukulam Dharma</div>
                <h3>Voluntary Guru-Dakshina Only</h3>
                <p>Following India's sacred Gurukulam tradition, financial support is strictly an optional donation offered freely out of gratitude—never mandatory.</p>
              </div>
              <div class="vwa-pillar">
                <div class="vwa-pillar-num">03 • Cultural Sovereignty</div>
                <h3>Indian Dharmic Authority Only</h3>
                <p>Standing exclusively under Indian Dharmic, Vedic, and Indian statutory traditional scholarly authorities. No foreign body accredits Sanatana wisdom.</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Three Core Certifications -->
        <section class="vwa-section">
          <div class="vwa-container">
            <div class="vwa-section-head">
              <div>
                <div class="vwa-eyebrow">Structured Progression</div>
                <h2 class="vwa-h2">Three Core Certifications</h2>
                <p class="vwa-lead" style="font-size:0.98rem;">Each certification combines Mandatory Core books with Parent-Chosen Electives tailored to your family's goals.</p>
              </div>
              <a class="vwa-section-link" href="{r}/study-plan/">Build Your Custom Study Plan →</a>
            </div>
            <div class="vwa-cert-grid">
              {''.join(cert_cards)}
            </div>
          </div>
        </section>

        <!-- 7-Level Lifelong Journey (Links to 7 Dedicated Pages) -->
        <section class="vwa-section vwa-section-tint">
          <div class="vwa-container">
            <div class="vwa-section-head">
              <div>
                <div class="vwa-eyebrow">24.5 Years of True Maturation</div>
                <h2 class="vwa-h2">The Seven-Level Progression</h2>
                <p class="vwa-lead" style="font-size:0.98rem;">From grounded Brown roots to luminous Pure White fellowship—select any level to open its dedicated curriculum page.</p>
              </div>
              <a class="vwa-section-link" href="{r}/levels/">Compare All 7 Levels →</a>
            </div>
            <div class="vwa-levels-strip">
              {''.join(level_tiles)}
            </div>
          </div>
        </section>

        <!-- Inside the Classroom (Dark Editorial Contrast Feature) -->
        <section class="vwa-section vwa-section-dark">
          <div class="vwa-container">
            <div class="vwa-class-grid">
              <div>
                <div class="vwa-video-frame">
                  <button type="button" class="vwa-video-poster" data-vwa-embed="{e(sample.get('drive_embed_url',''))}" aria-label="Watch Sample Animated Class">
                    <img src="{r}/assets/img/sample-classroom-v4-poster.jpg" alt="Teacher Lotus Animated Classroom Preview">
                    <span class="vwa-video-badge">Teacher Lotus • ஆசிரியை தாமரை</span>
                    <span class="vwa-play-pill">▶ Watch Sample Class (6:35)</span>
                  </button>
                </div>
                <div style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;font-size:0.84rem;color:#D8D1C7;">
                  <span>{e(sample.get("title_ta",""))}</span>
                  <a href="{e(sample.get('drive_view_url','#'))}" target="_blank" rel="noopener" style="color:#FDE68A;font-weight:600;text-decoration:none;">Open Full HD Video ↗</a>
                </div>
              </div>
              <div>
                <div class="vwa-eyebrow vwa-eyebrow-dark">Vedic Gurukulam Pedagogy • Śravaṇa · Manana · Nididhyāsana</div>
                <h2 class="vwa-h2" style="color:#FFFFFF;">How Students Learn</h2>
                <div class="vwa-mode-stack" style="margin-top:22px;">
                  <div class="vwa-mode-item">
                    <h3>1. Śravaṇa (கேட்டல்) — Pre-Recorded Animated Classes</h3>
                    <p>Calm, broadcast-quality lessons guided by Teacher Lotus (ஆசிரியை தாமரை) for foundational levels and Guru (குரு) for mastery.</p>
                  </div>
                  <div class="vwa-mode-item">
                    <h3>2. Manana (சிந்தித்தல்) — Weekly Live Interactive Q&amp;A</h3>
                    <p>Parent-visible live inquiry circles across Americas, UK/Europe, India/Gulf, and Asia-Pacific timezones so diaspora families reflect together.</p>
                  </div>
                  <div class="vwa-mode-item">
                    <h3>3. Nididhyāsana (வாழ்தல்) — 1-on-1 Mentoring &amp; Daily Ācāra</h3>
                    <p>Personal guidance and daily 3D Dharma practice (Duty, Discipline, Dignity) turning scripture into lived character.</p>
                  </div>
                </div>
                <div style="margin-top:26px;display:flex;gap:12px;flex-wrap:wrap;">
                  <a class="vwa-btn vwa-btn-light" href="{r}/classroom/">Explore Classroom &amp; Schedule</a>
                  <a class="vwa-btn vwa-btn-ghost-dark" href="{r}/books/bhakthiyiyal/">Read Matching Book</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Featured Books Preview -->
        <section class="vwa-section">
          <div class="vwa-container">
            <div class="vwa-section-head">
              <div>
                <div class="vwa-eyebrow">Open Digital &amp; Print Library</div>
                <h2 class="vwa-h2">Featured from the 31-Book Library</h2>
                <p class="vwa-lead" style="font-size:0.98rem;">Every book has its own syllabus page, chapter-by-chapter Web Reader, and Color + Clean B&amp;W Print PDF.</p>
              </div>
              <a class="vwa-section-link" href="{r}/books/">Browse All 31 Books →</a>
            </div>
            <div class="vwa-book-grid">
              {featured_cards}
            </div>
          </div>
        </section>

        <!-- Gentle Closing CTA -->
        <section class="vwa-section vwa-section-tint">
          <div class="vwa-container" style="text-align:center;max-width:740px;">
            <div class="vwa-eyebrow" style="justify-content:center;">Begin Without Barriers</div>
            <h2 class="vwa-h2">Design Your Family's Study Plan Today</h2>
            <p class="vwa-lead" style="margin:0 auto 28px;">
              Choose your child's starting level, pair the Mandatory Core with Electives that matter most to your family, and start reading immediately—completely free.
            </p>
            <div style="display:flex;justify-content:center;gap:14px;flex-wrap:wrap;">
              <a class="vwa-btn vwa-btn-primary" href="{r}/study-plan/">Customize Core + Electives</a>
              <a class="vwa-btn vwa-btn-outline" href="{r}/enroll/">Open Free Enrollment</a>
            </div>
          </div>
        </section>
        '''
        return render_shell(
            rel_path,
            "Vedic Wisdom Academy — by Guru Kula Desam | வேத ஞானக் கழகம்",
            "Vedic Wisdom Academy by Guru Kula Desam: 31 open Vedic-Tamil wisdom books across a 7-level, 24.5-year progression. 100% free to browse; voluntary Guru-Dakshina.",
            "home",
            body,
            academy,
        )

    write_page("index.html", build_home_html("index.html"))
    write_page("academy/index.html", build_home_html("academy/index.html"))
    generated.extend(["index.html", "academy/index.html"])

    # =====================================================================
    # 2. ALL 7 LEVELS OVERVIEW PAGE (/levels/)
    # =====================================================================
    def build_levels_index():
        rel_path = "levels/index.html"
        r = rel_root(rel_path)
        sections = []
        for cert in academy["certifications"]:
            rows = []
            for ln in cert["levels"]:
                l = levels_map[ln]
                pal = LEVEL_LIGHT_PALETTE[ln]
                dot_border = pal["dot_border"]
                core_names = ", ".join(
                    f'{book_map[str(k)]["title_ta"]} ({book_map[str(k)]["title_en"].split("—")[0].strip()})'
                    for k in l["mandatory_books"] if str(k) in book_map
                )
                rows.append(f'''<a class="vwa-level-row" href="{r}/levels/{l["slug"]}/" style="border-left:6px solid {pal["ribbon"] if ln != 7 else "#94A3B8"};">
                  <div class="vwa-level-badge-block">
                    <span style="display:inline-flex;align-items:center;gap:8px;font-size:0.78rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--ink-muted);">
                      <span class="vwa-dot" style="background:{pal["ribbon"]};border:1px solid {dot_border};width:12px;height:12px;"></span>
                      Level {ln} • {e(l["color_name"])}
                    </span>
                    <strong style="font-family:var(--font-serif);font-size:1.3rem;color:var(--ink);">{e(l["duration_en"])}</strong>
                    <span style="font-size:0.8rem;color:var(--crimson);font-weight:600;">{e(l.get("age_band",""))}</span>
                    <span style="font-size:0.78rem;color:var(--ink-muted);">{e(l.get("weekly_hours",""))}</span>
                  </div>
                  <div>
                    <h3 class="vwa-h3" style="margin-bottom:4px;">{e(l["rank_en"])} <span style="color:var(--crimson);font-family:var(--font-sans);font-size:0.9rem;font-weight:600;">— {e(l["rank_ta"].split("(")[0].strip())}</span></h3>
                    <p style="margin:0 0 10px;color:var(--ink-2);font-size:0.93rem;">{e(l["meaning_en"])}</p>
                    <div style="font-size:0.82rem;color:var(--ink-muted);line-height:1.55;">
                      <strong style="color:var(--ink);">Mandatory Core ({len(l["mandatory_books"])} Books):</strong> {e(core_names)} • <strong style="color:var(--ink);">Path:</strong> {e(l.get("kali_path",""))}
                    </div>
                  </div>
                  <div>
                    <span class="vwa-btn vwa-btn-outline vwa-btn-sm">Open Level {ln} →</span>
                  </div>
                </a>''')
            sections.append(f'''<div style="margin-bottom:52px;">
              <div style="margin-bottom:20px;">
                <div class="vwa-eyebrow" style="margin-bottom:6px;">{e(cert["duration_label"])}</div>
                <h2 class="vwa-h2" style="margin-bottom:4px;">{e(cert["name_en"])} <span style="font-size:0.65em;color:var(--crimson);font-family:var(--font-sans);">• {e(cert["name_ta"])}</span></h2>
                <p style="margin:0;color:var(--ink-2);max-width:68ch;">{e(cert["summary_en"])}</p>
              </div>
              <div class="vwa-level-row-list">{''.join(rows)}</div>
            </div>''')

        body = f'''
        <section class="vwa-section-sm" style="border-bottom:1px solid var(--border);">
          <div class="vwa-container">
            <nav class="vwa-breadcrumb"><a href="{r}/">Home</a> <span>/</span> <span>7-Level Progression</span></nav>
            <div class="vwa-eyebrow">24.5-Year Lifelong Maturation</div>
            <h1 class="vwa-h1">The Seven Levels of Vedic Wisdom</h1>
            <p class="vwa-lead">True character and scriptural depth are never rushed in a weekend. Each level carries its own color crest, duration, Mandatory Core texts, and parent-chosen Electives.</p>
          </div>
        </section>
        <section class="vwa-section">
          <div class="vwa-container">
            <div class="vwa-finder-box" id="vwaLevelFinder">
              <div id="placement-finder" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:14px;">
                <div>
                  <div class="vwa-eyebrow" style="margin-bottom:4px;">Quick Placement Finder</div>
                  <h2 class="vwa-h3" style="margin:0;">Which Level Fits Your Child or Family?</h2>
                </div>
                <div class="vwa-pills">
                  <button type="button" class="vwa-pill active" data-age-pick="5-8">Ages 5–8</button>
                  <button type="button" class="vwa-pill" data-age-pick="9-12">Ages 9–12</button>
                  <button type="button" class="vwa-pill" data-age-pick="13-17">Ages 13–17</button>
                  <button type="button" class="vwa-pill" data-age-pick="adult">Adults &amp; Parents</button>
                </div>
              </div>
              <div id="vwaFinderOut" class="vwa-finder-result" aria-live="polite"></div>
            </div>

            {''.join(sections)}

            <!-- 4 Kali Yuga Paths Mapping -->
            <div class="vwa-card" style="margin-top:24px;background:var(--bg-soft);">
              <div class="vwa-eyebrow">Sādhana-Krama • Four Practical Paths in Kali Yuga</div>
              <h2 class="vwa-h2" style="margin-bottom:10px;">How the 4 Paths Unfold Across Levels 1–7</h2>
              <p style="margin:0 0 22px;color:var(--ink-2);max-width:68ch;">Every level weaves together the four living paths suited to our age—moving naturally from daily household virtue toward deep inner stillness.</p>
              <div class="vwa-book-grid">
                <div class="vwa-card" style="padding:20px;">
                  <div class="vwa-eyebrow" style="margin-bottom:6px;">01 • Illara Dharma</div>
                  <h3 class="vwa-h3" style="font-size:1.1rem;">Household &amp; Civic Duty</h3>
                  <p style="margin:0;font-size:0.88rem;color:var(--ink-2);">Levels 1–4: Panbiyal, Kanmaviyal, Thanmaviyal, Vazhviyal &amp; Poruliyal—respect, ethical livelihood, and family harmony.</p>
                </div>
                <div class="vwa-card" style="padding:20px;">
                  <div class="vwa-eyebrow" style="margin-bottom:6px;">02 • Bhakti Path</div>
                  <h3 class="vwa-h3" style="font-size:1.1rem;">Devotion &amp; Surrender</h3>
                  <p style="margin:0;font-size:0.88rem;color:var(--ink-2);">Levels 3–6: Bhakthiyiyal (Guru Bhakti, Pathi Bhakti, Saranagathi), Stotras, Pathigams, and complete Itihasas.</p>
                </div>
                <div class="vwa-card" style="padding:20px;">
                  <div class="vwa-eyebrow" style="margin-bottom:6px;">03 • Yoga Path</div>
                  <h3 class="vwa-h3" style="font-size:1.1rem;">Iyamam &amp; Niyamam</h3>
                  <p style="margin:0;font-size:0.88rem;color:var(--ink-2);">Levels 4–5: Yogaviyal—daily disciplined duties (Iyamam), Nithya Karmas (Niyamam), and elevated return to the Source.</p>
                </div>
                <div class="vwa-card" style="padding:20px;">
                  <div class="vwa-eyebrow" style="margin-bottom:6px;">04 • Gnana Path</div>
                  <h3 class="vwa-h3" style="font-size:1.1rem;">Truth &amp; Vedanta Inquiry</h3>
                  <p style="margin:0;font-size:0.88rem;color:var(--ink-2);">Levels 5–7: Meiyiyal, Gnanaviyal (Principal Upanishads), Bhashyas, Veda-Mantras, and Pan-Indian Matham lineages.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        '''
        write_page(
            rel_path,
            render_shell(
                rel_path,
                "7-Level Progression (24.5 Years) | Vedic Wisdom Academy",
                "Explore all 7 levels of Vedic Wisdom Academy by Guru Kula Desam—from Level 1 Seeker (Brown, 6 Months) to Level 7 Fellow (Pure White, 8 Years).",
                "levels",
                body,
                academy,
            ),
        )
        generated.append(rel_path)

    build_levels_index()

    # =====================================================================
    # 3. 7 DEDICATED LEVEL PAGES (/levels/level-1-seeker/ ... level-7-fellow/)
    # =====================================================================
    for idx, l in enumerate(levels):
        ln = l["level"]
        slug = l["slug"]
        rel_path = f"levels/{slug}/index.html"
        r = rel_root(rel_path)
        pal = LEVEL_LIGHT_PALETTE[ln]
        mentor = "Teacher Lotus (ஆசிரியை தாமரை)" if ln <= 4 else "Guru (குரு)"
        rhythm = "2–3 calm lessons per week + Weekly Live Q&A circle" if ln <= 2 else ("3–4 guided study sessions per week + Weekly Live Q&A" if ln <= 4 else "Deep weekly textual seminars + Shastra discussion & mentorship")

        core_cards = "\n".join(
            render_book_card(book_map[str(k)], level_by_book, levels_map, r)
            for k in l["mandatory_books"] if str(k) in book_map
        )
        elec_cards = "\n".join(
            render_book_card(book_map[str(k)], level_by_book, levels_map, r)
            for k in l["elective_books"] if str(k) in book_map
        )

        prev_link = f'<a class="vwa-btn vwa-btn-outline" href="{r}/levels/{levels[idx-1]["slug"]}/">← Level {ln-1}: {e(levels[idx-1]["rank_en"].replace("Vedic Wisdom ", ""))}</a>' if idx > 0 else f'<a class="vwa-btn vwa-btn-outline" href="{r}/levels/">← All 7 Levels</a>'
        next_link = f'<a class="vwa-btn vwa-btn-primary" href="{r}/levels/{levels[idx+1]["slug"]}/">Level {ln+1}: {e(levels[idx+1]["rank_en"].replace("Vedic Wisdom ", ""))} →</a>' if idx < len(levels) - 1 else f'<a class="vwa-btn vwa-btn-primary" href="{r}/enroll/?level=7">Enroll in Level 7 Fellowship →</a>'

        body = f'''
        <section class="vwa-section-sm" style="background:{pal["tint"]};border-bottom:1px solid {pal["border"]};">
          <div class="vwa-container">
            <nav class="vwa-breadcrumb"><a href="{r}/">Home</a> <span>/</span> <a href="{r}/levels/">Levels</a> <span>/</span> <span>Level {ln}</span></nav>
            <div style="display:inline-flex;align-items:center;gap:10px;padding:6px 14px;border-radius:999px;background:#FFFFFF;border:1px solid {pal["border"]};margin-bottom:16px;font-size:0.8rem;font-weight:700;color:var(--ink);">
              <span class="vwa-dot" style="background:{pal["ribbon"]};border:1px solid {pal["dot_border"]};width:12px;height:12px;"></span>
              Level {ln} of 7 • {e(l["color_name"])} Crest ({e(l["color_ta"])}) • {e(l["duration_en"])}
            </div>
            <h1 class="vwa-h1">{e(l["rank_en"])}</h1>
            <p class="vwa-ta-sub">{e(l["rank_ta"])} • {e(l["cert_name"])}</p>
            <p class="vwa-lead">{e(l["meaning_en"])}</p>
            <div class="vwa-hero-cta">
              <a class="vwa-btn vwa-btn-primary" href="{r}/study-plan/?level={ln}">Customize Level {ln} Study Plan</a>
              <a class="vwa-btn vwa-btn-outline" href="{r}/enroll/?level={ln}">Enroll Free at Level {ln}</a>
            </div>
          </div>
        </section>

        <section class="vwa-section-sm" style="border-bottom:1px solid var(--border);background:var(--surface);">
          <div class="vwa-container">
            <div class="vwa-pillars">
              <div class="vwa-pillar">
                <div class="vwa-pillar-num">Duration &amp; Suggested Age</div>
                <h3>{e(l["duration_en"])} • {e(l.get("age_band",""))}</h3>
                <p>Part of the <strong>{e(l["cert_name"])}</strong> tier. Suggested weekly pace: <strong>{e(l.get("weekly_hours","2 hrs / week"))}</strong>.</p>
              </div>
              <div class="vwa-pillar">
                <div class="vwa-pillar-num">4-Path Focus (Sādhana-Krama)</div>
                <h3>{e(l.get("kali_path","Vedic Foundation"))}</h3>
                <p>Guided by <strong>{e(mentor)}</strong> through Śravaṇa (classes), Manana (Live Q&amp;A), and Nididhyāsana (lived habit).</p>
              </div>
              <div class="vwa-pillar">
                <div class="vwa-pillar-num">Suggested Rhythm</div>
                <h3>Unrushed Consistency</h3>
                <p>{e(rhythm)}. Zero exam stress—100% free open access.</p>
              </div>
            </div>
          </div>
        </section>

        <section class="vwa-section">
          <div class="vwa-container">
            <div class="vwa-section-head">
              <div>
                <div class="vwa-eyebrow">Required Foundation for Level {ln}</div>
                <h2 class="vwa-h2">Mandatory Core Books ({len(l["mandatory_books"])})</h2>
                <p class="vwa-lead" style="font-size:0.95rem;">Every student at Level {ln} studies these core books. Click any book to open its complete syllabus, Web Reader, and PDFs.</p>
              </div>
            </div>
            <div class="vwa-book-grid">
              {core_cards}
            </div>
          </div>
        </section>

        <section class="vwa-section vwa-section-tint">
          <div class="vwa-container">
            <div class="vwa-section-head">
              <div>
                <div class="vwa-eyebrow">Parent &amp; Student Choice</div>
                <h2 class="vwa-h2">Recommended Elective Books ({len(l["elective_books"])})</h2>
                <p class="vwa-lead" style="font-size:0.95rem;">Choose the electives that best fit your family's interests—or add any book from the full 31-book library in the Study Plan Builder.</p>
              </div>
              <a class="vwa-section-link" href="{r}/study-plan/?level={ln}">Pick Electives in Study Plan →</a>
            </div>
            <div class="vwa-book-grid">
              {elec_cards}
            </div>
            <div class="vwa-pager-bar">
              {prev_link}
              <a class="vwa-section-link" href="{r}/levels/">All 7 Levels</a>
              {next_link}
            </div>
          </div>
        </section>
        '''
        write_page(
            rel_path,
            render_shell(
                rel_path,
                f"Level {ln}: {l['rank_en']} ({l['color_name']} • {l['duration_en']}) | Vedic Wisdom Academy",
                f"{l['rank_en']} — {l['duration_en']} ({l['color_name']} Crest). {l['meaning_en']}",
                "levels",
                body,
                academy,
            ),
        )
        generated.append(rel_path)

    # =====================================================================
    # 4. 31-BOOK OPEN LIBRARY DIRECTORY (/books/)
    # =====================================================================
    def build_books_index():
        rel_path = "books/index.html"
        r = rel_root(rel_path)
        all_cards = "\n".join(render_book_card(b, level_by_book, levels_map, r) for b in books)
        body = f'''
        <section class="vwa-section-sm" style="border-bottom:1px solid var(--border);">
          <div class="vwa-container">
            <nav class="vwa-breadcrumb"><a href="{r}/">Home</a> <span>/</span> <span>Open Book Library</span></nav>
            <div class="vwa-eyebrow">100% Free Web &amp; Print PDF Library</div>
            <h1 class="vwa-h1">The 31-Book Open Library</h1>
            <p class="vwa-lead">Browse all 31 Vedic–Tamil books spanning 1,488+ lessons. Select any book to open its dedicated syllabus page, read online chapter by chapter, or open the full Color / Clean B&amp;W Print PDF.</p>
          </div>
        </section>
        <section class="vwa-section-sm">
          <div class="vwa-container">
            <div class="vwa-filter-bar">
              <div class="vwa-pills" role="group" aria-label="Filter by Certification Tier">
                <button type="button" class="vwa-pill active" data-book-filter="all">All 31 Books</button>
                <button type="button" class="vwa-pill" data-book-filter="foundation">Foundation (L1–2)</button>
                <button type="button" class="vwa-pill" data-book-filter="advanced">Advanced (L3–4)</button>
                <button type="button" class="vwa-pill" data-book-filter="mastery">Mastery (L5–7)</button>
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
                <select id="vwaCatalogLevel" class="vwa-filter-select" aria-label="Filter by Level 1 to 7">
                  <option value="all">All Levels (L1–L7)</option>
                  <option value="level-1">Level 1: Seeker (Brown)</option>
                  <option value="level-2">Level 2: Disciple (Blue)</option>
                  <option value="level-3">Level 3: Apprentice (Green)</option>
                  <option value="level-4">Level 4: Practitioner (Gold)</option>
                  <option value="level-5">Level 5: Master (Indigo)</option>
                  <option value="level-6">Level 6: Scholar (Violet)</option>
                  <option value="level-7">Level 7: Fellow (White)</option>
                </select>
                <input id="vwaCatalogSearch" class="vwa-search" type="search" placeholder="Search title, scripture, or topic...">
              </div>
            </div>
            <div id="vwaCatalogCount" style="font-size:0.84rem;color:var(--ink-muted);margin-bottom:20px;">Showing 31 of 31 books</div>
            <div id="vwaCatalogGrid" class="vwa-book-grid">
              {all_cards}
            </div>
            <div id="vwaCatalogEmpty" class="vwa-empty-state" style="display:none;margin-top:16px;">
              <h3 class="vwa-h3" style="margin-bottom:6px;">No matching books found</h3>
              <p style="margin:0 0 16px;">Try clearing your search term or switching back to All Levels.</p>
              <button type="button" id="vwaCatalogResetBtn" class="vwa-btn vwa-btn-primary vwa-btn-sm">Reset All Filters</button>
            </div>
          </div>
        </section>
        '''
        write_page(
            rel_path,
            render_shell(
                rel_path,
                "31-Book Open Library | Vedic Wisdom Academy by Guru Kula Desam",
                "Browse all 31 free Vedic-Tamil books (1,488+ lessons) with dedicated syllabus pages, Web Book Reader, and Color & Print B&W PDFs.",
                "books",
                body,
                academy,
            ),
        )
        generated.append(rel_path)

    build_books_index()

    # =====================================================================
    # 5. 31 DEDICATED BOOK PAGES (/books/<slug>/index.html)
    # =====================================================================
    for idx, b in enumerate(books):
        key = str(b["key"])
        slug = BOOK_SLUGS[key]
        rel_path = f"books/{slug}/index.html"
        r = rel_root(rel_path)
        lvl_num = level_by_book.get(key, 1)
        lvl = levels_map[lvl_num]
        pal = LEVEL_LIGHT_PALETTE[lvl_num]
        detail = book_details.get(key, {})
        chapters = detail.get("chapters", [])
        sources_line = detail.get("sources_line", "")

        syllabus_blocks = []
        for ci, ch in enumerate(chapters):
            ch_lessons = ch.get("lessons", [])
            les_items = []
            for li, les in enumerate(ch_lessons):
                code = les.get("code", f"{ci+1}.{li+1}")
                les_ta = les.get("title_ta", f"Lesson {li+1}")
                les_en = les.get("title_en", "")
                les_items.append(
                    f'<li><a class="vwa-lesson-link" href="{r}/reader/?book={e(key)}&ch={ci+1}&lesson={li+1}">'
                    f'<span style="display:flex;align-items:baseline;gap:10px;"><span class="vwa-lesson-code">{e(code)}</span><span><strong>{e(les_ta)}</strong>{(" · <span style=\"color:var(--ink-muted);font-size:0.84rem;\">" + e(les_en) + "</span>") if les_en else ""}</span></span>'
                    f'<span style="font-size:0.8rem;color:var(--crimson);font-weight:600;white-space:nowrap;">Read →</span></a></li>'
                )
            ch_intro = f'<p class="vwa-ch-intro">{e(ch.get("intro",""))}</p>' if ch.get("intro") else ""
            ch_en = f'<div style="font-size:0.83rem;color:var(--ink-muted);margin-top:2px;">{e(ch.get("title_en",""))}</div>' if ch.get("title_en") else ""
            ch_outcomes = ch.get("learning_outcomes") or []
            out_html = (
                '<div style="margin:8px 0 14px;padding:10px 14px;border-radius:8px;background:var(--bg-soft);font-size:0.84rem;color:var(--ink-2);">'
                '<strong style="color:var(--ink);display:block;margin-bottom:4px;">Chapter Outcomes:</strong>'
                + "<ul style='margin:0;padding-left:18px;'>"
                + "".join(f"<li>{e(o)}</li>" for o in ch_outcomes[:3])
                + "</ul></div>"
            ) if ch_outcomes else ""
            syllabus_blocks.append(f'''<details class="vwa-ch-acc" {"open" if ci == 0 else ""}>
              <summary>
                <div>
                  <span class="vwa-ch-num">Chapter {ci+1} • இயல் {ci+1} ({len(ch_lessons)} Lessons)</span>
                  <div class="vwa-ch-title">{e(ch.get("title_ta", f"Chapter {ci+1}"))}</div>
                  {ch_en}
                </div>
                <span style="font-size:0.82rem;color:var(--ink-muted);white-space:nowrap;">{len(ch_lessons)} lessons ▾</span>
              </summary>
              <div class="vwa-ch-body">
                {ch_intro}
                {out_html}
                <ul class="vwa-lesson-list">{''.join(les_items)}</ul>
                <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
                  <a class="vwa-btn vwa-btn-outline vwa-btn-sm" href="{r}/reader/?book={e(key)}&ch={ci+1}">Read Full Chapter {ci+1}</a>
                  <a class="vwa-btn vwa-btn-outline vwa-btn-sm" href="{r}/my-learning/?quiz={e(key)}&ch={ci+1}">Take Chapter {ci+1} Quiz</a>
                </div>
              </div>
            </details>''')

        prev_b = books[idx - 1] if idx > 0 else None
        next_b = books[idx + 1] if idx < len(books) - 1 else None
        prev_html = f'<a class="vwa-btn vwa-btn-outline" href="{r}/books/{BOOK_SLUGS[str(prev_b["key"])]}/">← {e(prev_b["title_ta"])}</a>' if prev_b else f'<a class="vwa-btn vwa-btn-outline" href="{r}/books/">← All 31 Books</a>'
        next_html = f'<a class="vwa-btn vwa-btn-primary" href="{r}/books/{BOOK_SLUGS[str(next_b["key"])]}/">{e(next_b["title_ta"])} →</a>' if next_b else f'<a class="vwa-btn vwa-btn-primary" href="{r}/levels/">Explore 7 Levels →</a>'

        bw_btn = f'<a class="vwa-btn vwa-btn-outline" href="{r}/pdf/?pdf={e(key)}&edition=bw">Clean B&amp;W Print PDF</a>' if b.get("pdf_bw") else ""
        color_btn = f'<a class="vwa-btn vwa-btn-outline" href="{r}/pdf/?pdf={e(key)}&edition=color">Open Full Color PDF</a>' if b.get("pdf_color") else ""
        prereq_note = (
            f'Recommended prior grounding: <a href="{r}/levels/{levels_map[lvl_num - 1]["slug"]}/" style="color:var(--crimson);font-weight:600;text-decoration:none;">Level {lvl_num - 1} ({e(levels_map[lvl_num - 1]["rank_en"])})</a> or parent/Guru guidance.'
            if lvl_num >= 4 else "Open entry—no prior Sanskrit or scriptural background required."
        )
        stage_focus = (detail.get("curriculum_profile") or {}).get("stage_focus") or lvl["meaning_en"]

        body = f'''
        <section class="vwa-section-sm">
          <div class="vwa-container">
            <nav class="vwa-breadcrumb">
              <a href="{r}/">Home</a> <span>/</span>
              <a href="{r}/books/">Books</a> <span>/</span>
              <span>{e(b["title_ta"])}</span>
            </nav>

            <div class="vwa-book-detail-grid">
              <!-- Sticky Left Cover & Action Card -->
              <aside class="vwa-book-sticky">
                <div class="vwa-book-hero-cover">
                  {render_cover_visual(b, r, large=True)}
                </div>
                <div class="vwa-action-card">
                  <a class="vwa-btn vwa-btn-primary" href="{r}/reader/?book={e(key)}&ch=1">Start Reading Chapter 1</a>
                  <button type="button" id="vwaBookPlanBtn" class="vwa-btn vwa-btn-outline" data-plan-book="{e(key)}" data-plan-level="{lvl_num}">+ Add to My Study Plan</button>
                  {color_btn}
                  {bw_btn}
                  <a class="vwa-btn vwa-btn-outline" href="{r}/my-learning/?quiz={e(key)}&ch=1">Take Chapter Quiz</a>
                  <div class="vwa-meta-list">
                    <div class="vwa-meta-row"><span>Access</span><strong style="color:var(--emerald);">100% Free Open Book</strong></div>
                    <div class="vwa-meta-row"><span>Suggested Age</span><strong>{e(lvl.get("age_band","Open"))}</strong></div>
                    <div class="vwa-meta-row"><span>Weekly Pace</span><strong>{e(lvl.get("weekly_hours","2 hrs / week"))}</strong></div>
                    <div class="vwa-meta-row"><span>Chapters</span><strong>{len(chapters) or b.get("chapters", 7)} Chapters</strong></div>
                    <div class="vwa-meta-row"><span>Lessons</span><strong>{b.get("lessons", 49)} Lessons</strong></div>
                    <div class="vwa-meta-row"><span>Primary Level</span><strong><a href="{r}/levels/{lvl["slug"]}/" style="color:var(--crimson);text-decoration:none;">Level {lvl_num} ({e(lvl["color_name"])})</a></strong></div>
                  </div>
                </div>
              </aside>

              <!-- Right Editorial Syllabus & Overview -->
              <div>
                <a class="vwa-crest-pill" href="{r}/levels/{lvl["slug"]}/" style="margin-bottom:16px;background:{pal["tint"]};border-color:{pal["border"]};">
                  <span class="vwa-dot" style="background:{pal["ribbon"]};border:1px solid {pal["dot_border"]};"></span>
                  Level {lvl_num}: {e(lvl["rank_en"])} • {e(lvl["color_name"])} ({e(lvl["duration_en"])})
                </a>
                <h1 class="vwa-h1" style="font-family:'Noto Serif Tamil',var(--font-serif);margin-bottom:8px;">{e(b["title_ta"])}</h1>
                <p style="font-family:var(--font-serif);font-size:1.32rem;color:var(--ink-2);margin:0 0 18px;line-height:1.4;">{e(b.get("title_en",""))}</p>

                <div class="vwa-card" style="padding:20px 22px;margin-bottom:20px;background:var(--surface-tint);">
                  <div class="vwa-eyebrow" style="margin-bottom:6px;">What Your Family Will Learn &amp; Readiness</div>
                  <p style="margin:0 0 10px;font-size:0.93rem;color:var(--ink-2);line-height:1.66;">{e(stage_focus)}</p>
                  <div style="font-size:0.84rem;color:var(--ink-muted);display:flex;flex-direction:column;gap:4px;">
                    <span><strong style="color:var(--ink);">Adhikāra / Readiness:</strong> {prereq_note}</span>
                    <span><strong style="color:var(--ink);">4-Path Pillar:</strong> {e(lvl.get("kali_path",""))} • <strong style="color:var(--ink);">Language:</strong> Tamil text live today with English titles &amp; summaries (EN/TE/HI editions next).</span>
                  </div>
                </div>

                {f'<p style="font-size:0.89rem;color:var(--ink-muted);margin:0 0 24px;padding:13px 17px;background:var(--bg-soft);border-radius:10px;border-left:3px solid var(--gold);"><strong style="color:var(--ink);">Traditional Sources:</strong> {e(sources_line)}</p>' if sources_line else ''}

                <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:12px;margin-top:26px;">
                  <div>
                    <div class="vwa-eyebrow" style="margin-bottom:4px;">Complete Book Syllabus</div>
                    <h2 class="vwa-h2" style="margin:0;">Table of Contents ({len(chapters)} Chapters)</h2>
                  </div>
                  <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                    <button type="button" id="vwaToggleSyllabusBtn" class="vwa-btn vwa-btn-outline vwa-btn-sm">Expand All Chapters</button>
                    <a class="vwa-section-link" href="{r}/study-plan/?level={lvl_num}&addBook={e(key)}">Open in Study Plan →</a>
                  </div>
                </div>

                <div class="vwa-syllabus">
                  {''.join(syllabus_blocks) if syllabus_blocks else '<div class="vwa-card">Open the Web Book Reader above to browse all chapters of this book.</div>'}
                </div>

                <div class="vwa-pager-bar">
                  {prev_html}
                  <a class="vwa-section-link" href="{r}/levels/{lvl["slug"]}/">Back to Level {lvl_num}</a>
                  {next_html}
                </div>
              </div>
            </div>
          </div>
        </section>
        '''
        write_page(
            rel_path,
            render_shell(
                rel_path,
                f"{b['title_ta']} ({b.get('title_en','').split('—')[0].strip()}) | Vedic Wisdom Academy",
                f"Read {b['title_ta']} — {b.get('title_en','')} free online with full chapter-by-chapter syllabus, Web Reader, and Color/B&W PDFs.",
                "books",
                body,
                academy,
            ),
        )
        generated.append(rel_path)

    # =====================================================================
    # 6. DEDICATED COMMON EDITORIAL PAGES
    #    /study-plan/, /classroom/, /enroll/, /about/
    # =====================================================================
    # 6A. /study-plan/
    sp_path = "study-plan/index.html"
    sp_r = rel_root(sp_path)
    write_page(
        sp_path,
        render_shell(
            sp_path,
            "Custom Study Plan Builder (Core + Electives) | Vedic Wisdom Academy",
            "Build a custom family study plan combining Mandatory Core Vedic books with Parent-Chosen Electives across Levels 1–7.",
            "study-plan",
            f'''
            <section class="vwa-section-sm" style="border-bottom:1px solid var(--border);">
              <div class="vwa-container">
                <nav class="vwa-breadcrumb"><a href="{sp_r}/">Home</a> <span>/</span> <span>Custom Study Plan</span></nav>
                <div class="vwa-eyebrow">Parent &amp; Student Co-Designed Path</div>
                <h1 class="vwa-h1">Build Your Custom Study Plan</h1>
                <p class="vwa-lead">Every level includes Mandatory Core books automatically. Parents and learners can then choose any additional Electives from our 31-book library based on interest and family priorities.</p>
              </div>
            </section>
            <section class="vwa-section-sm">
              <div class="vwa-container">
                <div id="vwaStudyPlanApp"><div class="vwa-card">Loading study plan builder…</div></div>
              </div>
            </section>
            ''',
            academy,
        ),
    )
    generated.append(sp_path)

    # 6B. /classroom/
    cl_path = "classroom/index.html"
    cl_r = rel_root(cl_path)
    write_page(
        cl_path,
        render_shell(
            cl_path,
            "Animated Classes, Weekly Live Q&A & 1-on-1 Mentoring | Vedic Wisdom Academy",
            "Watch our approved v4 animated classroom led by Teacher Lotus (ஆசிரியை தாமரை) and Guru (குரு), plus Weekly Live Q&A circles across global timezones.",
            "classroom",
            f'''
            <section class="vwa-section-sm" style="border-bottom:1px solid var(--border);">
              <div class="vwa-container">
                <nav class="vwa-breadcrumb"><a href="{cl_r}/">Home</a> <span>/</span> <span>Classes &amp; Mentoring</span></nav>
                <div class="vwa-invocation"><strong>ஓம் சஹ நாவவது</strong> <span>• Śravaṇa (Listening) → Manana (Inquiry) → Nididhyāsana (Lived Dharma)</span></div>
                <div class="vwa-eyebrow">Distraction-Free Learning Studio</div>
                <h1 class="vwa-h1">Pre-Recorded Classes, Live Q&amp;A &amp; 1-on-1 Guidance</h1>
                <p class="vwa-lead">Crafted specifically for focused attention—never loud, never cluttered like social video. Watch at your family's pace, join Weekly Live Q&amp;A circles, or book on-demand 1-on-1 mentoring.</p>
              </div>
            </section>

            <section class="vwa-section-sm" style="background:var(--surface);border-bottom:1px solid var(--border);">
              <div class="vwa-container">
                <div class="vwa-pillars">
                  <div class="vwa-pillar">
                    <div class="vwa-pillar-num">Step 1 • Śravaṇa (கேட்டல்)</div>
                    <h3>Calm Animated Lessons</h3>
                    <p>Watch 1–2 short 10-minute animated lessons per week at home with zero ads and zero distractions.</p>
                  </div>
                  <div class="vwa-pillar">
                    <div class="vwa-pillar-num">Step 2 • Manana (சிந்தித்தல்)</div>
                    <h3>Weekly Live Q&amp;A Circles</h3>
                    <p>Bring your child's questions to our parent-visible weekend Live Q&amp;A circle in your timezone.</p>
                  </div>
                  <div class="vwa-pillar">
                    <div class="vwa-pillar-num">Step 3 • Nididhyāsana (வாழ்தல்)</div>
                    <h3>1-on-1 Guidance &amp; Daily Ācāra</h3>
                    <p>Practice the lesson's 3D Duty–Discipline–Dignity habit at home and request 1-on-1 mentor check-ins anytime.</p>
                  </div>
                </div>
              </div>
            </section>

            <section class="vwa-section vwa-section-dark">
              <div class="vwa-container">
                <div class="vwa-class-grid">
                  <div>
                    <div class="vwa-video-frame">
                      <button type="button" class="vwa-video-poster" data-vwa-embed="{e(sample.get('drive_embed_url',''))}">
                        <img src="{cl_r}/assets/img/sample-classroom-v4-poster.jpg" alt="Teacher Lotus Animated Class Sample">
                        <span class="vwa-video-badge">Teacher Lotus • ஆசிரியை தாமரை</span>
                        <span class="vwa-play-pill">▶ Watch Sample Class (6:35 • 1080p)</span>
                      </button>
                    </div>
                  </div>
                  <div>
                    <div class="vwa-eyebrow vwa-eyebrow-dark">Featured Sample Lesson • Level 3 (Bhakthiyiyal)</div>
                    <h2 class="vwa-h2" style="color:#FFF;">Bhakthiyiyal 2.1 — Glory of the Guru</h2>
                    <p style="color:#D8D1C7;line-height:1.7;margin:0 0 22px;">
                      Led by <strong style="color:#FDE68A;">Teacher Lotus (ஆசிரியை தாமரை)</strong> for Levels 1–4, and by <strong style="color:#FDE68A;">Guru (குரு)</strong> for Levels 5–7. Text-left, visual-right clarity designed for focused child &amp; family viewing.
                    </p>
                    <div style="display:flex;gap:12px;flex-wrap:wrap;">
                      <a class="vwa-btn vwa-btn-light" href="{cl_r}/books/bhakthiyiyal/">Open Matching Book</a>
                      <a class="vwa-btn vwa-btn-ghost-dark" href="{cl_r}/study-plan/">Open My Study Plan</a>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section class="vwa-section">
              <div class="vwa-container">
                <div class="vwa-section-head">
                  <div>
                    <div class="vwa-eyebrow">Parent-Visible, Moderated Circles</div>
                    <h2 class="vwa-h2">Weekly Live Q&amp;A Schedule by Region</h2>
                  </div>
                  <a class="vwa-section-link" href="{cl_r}/enroll/">Join Free Live Q&amp;A Circle →</a>
                </div>
                <div class="vwa-book-grid">
                  <div class="vwa-card" style="padding:24px;">
                    <div class="vwa-eyebrow" style="margin-bottom:6px;">Americas</div>
                    <h3 class="vwa-h3">USA &amp; Canada</h3>
                    <div style="font-weight:700;color:var(--crimson);font-size:0.88rem;margin-bottom:8px;">Saturdays • 9:30 AM EST / 6:30 AM PST</div>
                    <p style="margin:0;font-size:0.88rem;color:var(--ink-2);">Calm weekend morning inquiry circle (45 mins) with bilingual Tamil–English Q&amp;A.</p>
                  </div>
                  <div class="vwa-card" style="padding:24px;">
                    <div class="vwa-eyebrow" style="margin-bottom:6px;">Europe</div>
                    <h3 class="vwa-h3">UK &amp; Europe</h3>
                    <div style="font-weight:700;color:var(--crimson);font-size:0.88rem;margin-bottom:8px;">Sundays • 10:00 AM GMT / 11:00 AM CET</div>
                    <p style="margin:0;font-size:0.88rem;color:var(--ink-2);">Family-friendly Sunday circle bridging weekday school schedules and Dharmic reflection.</p>
                  </div>
                  <div class="vwa-card" style="padding:24px;">
                    <div class="vwa-eyebrow" style="margin-bottom:6px;">Bharat &amp; Gulf</div>
                    <h3 class="vwa-h3">India, Sri Lanka &amp; Gulf</h3>
                    <div style="font-weight:700;color:var(--crimson);font-size:0.88rem;margin-bottom:8px;">Saturdays • 6:30 PM IST / 5:00 PM GST</div>
                    <p style="margin:0;font-size:0.88rem;color:var(--ink-2);">Evening sandhya reflection circle with Teacher Lotus &amp; Guru.</p>
                  </div>
                  <div class="vwa-card" style="padding:24px;">
                    <div class="vwa-eyebrow" style="margin-bottom:6px;">Asia-Pacific</div>
                    <h3 class="vwa-h3">Singapore, Malaysia &amp; ANZ</h3>
                    <div style="font-weight:700;color:var(--crimson);font-size:0.88rem;margin-bottom:8px;">Sundays • 10:00 AM SGT / 1:00 PM AEST</div>
                    <p style="margin:0;font-size:0.88rem;color:var(--ink-2);">Interactive weekend circle welcoming young seekers and parents across APAC.</p>
                  </div>
                </div>
              </div>
            </section>

            <!-- 1-on-1 Mentoring Request + Closing Shanti Mantra -->
            <section class="vwa-section vwa-section-tint">
              <div class="vwa-container">
                <div class="vwa-two-col">
                  <div class="vwa-card">
                    <div class="vwa-eyebrow" style="margin-bottom:6px;">On-Demand Personal Support • Free &amp; Voluntary Guru-Dakshina</div>
                    <h2 class="vwa-h3" style="font-size:1.4rem;margin-bottom:14px;">Request a 1-on-1 Mentor Guidance Session</h2>
                    <form id="vwaMentorReqForm">
                      <div class="vwa-field">
                        <label for="vwaMName">Student or Parent Name</label>
                        <input id="vwaMName" type="text" required placeholder="e.g., Meera / Aarav (Age 9)">
                      </div>
                      <div class="vwa-field">
                        <label for="vwaMGuide">Preferred Guide</label>
                        <select id="vwaMGuide">
                          <option value="Teacher Lotus (Levels 1–4)">Teacher Lotus — ஆசிரியை தாமரை (Levels 1–4)</option>
                          <option value="Guru (Levels 5–7 & Parents)">Guru — குரு (Levels 5–7 &amp; Senior Inquiry)</option>
                        </select>
                      </div>
                      <div class="vwa-field">
                        <label for="vwaMTz">Your Timezone</label>
                        <select id="vwaMTz">
                          <option value="Americas">Americas (EST / CST / PST)</option>
                          <option value="Europe-UK">UK &amp; Europe (GMT / CET)</option>
                          <option value="India-Gulf">India, Sri Lanka &amp; Gulf (IST / GST)</option>
                          <option value="Asia-Pacific">Singapore, Malaysia &amp; ANZ</option>
                        </select>
                      </div>
                      <div class="vwa-field">
                        <label for="vwaMTopic">What would you like to discuss?</label>
                        <textarea id="vwaMTopic" rows="3" placeholder="e.g., Daily focus habits, choosing electives for my 9-year-old, or a chapter question..."></textarea>
                      </div>
                      <button type="submit" class="vwa-btn vwa-btn-primary" style="width:100%;">Prepare 1-on-1 Guidance Request</button>
                    </form>
                    <div id="vwaMentorResult" aria-live="polite"></div>
                  </div>
                  <div class="vwa-card" style="background:#FFFDF8;border-color:#F2DFB6;">
                    <div class="vwa-eyebrow" style="margin-bottom:8px;">Closing Śānti Mantra • சாந்தி மந்திரம்</div>
                    <h3 class="vwa-h3">Every Class Closes in Stillness</h3>
                    <p style="font-family:'Noto Serif Tamil',var(--font-serif);font-size:1.1rem;color:var(--crimson);line-height:1.7;margin:14px 0;">
                      ஓம் பூர்ணமத: பூர்ணமிதம் பூர்ணாத் பூர்ணமுதச்யதே |<br>
                      ஓம் சாந்தி: சாந்தி: சாந்தி: ||
                    </p>
                    <p style="color:var(--ink-2);font-size:0.92rem;line-height:1.7;margin:0 0 18px;">
                      <em>"That Supreme is Whole; this creation is Whole. From Wholeness arises Wholeness. May peace abide in body, mind, and world."</em>
                    </p>
                    <p style="color:var(--ink-muted);font-size:0.86rem;margin:0;">
                      Before closing the screen, families take 15 quiet seconds to note one small virtue from today's lesson to practice before sunset.
                    </p>
                  </div>
                </div>
              </div>
            </section>
            ''',
            academy,
        ),
    )
    generated.append(cl_path)

    # 6C. /enroll/
    en_path = "enroll/index.html"
    en_r = rel_root(en_path)
    lvl_opts = "\n".join(
        f'<option value="{l["level"]}">Level {l["level"]}: {e(l["rank_en"])} ({e(l["color_name"])} • {e(l["duration_en"])})</option>'
        for l in levels
    )
    write_page(
        en_path,
        render_shell(
            en_path,
            "Open Free Enrollment & Voluntary Guru-Dakshina | Vedic Wisdom Academy",
            "Enroll 100% free in Vedic Wisdom Academy by Guru Kula Desam. Zero paywalls, zero credit cards—supported strictly by optional voluntary Guru-Dakshina.",
            "enroll",
            f'''
            <section class="vwa-section-sm" style="border-bottom:1px solid var(--border);">
              <div class="vwa-container">
                <nav class="vwa-breadcrumb"><a href="{en_r}/">Home</a> <span>/</span> <span>Open Free Enrollment</span></nav>
                <div class="vwa-eyebrow">Zero Paywalls • Open to Every Sincere Seeker</div>
                <h1 class="vwa-h1">Open Enrollment &amp; Voluntary Guru-Dakshina</h1>
                <p class="vwa-lead">Browse all 31 books and watch classes freely right away. Register below to personalize your child's level and receive Weekly Live Q&amp;A circle invites—no payment required.</p>
              </div>
            </section>

            <section class="vwa-section-sm">
              <div class="vwa-container">
                <div class="vwa-two-col">
                  <div class="vwa-card">
                    <div class="vwa-eyebrow" style="margin-bottom:6px;">100% Free • No Credit Card • Add Multiple Siblings</div>
                    <h2 class="vwa-h3" style="font-size:1.45rem;margin-bottom:10px;">Student / Family Enrollment</h2>
                    <p style="margin:0 0 18px;font-size:0.87rem;color:var(--ink-muted);">Creates an instant local learner profile on this device (add each child separately) and gives you a 1-click Live Q&amp;A circle email request.</p>
                    <form id="vwaFreeEnrollForm">
                      <div class="vwa-field">
                        <label for="vwaEnrName">Student Name (மாணவர் பெயர்)</label>
                        <input id="vwaEnrName" type="text" required placeholder="e.g., Ananya Krishnan / ஆரவ்">
                      </div>
                      <div class="vwa-field">
                        <label for="vwaEnrEmail">Parent / Learner Email (optional, included in Q&amp;A invite request)</label>
                        <input id="vwaEnrEmail" type="email" placeholder="family@example.com">
                      </div>
                      <div class="vwa-field">
                        <label for="vwaEnrLevel">Starting Level (7-Level Progression)</label>
                        <select id="vwaEnrLevel">{lvl_opts}</select>
                      </div>
                      <div class="vwa-field">
                        <label for="vwaEnrLang">Preferred Language Track</label>
                        <select id="vwaEnrLang">
                          <option value="Tamil">Tamil (தமிழ் — All 31 Books Live Today)</option>
                          <option value="English">English (Bilingual Titles Live / Full Lectures Next)</option>
                          <option value="Telugu">Telugu (4-Language Roadmap)</option>
                          <option value="Hindi">Hindi (4-Language Roadmap)</option>
                        </select>
                      </div>
                      <div class="vwa-field">
                        <label for="vwaEnrTz">Weekly Live Q&amp;A Timezone</label>
                        <select id="vwaEnrTz">
                          <option value="Americas">Americas (USA / Canada — Sat/Sun Morning EST/PST)</option>
                          <option value="Europe-UK">UK &amp; Europe (Sat/Sun GMT/CET)</option>
                          <option value="India-Gulf">India, Sri Lanka &amp; Gulf (Evening IST/GST)</option>
                          <option value="Asia-Pacific">Singapore, Malaysia, Australia &amp; NZ (Weekend SGT/AEST)</option>
                        </select>
                      </div>
                      <button type="submit" class="vwa-btn vwa-btn-primary" style="width:100%;">Complete Free Enrollment</button>
                    </form>
                    <div id="vwaEnrollResult" aria-live="polite"></div>
                  </div>

                  <div style="display:flex;flex-direction:column;gap:22px;">
                    <div class="vwa-card" id="guru-dakshina" style="background:#FFFDF8;border-color:#F2DFB6;">
                      <div class="vwa-eyebrow" style="margin-bottom:6px;">Gurukulam Dharma • 100% Optional</div>
                      <h2 class="vwa-h3" style="font-size:1.45rem;">Voluntary Guru-Dakshina (குருதட்சணை)</h2>
                      <p style="color:var(--ink-2);line-height:1.7;margin:10px 0;">{e(academy["guru_dakshina_policy_en"])}</p>
                      <p style="color:var(--crimson);font-size:0.9rem;line-height:1.65;margin:10px 0 16px;">{e(academy["guru_dakshina_policy_ta"])}</p>
                      <ul style="margin:0;padding-left:18px;color:var(--ink-2);font-size:0.9rem;line-height:1.7;">
                        <li>Keeps all 31+ Web &amp; PDF books free worldwide across Tamil, English, Telugu &amp; Hindi</li>
                        <li>Supports animated classroom production &amp; Weekly Live Q&amp;A circles</li>
                        <li>Prints physical study editions for rural Indian students &amp; temple pathashalas</li>
                        <li><strong>Zero obligation:</strong> Offer freely only when your family feels genuine value</li>
                      </ul>
                    </div>

                    <div class="vwa-card">
                      <div class="vwa-eyebrow" style="margin-bottom:6px;">🇮🇳 Cultural &amp; Scholarly Sovereignty</div>
                      <h3 class="vwa-h3">Indian Dharmic Authority Only</h3>
                      <p style="color:var(--ink-2);font-size:0.92rem;line-height:1.68;margin:8px 0;">{e(academy["authority_statement_en"])}</p>
                      <p style="color:var(--ink-muted);font-size:0.86rem;line-height:1.6;margin:0;">{e(academy["authority_statement_ta"])}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            ''',
            academy,
        ),
    )
    generated.append(en_path)

    # 6D. /about/
    ab_path = "about/index.html"
    ab_r = rel_root(ab_path)
    write_page(
        ab_path,
        render_shell(
            ab_path,
            "Mission, Philosophy & Indian Dharmic Authority | Vedic Wisdom Academy",
            "Why Vedic Wisdom Academy by Guru Kula Desam exists: reinforcing good habits, respect, discipline, and timeless Vedic clarity under Indian Dharmic authority.",
            "about",
            f'''
            <section class="vwa-section-sm" style="border-bottom:1px solid var(--border);">
              <div class="vwa-container" style="max-width:860px;">
                <nav class="vwa-breadcrumb"><a href="{ab_r}/">Home</a> <span>/</span> <span>About the Academy</span></nav>
                <div class="vwa-invocation"><strong>ஓம் சஹ நாவவது</strong> <span>• Om Saha Nāvavatu — Taittirīya Upaniṣad Śānti Mantra</span></div>
                <div class="vwa-eyebrow">Our Purpose &amp; Lineage</div>
                <h1 class="vwa-h1">Helping every soul stay true to what they came here to do.</h1>
                <p class="vwa-lead">We do not try to replace conventional schooling. Modern schools teach exams; we address the deeper human gap—ethics, reverence, emotional steadiness, self-discipline, and freedom from constant distraction.</p>
              </div>
            </section>

            <section class="vwa-section">
              <div class="vwa-container" style="max-width:860px;display:flex;flex-direction:column;gap:36px;">
                <div>
                  <h2 class="vwa-h2">1. Meet Your Guides</h2>
                  <div class="vwa-two-col" style="margin-top:16px;">
                    <div class="vwa-card" style="padding:24px;">
                      <div class="vwa-eyebrow" style="margin-bottom:6px;">Levels 1–4 • Foundation &amp; Advanced</div>
                      <h3 class="vwa-h3">Teacher Lotus (ஆசிரியை தாமரை)</h3>
                      <p style="margin:0;color:var(--ink-2);font-size:0.92rem;line-height:1.68;">Guides children and families through virtues, Purana stories, Karma clarity, Sanatana Dharma, and Bhakti with warmth, patience, and calm clarity—helping young learners build daily habits without pressure.</p>
                    </div>
                    <div class="vwa-card" style="padding:24px;">
                      <div class="vwa-eyebrow" style="margin-bottom:6px;">Levels 5–7 • Mastery &amp; Fellowship</div>
                      <h3 class="vwa-h3">Guru (குரு — Guru Kula Desam)</h3>
                      <p style="margin:0;color:var(--ink-2);font-size:0.92rem;line-height:1.68;">Leads senior students and adult seekers through Principal Upanishads, Patanjali Iyamam–Niyamam Yoga, complete Itihasas, Six Darshanas, comparative Bhashyas, and Pan-Indian Matham traditions.</p>
                    </div>
                  </div>
                </div>

                <div style="border-top:1px solid var(--border);padding-top:30px;">
                  <h2 class="vwa-h2">2. Sovereign Indian Dharmic Authority</h2>
                  <p style="color:var(--ink-2);line-height:1.78;">{e(academy["authority_statement_en"])} Our curriculum honors living Indian *Maṭham* and Tamil *Ādhīnam* lineages (Sringeri, Kanchi, Ahobila, Thiruvavaduthurai, Dharmapuram), traditional Veda Pathashalas, and Indian statutory traditional scholarly bodies (such as Maharshi Sandipani Rashtriya Vedavidya Pratishthan and Indian Sanskrit/Tamil universities).</p>
                  <p style="color:var(--crimson);font-size:0.94rem;line-height:1.7;">{e(academy["authority_statement_ta"])}</p>
                </div>

                <div style="border-top:1px solid var(--border);padding-top:30px;">
                  <h2 class="vwa-h2">3. Family &amp; Child Safety Standard</h2>
                  <p style="color:var(--ink-2);line-height:1.78;">Zero advertisements, zero algorithmic feeds, zero private student-to-student DMs, and zero personal data selling. All Weekly Live Q&amp;A circles are moderated and parent-visible—designed so diaspora and Indian families can learn side by side in complete peace of mind.</p>
                </div>

                <div style="border-top:1px solid var(--border);padding-top:30px;">
                  <h2 class="vwa-h2">4. Frequently Asked Questions for Parents</h2>
                  <div class="vwa-syllabus" style="margin-top:14px;">
                    <details class="vwa-ch-acc" open>
                      <summary><div class="vwa-ch-title">My child does not read Tamil fluently yet—can they still join?</div><span>▾</span></summary>
                      <div class="vwa-ch-body"><p class="vwa-ch-intro">Yes. Today, every book carries English titles, English summaries, and bilingual parent notes, while Weekly Live Q&amp;A circles welcome questions in English and Tamil. Full standalone English, Telugu, and Hindi editions of every book and animated class will roll out right after Tamil core finalization.</p></div>
                    </details>
                    <details class="vwa-ch-acc">
                      <summary><div class="vwa-ch-title">How much weekly time does this require alongside regular school?</div><span>▾</span></summary>
                      <div class="vwa-ch-body"><p class="vwa-ch-intro">Just 1.5 to 2.5 hours per week for Foundation &amp; Advanced levels—two short 20-minute stories or lessons plus an optional weekend Live Q&amp;A circle. There is zero exam pressure or rigid deadline.</p></div>
                    </details>
                    <details class="vwa-ch-acc">
                      <summary><div class="vwa-ch-title">Where should a 10-year-old or 14-year-old start?</div><span>▾</span></summary>
                      <div class="vwa-ch-body"><p class="vwa-ch-intro">Use our <a href="{ab_r}/levels/#placement-finder" style="color:var(--crimson);font-weight:600;">Quick Placement Finder</a>: ages 5–8 start gently at Level 1 (Brown); ages 9–12 can start at Level 1 or Level 2 (Blue); teens ages 13–17 can enter directly at Level 3 (Green) or Level 4 (Gold) while picking any electives they love.</p></div>
                    </details>
                    <details class="vwa-ch-acc">
                      <summary><div class="vwa-ch-title">Is there ever a hidden fee or forced subscription?</div><span>▾</span></summary>
                      <div class="vwa-ch-body"><p class="vwa-ch-intro">Never. All 31 Web &amp; PDF books, animated classes, and quizzes are 100% open to browse and study. Following traditional Gurukulam dharma, Guru-Dakshina is strictly voluntary and offered only out of gratitude.</p></div>
                    </details>
                  </div>
                </div>

                <div style="display:flex;gap:14px;flex-wrap:wrap;padding-top:10px;">
                  <a class="vwa-btn vwa-btn-primary" href="{ab_r}/levels/">Explore the 7 Levels</a>
                  <a class="vwa-btn vwa-btn-outline" href="{ab_r}/books/">Browse 31 Open Books</a>
                </div>
              </div>
            </section>
            ''',
            academy,
        ),
    )
    generated.append(ab_path)

    # =====================================================================
    # 7. DEDICATED DISTRACTION-FREE WORKSPACE PAGES:
    #    /reader/, /pdf/, /my-learning/ (Clean Light Editorial + univ-portal.js)
    # =====================================================================
    def build_workspace_page(rel_path: str, page_title: str, active_nav: str, default_pane: str, heading: str, sub: str):
        r = rel_root(rel_path)
        body = f'''
        <section class="vwa-section-sm vwa-workspace-head" style="padding:26px 0 18px;border-bottom:1px solid var(--border);">
          <div class="vwa-container" style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;">
            <div>
              <nav class="vwa-breadcrumb" style="margin-bottom:8px;"><a href="{r}/">Home</a> <span>/</span> <span>{e(heading)}</span></nav>
              <h1 class="vwa-h2" style="margin:0;">{e(heading)}</h1>
              <p style="margin:4px 0 0;color:var(--ink-2);font-size:0.92rem;">{e(sub)}</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
              {('<div class="vwa-reader-controls" role="group" aria-label="Reading Ergonomics"><button type="button" id="vwaFontDec" class="vwa-btn vwa-btn-outline vwa-btn-sm" title="Smaller text">A−</button><button type="button" id="vwaFontReset" class="vwa-btn vwa-btn-outline vwa-btn-sm" title="Default text">A</button><button type="button" id="vwaFontInc" class="vwa-btn vwa-btn-outline vwa-btn-sm" title="Larger text">A+</button><button type="button" id="vwaZenToggle" class="vwa-btn vwa-btn-outline vwa-btn-sm">🧘 Focus Mode</button></div>') if default_pane == 'paneReader' else ''}
              <a class="vwa-btn vwa-btn-outline vwa-btn-sm" href="{r}/books/">← All 31 Books</a>
              <a class="vwa-btn vwa-btn-outline vwa-btn-sm" href="{r}/study-plan/">Study Plan</a>
            </div>
          </div>
        </section>

        <div class="gkd-u-wrap">
          <div id="activeStudentStrip" class="gkd-student-strip no-print" style="margin-bottom:18px;"></div>

          <div class="gkd-u-tabs no-print" role="tablist" style="{'margin-bottom:18px;' if default_pane == 'paneProgress' else 'display:none;'}">
            <button class="gkd-u-tab {'active' if default_pane == 'paneProgress' else ''}" data-tab="paneProgress">Student Progress &amp; Roster</button>
            <button class="gkd-u-tab {'active' if default_pane == 'paneAssess' else ''}" data-tab="paneAssess">Interactive Chapter Quizzes</button>
            <button class="gkd-u-tab {'active' if default_pane == 'paneReader' else ''}" data-tab="paneReader">Web Book Reader</button>
            <button class="gkd-u-tab {'active' if default_pane == 'panePdfViewer' else ''}" data-tab="panePdfViewer">Full-Book PDF Viewer</button>
            <button class="gkd-u-tab" data-tab="paneShelf" style="display:none;">Shelf</button>
          </div>

          <section class="gkd-u-pane" id="paneShelf" style="display:none;">
            <div id="booksShelfGrid"></div>
            <div id="booksShelfPager"></div>
          </section>

          <section class="gkd-u-pane {'active' if default_pane == 'paneReader' else ''}" id="paneReader">
            <div class="gkd-reader-bar" style="margin-bottom:16px;">
              <select id="selBook" class="gkd-select" aria-label="Select Book"></select>
              <select id="selChapter" class="gkd-select" aria-label="Select Chapter"></select>
              <select id="selLesson" class="gkd-select" aria-label="Select Lesson"></select>
            </div>
            <div id="readerContent"><div class="gkd-card-block">Loading Web Book Reader…</div></div>
          </section>

          <section class="gkd-u-pane {'active' if default_pane == 'panePdfViewer' else ''}" id="panePdfViewer">
            <div id="pdfViewerBody"><div class="gkd-card-block">Loading Full-Book PDF Study Room…</div></div>
          </section>

          <section class="gkd-u-pane {'active' if default_pane == 'paneAssess' else ''}" id="paneAssess">
            <div class="gkd-reader-bar" style="margin-bottom:16px;">
              <select id="quizBookSelect" class="gkd-select" aria-label="Select Book for Quiz"></select>
              <select id="quizChapterSelect" class="gkd-select" aria-label="Select Chapter for Quiz"></select>
              <button class="gkd-btn gkd-btn-indigo" id="btnRebuildQuiz">🔄 New Quiz Paper</button>
            </div>
            <div id="assessContent"><div class="gkd-card-block">Select a book and chapter above to start your interactive quiz.</div></div>
          </section>

          <section class="gkd-u-pane {'active' if default_pane == 'paneProgress' else ''}" id="paneProgress">
            <div id="progressPaneBody"><div class="gkd-card-block">Loading your student progress…</div></div>
          </section>
        </div>
        '''
        extra_head = f'<link rel="stylesheet" href="{r}/assets/css/univ.css?v=4.0">'
        extra_scripts = f'''
        <script>
          window.GKD_PORTAL_MODE = "all";
          window.GKD_PORTAL_BASE = "{r}";
          window.GKD_DATA_BASE = "{r}/data";
        </script>
        <script src="{r}/assets/js/univ-portal.js?v=4.0"></script>
        <script>
          window.addEventListener("gkd:portal-ready", function () {{
            var api = window.GKD_PORTAL_API;
            if (!api) return;
            var p = new URLSearchParams(window.location.search);
            if (p.get("pdf") || p.get("quiz") || p.get("book")) return;
            if ("{default_pane}" === "paneReader") {{
              api.openBookInReader("1", 0, 0, "chapter");
            }} else if ("{default_pane}" === "panePdfViewer") {{
              api.openPdfViewer("1", "color");
            }} else if ("{default_pane}" === "paneProgress") {{
              api.switchMainTab("paneProgress");
              if (api.renderProgressPane) api.renderProgressPane();
            }}
          }});
        </script>
        '''
        write_page(
            rel_path,
            render_shell(
                rel_path,
                page_title,
                sub,
                active_nav,
                body,
                academy,
                extra_head=extra_head,
                extra_scripts=extra_scripts,
                body_class="vwa-site vwa-workspace",
            ),
        )
        generated.append(rel_path)

    build_workspace_page(
        "reader/index.html",
        "Web Book Reader | Vedic Wisdom Academy",
        "books",
        "paneReader",
        "Web Book Reader",
        "Read any of our 31 open books chapter by chapter or lesson by lesson—with Sanskrit/Tamil verses, stories, and 7-question Self-Inquiry.",
    )
    build_workspace_page(
        "pdf/index.html",
        "Full-Book PDF Study Room | Vedic Wisdom Academy",
        "books",
        "panePdfViewer",
        "Full-Book PDF Study Room",
        "Review complete Color and Clean B&W Print PDFs inside the Academy with personal notes and page bookmarks.",
    )
    build_workspace_page(
        "my-learning/index.html",
        "My Learning, Progress & Quizzes | Vedic Wisdom Academy",
        "my-learning",
        "paneProgress",
        "My Learning & Assessments",
        "Track completed lessons across your family's students and practice interactive chapter assessments.",
    )

    # =====================================================================
    # 8. BACKWARDS-COMPATIBLE CERTIFICATION HUBS (/school/, /college/, /university/)
    # =====================================================================
    hubs = [
        ("school/index.html", academy["certifications"][0], "Foundation"),
        ("college/index.html", academy["certifications"][1], "Advanced"),
        ("university/index.html", academy["certifications"][2], "Mastery"),
    ]
    for rel_path, cert, short_lbl in hubs:
        r = rel_root(rel_path)
        lvl_cards = []
        hub_book_keys = []
        for ln in cert["levels"]:
            l = levels_map[ln]
            pal = LEVEL_LIGHT_PALETTE[ln]
            for bk in l["mandatory_books"]:
                if str(bk) not in hub_book_keys:
                    hub_book_keys.append(str(bk))
            lvl_cards.append(f'''<a class="vwa-level-row" href="{r}/levels/{l["slug"]}/" style="border-left:6px solid {pal["ribbon"] if ln != 7 else "#94A3B8"};">
              <div class="vwa-level-badge-block">
                <span style="font-size:0.78rem;font-weight:700;text-transform:uppercase;color:var(--ink-muted);">Level {ln} • {e(l["color_name"])}</span>
                <strong style="font-family:var(--font-serif);font-size:1.3rem;">{e(l["duration_en"])}</strong>
              </div>
              <div>
                <h3 class="vwa-h3">{e(l["rank_en"])} — <span style="color:var(--crimson);font-family:var(--font-sans);font-size:0.88rem;">{e(l["rank_ta"].split("(")[0].strip())}</span></h3>
                <p style="margin:0;color:var(--ink-2);font-size:0.93rem;">{e(l["meaning_en"])}</p>
              </div>
              <span class="vwa-btn vwa-btn-outline vwa-btn-sm">Open Level {ln} →</span>
            </a>''')

        hub_books_html = "\n".join(render_book_card(book_map[k], level_by_book, levels_map, r) for k in hub_book_keys if k in book_map)
        body = f'''
        <section class="vwa-section-sm" style="border-bottom:1px solid var(--border);">
          <div class="vwa-container">
            <nav class="vwa-breadcrumb"><a href="{r}/">Home</a> <span>/</span> <a href="{r}/levels/">Levels</a> <span>/</span> <span>{e(cert["name_en"])}</span></nav>
            <div class="vwa-eyebrow">{e(cert["duration_label"])}</div>
            <h1 class="vwa-h1">{e(cert["name_en"])}</h1>
            <p class="vwa-ta-sub">{e(cert["name_ta"])}</p>
            <p class="vwa-lead">{e(cert["summary_en"])}</p>
            <div class="vwa-hero-cta">
              <a class="vwa-btn vwa-btn-primary" href="{r}/study-plan/?level={cert['levels'][0]}">Customize {e(short_lbl)} Study Plan</a>
              <a class="vwa-btn vwa-btn-outline" href="{r}/books/?filter={cert['id']}">Browse {e(short_lbl)} Books</a>
            </div>
          </div>
        </section>
        <section class="vwa-section-sm">
          <div class="vwa-container">
            <h2 class="vwa-h2" style="margin-bottom:20px;">Levels Included in {e(cert["name_en"])}</h2>
            <div class="vwa-level-row-list">{''.join(lvl_cards)}</div>
          </div>
        </section>
        <section class="vwa-section vwa-section-tint">
          <div class="vwa-container">
            <div class="vwa-section-head">
              <div>
                <div class="vwa-eyebrow">Core Texts</div>
                <h2 class="vwa-h2">Mandatory Core Books for {e(short_lbl)}</h2>
              </div>
              <a class="vwa-section-link" href="{r}/books/">All 31 Open Books →</a>
            </div>
            <div class="vwa-book-grid">{hub_books_html}</div>
          </div>
        </section>
        '''
        write_page(
            rel_path,
            render_shell(
                rel_path,
                f"{cert['name_en']} | Vedic Wisdom Academy by Guru Kula Desam",
                cert["summary_en"],
                "levels",
                body,
                academy,
            ),
        )
        generated.append(rel_path)

    print(f"SUCCESS: Generated {len(generated)} editorial pages across Vedic Wisdom Academy v4.0!")
    print(f"  Common & Workspace: 10 | Levels: 7 | Books: 31 | Certification Hubs: 4")


if __name__ == "__main__":
    main()
