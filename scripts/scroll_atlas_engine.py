#!/usr/bin/env python3
"""Guru Kula Desam — Illuminated Scroll Atlas (.drawio) Engine (v2026)

Generates museum-grade, editable .drawio architecture & knowledge hierarchy diagrams
following the approved World-of-Warcraft-inspired Illuminated Scroll Atlas standard:
- Natural aged walnut-wood & parchment-brown 3D rolled scroll edges + antique brass finials
- Pure luminous white interior canvas (ZERO brown fill behind content)
- Whisper-soft cool indigo/teal sacred Bhu-Mandala astrolabe + fantasy cartography + twin compass roses
- Top-left prominent display title ONLY + top-right framed book/chapter artwork strictly above dashed divider
- Color-complementary jewel-tone solid & dashed borders + soft drop shadows
- Intuitive 5-tier progressive border thickness ladder:
    Level 1 (Root Treatise / Core Principle): 4.0px
    Level 2 (Major Pillars / Kandas / Houses): 3.0px
    Level 3 (Primary Chapters / Chakravartin Concepts): 2.4px
    Level 4 (Core Frameworks / Sub-Domains / Lessons): 1.7px
    Level 5 (Practical Applications / Takeaways / Branches): 1.1px
- Crisp small metadata, legend, and scriptural provenance at the very bottom

Input JSON spec schema (data/diagrams/book_<key>.json):
{
  "book_key": "12",
  "slug": "yogaviyal",
  "title": "Yogaviyal — Architecture of Ashtanga Yoga & Daily Dharma",
  "subtitle_footer": "YOGAVIYAL · LEVEL 4 SACRED TEXTBOOK",
  "sources": "Patanjali Yoga Sutras · Thirumantiram · Swami Sivananda",
  "root": {
    "badge": "LEVEL 1 · SUPREME FRAMEWORK",
    "title": "Ashtanga Yoga & Daily Spiritual Discipline",
    "lines": ["Union of Individual Consciousness (Jiva) with Supreme Truth (Paramatman)", "From Ethical Foundations (Iyamam & Niyamam) to Samadhi"],
    "accent": "indigo"
  },
  "pillars": [
    {
      "kicker": "PILLAR I",
      "title": "Ethical & Physical Preparation (Bahiranga)",
      "accent": "teal",
      "lead": {
        "badge": "LEVEL 3 · FOUNDATION",
        "title": "Iyamam, Niyamam & Asana",
        "lines": ["Daily duties, ethical restraints & steady posture"]
      },
      "nodes": [
        {
          "title": "Ch 1: Iyamam (Daily Duties)",
          "badge": "ETHICS",
          "lines": ["Ahimsa · Satya · Asteya · Brahmacharya · Aparigraha"],
          "accent": "emerald",
          "level": 4,
          "dashed": false,
          "edge_label": "Restraints"
        },
        ...
      ]
    },
    ... (3 or 4 pillars supported cleanly!)
  ],
  "synthesis": {
    "badge": "PRACTICAL MASTERY & DAILY INTEGRATION",
    "title": "Living Synthesis Across All Chapters",
    "lines": ["Line 1...", "Line 2..."],
    "accent": "gold"
  },
  "artwork": "/path/to/cover_or_chapter_art.jpg"
}
"""

from __future__ import annotations

import base64
import html
import io
import json
import math
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from PIL import Image

REPO = Path("/home/shishyan/GitHub/GuruKulaDesam-University")

ACCENTS = {
    "indigo":  {"stroke": "#4f46e5", "badge_bg": "#e0e7ff", "badge_fg": "#312e81", "tint": "#f5f7ff"},
    "purple":  {"stroke": "#7c3aed", "badge_bg": "#ede9fe", "badge_fg": "#4c1d95", "tint": "#faf5ff"},
    "cobalt":  {"stroke": "#2563eb", "badge_bg": "#dbeafe", "badge_fg": "#1e3a8a", "tint": "#f0f7ff"},
    "sky":     {"stroke": "#0284c7", "badge_bg": "#e0f2fe", "badge_fg": "#0c4a6e", "tint": "#f0f9ff"},
    "teal":    {"stroke": "#0d9488", "badge_bg": "#ccfbf1", "badge_fg": "#134e4a", "tint": "#f0fdfa"},
    "emerald": {"stroke": "#059669", "badge_bg": "#d1fae5", "badge_fg": "#065f46", "tint": "#ecfdf5"},
    "crimson": {"stroke": "#e11d48", "badge_bg": "#ffe4e6", "badge_fg": "#881337", "tint": "#fff1f2"},
    "magenta": {"stroke": "#c026d3", "badge_bg": "#fae8ff", "badge_fg": "#701a75", "tint": "#fdf4ff"},
    "gold":    {"stroke": "#d97706", "badge_bg": "#fef3c7", "badge_fg": "#78350f", "tint": "#fffdf0"},
    "solar":   {"stroke": "#ea580c", "badge_bg": "#ffedd5", "badge_fg": "#7c2d12", "tint": "#fff7ed"},
    "slate":   {"stroke": "#475569", "badge_bg": "#f1f5f9", "badge_fg": "#1e293b", "tint": "#f8fafc"},
}

LEVEL_SW = {1: 4.0, 2: 3.0, 3: 2.4, 4: 1.7, 5: 1.1}


def _lotus_ring(cx: float, cy: float, r_in: float, r_out: float, petals: int, color: str, sw: float = 1.0) -> str:
    parts: list[str] = []
    step = 2 * math.pi / petals
    half = step * 0.46
    r_mid = r_in + (r_out - r_in) * 0.58
    for i in range(petals):
        a = i * step - math.pi / 2
        a_l, a_r = a - half, a + half
        x0, y0 = cx + r_in * math.cos(a_l), cy + r_in * math.sin(a_l)
        x1, y1 = cx + r_in * math.cos(a_r), cy + r_in * math.sin(a_r)
        xt, yt = cx + r_out * math.cos(a), cy + r_out * math.sin(a)
        c1x, c1y = cx + r_mid * math.cos(a_l + half * 0.16), cy + r_mid * math.sin(a_l + half * 0.16)
        c2x, c2y = cx + r_mid * math.cos(a_r - half * 0.16), cy + r_mid * math.sin(a_r - half * 0.16)
        parts.append(
            f'<path d="M {x0:.1f} {y0:.1f} Q {c1x:.1f} {c1y:.1f} {xt:.1f} {yt:.1f} '
            f'Q {c2x:.1f} {c2y:.1f} {x1:.1f} {y1:.1f}" fill="none" stroke="{color}" stroke-width="{sw}"/>'
        )
    return "".join(parts)


def _celestial_mandala(cx: float, cy: float, scale: float, opacity: float) -> str:
    indigo, teal, gold = "#4f46e5", "#0d9488", "#eab308"
    g: list[str] = [f'<g opacity="{opacity}">']
    for idx, rr in enumerate([60, 110, 175, 250, 345, 450, 560]):
        r = rr * scale
        col = indigo if idx % 2 == 0 else teal
        dash = ' stroke-dasharray="7 5"' if idx % 2 == 1 else ""
        g.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="none" stroke="{col}" stroke-width="{1.4 if idx in (0,3,6) else 0.9}"{dash}/>')
        if idx in (2, 4, 6):
            g.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r + 8 * scale:.1f}" fill="none" stroke="{gold}" stroke-width="0.7"/>')
    g.append(_lotus_ring(cx, cy, 60 * scale, 110 * scale, 8, indigo, 1.15))
    g.append(_lotus_ring(cx, cy, 175 * scale, 250 * scale, 16, teal, 1.0))
    g.append(_lotus_ring(cx, cy, 345 * scale, 450 * scale, 32, indigo, 0.85))
    for k in range(24):
        a = k * (2 * math.pi / 24)
        r0, r1 = (110 if k % 2 == 0 else 250) * scale, (615 if k % 3 == 0 else 560) * scale
        g.append(f'<line x1="{cx + r0 * math.cos(a):.1f}" y1="{cy + r0 * math.sin(a):.1f}" x2="{cx + r1 * math.cos(a):.1f}" y2="{cy + r1 * math.sin(a):.1f}" stroke="{teal}" stroke-width="0.65"/>')
    g.append("</g>")
    return "".join(g)


def _wow_compass(cx: float, cy: float, r: float, opacity: float = 0.28) -> str:
    blue, cyan, gold = "#1d4ed8", "#0284c7", "#d97706"
    g: list[str] = [f'<g opacity="{opacity}">']
    g.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r * 0.80:.1f}" fill="none" stroke="{blue}" stroke-width="1.3"/>')
    g.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r * 0.90:.1f}" fill="none" stroke="{gold}" stroke-width="0.9" stroke-dasharray="4 3"/>')
    for k in range(8):
        a = k * math.pi / 4 - math.pi / 2
        length = r if k % 2 == 0 else r * 0.72
        w_ang = 0.22 if k % 2 == 0 else 0.16
        r_base = r * 0.18
        tip = (cx + length * math.cos(a), cy + length * math.sin(a))
        left = (cx + r_base * math.cos(a - w_ang), cy + r_base * math.sin(a - w_ang))
        right = (cx + r_base * math.cos(a + w_ang), cy + r_base * math.sin(a + w_ang))
        g.append(f'<polygon points="{cx:.1f},{cy:.1f} {tip[0]:.1f},{tip[1]:.1f} {left[0]:.1f},{left[1]:.1f}" fill="{blue if k % 2 == 0 else cyan}" stroke="{blue}" stroke-width="0.8"/>')
        g.append(f'<polygon points="{cx:.1f},{cy:.1f} {tip[0]:.1f},{tip[1]:.1f} {right[0]:.1f},{right[1]:.1f}" fill="#ffffff" stroke="{blue}" stroke-width="0.8"/>')
    g.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r * 0.09:.1f}" fill="{gold}"/>')
    for txt, dx, dy in [("N", 0, -r - 10), ("E", r + 11, 4), ("S", 0, r + 15), ("W", -r - 13, 4)]:
        g.append(f'<text x="{cx + dx:.1f}" y="{cy + dy:.1f}" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="{blue}">{txt}</text>')
    g.append("</g>")
    return "".join(g)


def _indian_temple_topbar_svg(x0: float, y0: float, w: float, h: float) -> str:
    """Distinct South Indian Temple architectural frieze & Gopuram/Mandapam top-bar background."""
    y_bot = y0 + h
    parts: list[str] = ['<g id="temple_topbar">']
    parts.append(f'<rect x="{x0}" y="{y0}" width="{w}" height="{h}" rx="6" fill="url(#templeWash)"/>')

    # Stepped Dravidian Gopuram silhouettes + 3 golden Kalashams
    parts.append('<g opacity="0.16" fill="none" stroke="#1e3a8a" stroke-linejoin="round">')
    for gx, gscale in [(x0 + w * 0.14, 1.05), (x0 + w * 0.50, 1.24), (x0 + w * 0.86, 0.96)]:
        cy = y_bot - 14
        for tw, th in [(118, 18), (94, 17), (72, 16), (50, 15)]:
            tw_s, th_s = tw * gscale, th * gscale
            parts.append(f'<rect x="{gx - tw_s/2:.1f}" y="{cy - th_s:.1f}" width="{tw_s:.1f}" height="{th_s:.1f}" stroke-width="1.2"/>')
            n_kuta = max(3, int(tw // 22))
            step_k = tw_s / n_kuta
            for k in range(n_kuta):
                kx = gx - tw_s / 2 + (k + 0.5) * step_k
                parts.append(f'<path d="M {kx - 5*gscale:.1f} {cy - th_s:.1f} Q {kx:.1f} {cy - th_s - 6*gscale:.1f} {kx + 5*gscale:.1f} {cy - th_s:.1f}" stroke-width="0.9"/>')
            cy -= th_s
        cw, ch = 38 * gscale, 16 * gscale
        parts.append(
            f'<path d="M {gx - cw/2:.1f} {cy:.1f} Q {gx - cw*0.42:.1f} {cy - ch:.1f} {gx:.1f} {cy - ch*1.1:.1f} '
            f'Q {gx + cw*0.42:.1f} {cy - ch:.1f} {gx + cw/2:.1f} {cy:.1f} Z" stroke-width="1.3" fill="#dbeafe" fill-opacity="0.35"/>'
        )
        for dx_k in (-11 * gscale, 0, 11 * gscale):
            ky = cy - ch * 1.05
            parts.append(
                f'<path d="M {gx + dx_k:.1f} {ky:.1f} L {gx + dx_k:.1f} {ky - 11*gscale:.1f}" stroke="#d97706" stroke-width="1.5"/>'
                f'<circle cx="{gx + dx_k:.1f}" cy="{ky - 5*gscale:.1f}" r="{2.4*gscale:.1f}" fill="#d97706"/>'
            )
    parts.append("</g>")

    # Pillared Mandapam arcade + Pushpa-Potika lotus bracket corbels
    parts.append('<g opacity="0.18" fill="none">')
    col_pitch = 160
    px = x0 + 36
    while px < x0 + w - 420:
        parts.append(
            f'<line x1="{px:.1f}" y1="{y0 + 18}" x2="{px:.1f}" y2="{y_bot - 16}" stroke="#4f46e5" stroke-width="1.1"/>'
            f'<line x1="{px + 6:.1f}" y1="{y0 + 18}" x2="{px + 6:.1f}" y2="{y_bot - 16}" stroke="#4f46e5" stroke-width="0.7"/>'
            f'<path d="M {px - 18:.1f} {y0 + 20} Q {px - 10:.1f} {y0 + 32} {px:.1f} {y0 + 30} '
            f'L {px + 6:.1f} {y0 + 30} Q {px + 16:.1f} {y0 + 32} {px + 24:.1f} {y0 + 20}" stroke="#d97706" stroke-width="1.2"/>'
            f'<path d="M {px + 14:.1f} {y0 + 22} Q {px + col_pitch*0.28:.1f} {y0 + 44} {px + col_pitch*0.5:.1f} {y0 + 16} '
            f'Q {px + col_pitch*0.72:.1f} {y0 + 44} {px + col_pitch - 12:.1f} {y0 + 22}" stroke="#0d9488" stroke-width="1.0" stroke-dasharray="4 3"/>'
        )
        px += col_pitch
    parts.append("</g>")

    # Top Kudu cornice frieze
    parts.append('<g opacity="0.30" fill="none">')
    parts.append(f'<line x1="{x0}" y1="{y0 + 6}" x2="{x0 + w}" y2="{y0 + 6}" stroke="#d97706" stroke-width="1.4"/>')
    parts.append(f'<line x1="{x0}" y1="{y0 + 14}" x2="{x0 + w}" y2="{y0 + 14}" stroke="#1d4ed8" stroke-width="0.9"/>')
    kx = x0 + 26
    while kx < x0 + w - 20:
        parts.append(
            f'<path d="M {kx - 10} {y0 + 14} C {kx - 10} {y0 + 2}, {kx + 10} {y0 + 2}, {kx + 10} {y0 + 14}" stroke="#d97706" stroke-width="1.1"/>'
            f'<circle cx="{kx}" cy="{y0 + 10}" r="1.8" fill="#1d4ed8"/>'
        )
        kx += 48
    parts.append("</g>")

    # Bottom Padma-Pitha (inverted lotus-petal plinth) molding
    parts.append('<g opacity="0.58" fill="none">')
    parts.append(f'<line x1="{x0}" y1="{y_bot - 10}" x2="{x0 + w}" y2="{y_bot - 10}" stroke="#d97706" stroke-width="1.6"/>')
    parts.append(f'<line x1="{x0}" y1="{y_bot}" x2="{x0 + w}" y2="{y_bot}" stroke="#1d4ed8" stroke-width="1.4"/>')
    lx = x0 + 14
    while lx < x0 + w - 16:
        parts.append(
            f'<path d="M {lx} {y_bot - 10} Q {lx + 10} {y_bot - 1} {lx + 20} {y_bot - 10}" stroke="#d97706" stroke-width="1.15" fill="#fef3c7" fill-opacity="0.45"/>'
            f'<circle cx="{lx + 10}" cy="{y_bot - 3.5}" r="1.4" fill="#1d4ed8"/>'
        )
        lx += 24
    parts.append("</g></g>")
    return "".join(parts)


def build_scroll_backdrop_svg(w: int, h: int, compass_y: int, art_png_b64: str | None = None) -> str:
    sx0, sx1 = 58, w - 58
    sy0, sy1 = 28, h - 28
    segs = 24
    dx = (sx1 - sx0) / segs
    top_pts = [f"M {sx0} {sy0}"]
    for i in range(segs):
        xm, xe = sx0 + (i + 0.5) * dx, sx0 + (i + 1) * dx
        dy = 6.5 if i in (5, 12, 18) else (-4.0 if i % 2 == 0 else 3.2)
        top_pts.append(f"Q {xm:.1f} {sy0 + dy:.1f} {xe:.1f} {sy0}")
    top_pts.append(f"L {sx1} {sy1}")
    for i in range(segs - 1, -1, -1):
        xm, xe = sx0 + (i + 0.5) * dx, sx0 + i * dx
        dy = -6.5 if i in (4, 11, 19) else (4.0 if i % 2 == 0 else -3.2)
        top_pts.append(f"Q {xm:.1f} {sy1 + dy:.1f} {xe:.1f} {sy1}")
    top_pts.append("Z")
    sheet_path = " ".join(top_pts)

    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">',
        "<defs>",
        '  <linearGradient id="outerTable" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#e8eef6"/><stop offset="50%" stop-color="#f1f5f9"/><stop offset="100%" stop-color="#e2e8f0"/></linearGradient>',
        '  <radialGradient id="scrollSheet" cx="50%" cy="35%" r="72%"><stop offset="0%" stop-color="#ffffff"/><stop offset="74%" stop-color="#fcfdff"/><stop offset="100%" stop-color="#f2f6fc"/></radialGradient>',
        '  <linearGradient id="rollLeft" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#9c7a52"/><stop offset="26%" stop-color="#f2e4cc"/><stop offset="56%" stop-color="#dfc7a2"/><stop offset="86%" stop-color="#a88459"/><stop offset="100%" stop-color="#6e4f2e"/></linearGradient>',
        '  <linearGradient id="rollRight" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#6e4f2e"/><stop offset="14%" stop-color="#a88459"/><stop offset="44%" stop-color="#dfc7a2"/><stop offset="74%" stop-color="#f2e4cc"/><stop offset="100%" stop-color="#9c7a52"/></linearGradient>',
        '  <linearGradient id="woodRod" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#3b2110"/><stop offset="32%" stop-color="#8c5830"/><stop offset="62%" stop-color="#6b3e1e"/><stop offset="100%" stop-color="#2a1508"/></linearGradient>',
        '  <linearGradient id="goldCollar" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#8a5a14"/><stop offset="35%" stop-color="#fde08d"/><stop offset="65%" stop-color="#d49a2a"/><stop offset="100%" stop-color="#6e450d"/></linearGradient>',
        '  <linearGradient id="shadowLeft" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#5c3d1e" stop-opacity="0.22"/><stop offset="35%" stop-color="#8b653c" stop-opacity="0.06"/><stop offset="100%" stop-color="#8b653c" stop-opacity="0"/></linearGradient>',
        '  <linearGradient id="shadowRight" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#8b653c" stop-opacity="0"/><stop offset="65%" stop-color="#8b653c" stop-opacity="0.06"/><stop offset="100%" stop-color="#5c3d1e" stop-opacity="0.22"/></linearGradient>',
        '  <linearGradient id="topEdgeRim" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#b89262" stop-opacity="0.24"/><stop offset="100%" stop-color="#b89262" stop-opacity="0"/></linearGradient>',
        '  <linearGradient id="botEdgeRim" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#b89262" stop-opacity="0"/><stop offset="100%" stop-color="#b89262" stop-opacity="0.24"/></linearGradient>',
        '  <linearGradient id="templeWash" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#fffdf5" stop-opacity="0.96"/><stop offset="50%" stop-color="#f5f8ff" stop-opacity="0.94"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.18"/></linearGradient>',
        '  <radialGradient id="titleHalo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/><stop offset="68%" stop-color="#ffffff" stop-opacity="0.65"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient>',
        "</defs>",
        f'<rect width="{w}" height="{h}" fill="url(#outerTable)"/>',
        f'<path d="{sheet_path}" transform="translate(0,9)" fill="#3b2614" opacity="0.10"/>',
        f'<path d="{sheet_path}" transform="translate(0,4)" fill="#3b2614" opacity="0.08"/>',
        f'<path d="{sheet_path}" fill="url(#scrollSheet)" stroke="#8b6b43" stroke-width="1.9"/>',
        f'<rect x="{sx0}" y="{sy0 + 1}" width="{sx1 - sx0}" height="13" fill="url(#topEdgeRim)"/>',
        f'<rect x="{sx0}" y="{sy1 - 14}" width="{sx1 - sx0}" height="13" fill="url(#botEdgeRim)"/>',
        f'<rect x="{sx0}" y="{sy0 + 2}" width="36" height="{sy1 - sy0 - 4}" fill="url(#shadowLeft)"/>',
        f'<rect x="{sx1 - 36}" y="{sy0 + 2}" width="36" height="{sy1 - sy0 - 4}" fill="url(#shadowRight)"/>',
    ]

    # Natural brown 3D rolled scroll cylinders + carved walnut rods & brass finials
    for side, rx in [("left", 20), ("right", w - 60)]:
        grad = "rollLeft" if side == "left" else "rollRight"
        cx = rx + 20
        parts.append(
            f'<rect x="{cx - 8}" y="12" width="16" height="22" rx="4" fill="url(#woodRod)"/>'
            f'<rect x="{rx - 2}" y="24" width="44" height="9" rx="4" fill="url(#goldCollar)" stroke="#6e450d" stroke-width="0.7"/>'
            f'<ellipse cx="{cx}" cy="12" rx="14" ry="7" fill="url(#woodRod)" stroke="#2a1508" stroke-width="0.7"/>'
            f'<circle cx="{cx}" cy="8" r="5" fill="url(#goldCollar)"/>'
            f'<rect x="{cx - 8}" y="{h - 34}" width="16" height="22" rx="4" fill="url(#woodRod)"/>'
            f'<rect x="{rx - 2}" y="{h - 33}" width="44" height="9" rx="4" fill="url(#goldCollar)" stroke="#6e450d" stroke-width="0.7"/>'
            f'<ellipse cx="{cx}" cy="{h - 12}" rx="14" ry="7" fill="url(#woodRod)" stroke="#2a1508" stroke-width="0.7"/>'
            f'<circle cx="{cx}" cy="{h - 8}" r="5" fill="url(#goldCollar)"/>'
            f'<rect x="{rx + 3}" y="35" width="40" height="{h - 62}" rx="11" fill="#3b2614" opacity="0.14"/>'
            f'<rect x="{rx}" y="31" width="40" height="{h - 62}" rx="11" fill="url(#{grad})" stroke="#6e4f2e" stroke-width="1.2"/>'
            f'<rect x="{rx}" y="48" width="40" height="12" fill="url(#woodRod)" opacity="0.92"/>'
            f'<rect x="{rx}" y="60" width="40" height="4" fill="url(#goldCollar)"/>'
            f'<rect x="{rx}" y="{h - 60}" width="40" height="12" fill="url(#woodRod)" opacity="0.92"/>'
            f'<rect x="{rx}" y="{h - 64}" width="40" height="4" fill="url(#goldCollar)"/>'
        )

    # Inner fantasy-atlas sapphire & dashed-teal degree border + gold corner flourishes
    bx0, by0, bw, bh = 76, 42, w - 152, h - 84
    parts.append('<g opacity="0.32">')
    parts.append(f'<rect x="{bx0}" y="{by0}" width="{bw}" height="{bh}" rx="8" fill="none" stroke="#1d4ed8" stroke-width="1.5"/>')
    parts.append(f'<rect x="{bx0 + 7}" y="{by0 + 7}" width="{bw - 14}" height="{bh - 14}" rx="5" fill="none" stroke="#0d9488" stroke-width="1.0" stroke-dasharray="8 5"/>')
    for x in range(bx0 + 70, bx0 + bw - 50, 120):
        parts.append(f'<line x1="{x}" y1="{by0}" x2="{x}" y2="{by0 + 7}" stroke="#1d4ed8" stroke-width="1.2"/>')
        parts.append(f'<line x1="{x}" y1="{by0 + bh - 7}" x2="{x}" y2="{by0 + bh}" stroke="#1d4ed8" stroke-width="1.2"/>')
    for y in range(by0 + 70, by0 + bh - 50, 120):
        parts.append(f'<line x1="{bx0}" y1="{y}" x2="{bx0 + 7}" y2="{y}" stroke="#1d4ed8" stroke-width="1.2"/>')
        parts.append(f'<line x1="{bx0 + bw - 7}" y1="{y}" x2="{bx0 + bw}" y2="{y}" stroke="#1d4ed8" stroke-width="1.2"/>')
    for cx, cy, sx, sy in [(bx0 + 7, by0 + 7, 1, 1), (bx0 + bw - 7, by0 + 7, -1, 1), (bx0 + 7, by0 + bh - 7, 1, -1), (bx0 + bw - 7, by0 + bh - 7, -1, -1)]:
        parts.append(f'<path d="M {cx} {cy + 24 * sy} Q {cx} {cy} {cx + 24 * sx} {cy}" fill="none" stroke="#d97706" stroke-width="2.2"/>')
        parts.append(f'<circle cx="{cx + 5 * sx}" cy="{cy + 5 * sy}" r="4" fill="#d97706"/>')
    parts.append("</g>")

    # Subtle curved latitude/longitude graticule + azure ripples + mountain chevrons
    parts.append('<g opacity="0.09" fill="none">')
    for y in range(250, h - 130, 190):
        bow = (y - h / 2) * 0.055
        parts.append(f'<path d="M 86 {y} Q {w / 2:.0f} {y + bow:.1f} {w - 86} {y}" stroke="#0284c7" stroke-width="0.8" stroke-dasharray="8 8"/>')
    for x in range(240, w - 180, 240):
        bow = (x - w / 2) * 0.06
        parts.append(f'<path d="M {x} 44 Q {x + bow:.1f} {h / 2:.0f} {x} {h - 44}" stroke="#4f46e5" stroke-width="0.8" stroke-dasharray="8 8"/>')
    parts.append("</g>")

    parts.append('<g opacity="0.12" fill="none" stroke="#0ea5e9">')
    for wx, wy in [(130, compass_y - 25), (210, compass_y + 18), (w - 230, compass_y - 20), (w - 190, compass_y + 22)]:
        parts.append(f'<path d="M {wx} {wy} q 9 -5 18 0 t 18 0 t 18 0" stroke-width="1.2" stroke-linecap="round"/>')
    parts.append("</g>")

    # Central Sacred Bhu-Mandala Astrolabe + Left Royal Compass Rose
    parts.append(_celestial_mandala(w / 2, h * 0.46, 0.96, 0.12))
    parts.append(_wow_compass(360, compass_y, 40, 0.28))

    # Distinct Indian Temple Architecture Top-Bar Background
    ox = 70
    inner_w = w - 2 * ox - 64
    content_x = ox + 32
    parts.append(_indian_temple_topbar_svg(content_x - 8, 50, inner_w + 16, 134))

    # 200%-zoomed borderless top-right feathered artwork strictly BEHIND the diagram layer
    if art_png_b64:
        art_w, art_h = 560, 320
        art_x = w - ox - 24 - art_w
        art_y = 48
        parts.append(
            f'<image href="data:image/png;base64,{art_png_b64}" x="{art_x}" y="{art_y}" '
            f'width="{art_w}" height="{art_h}" preserveAspectRatio="xMidYMid slice"/>'
        )

    # Soft center title halo for razor-sharp readability
    parts.append(f'<ellipse cx="{w // 2}" cy="116" rx="560" ry="52" fill="url(#titleHalo)"/>')
    parts.append("</svg>")
    return "data:image/svg+xml," + base64.b64encode("".join(parts).encode("utf-8")).decode("ascii")


def encode_feathered_artwork_png_b64(img_path: Path | None, target_w: int = 560, target_h: int = 320) -> str | None:
    """Create a 200%-scale borderless feathered RGBA PNG (left & bottom fade, 82% peak alpha)
    embedded strictly in the backdrop SVG layer behind all diagram nodes & text."""
    if not img_path or not img_path.exists():
        return None
    im = Image.open(img_path).convert("RGB")
    iw, ih = im.size
    target_ratio = target_w / target_h
    cur_ratio = iw / ih
    if cur_ratio > target_ratio:
        nw = int(ih * target_ratio)
        left = (iw - nw) // 2
        im = im.crop((left, 0, left + nw, ih))
    else:
        nh = int(iw / target_ratio)
        top = max(0, int((ih - nh) * 0.28))
        im = im.crop((0, top, iw, min(ih, top + nh)))
    im = im.resize((target_w, target_h), Image.Resampling.LANCZOS).convert("RGBA")

    # Smooth 2D alpha feather matching smp_fadeX + smp_fadeY + 0.82 opacity
    ax = []
    for x in range(target_w):
        u = x / max(1, target_w - 1)
        if u < 0.30:
            fx = (u / 0.30) * 0.72
        elif u < 0.68:
            fx = 0.72 + ((u - 0.30) / 0.38) * 0.23
        else:
            fx = 0.95 - ((u - 0.68) / 0.32) * 0.03
        ax.append(fx)
    ay = []
    for y in range(target_h):
        v = y / max(1, target_h - 1)
        if v < 0.54:
            fy = 1.0 - (v / 0.54) * 0.12
        elif v < 0.84:
            fy = 0.88 - ((v - 0.54) / 0.30) * 0.60
        else:
            fy = 0.28 * (1.0 - (v - 0.84) / 0.16)
        ay.append(fy)

    alpha = Image.new("L", (target_w, target_h))
    alpha_bytes = bytearray(target_w * target_h)
    idx = 0
    for y in range(target_h):
        fy = ay[y] * 0.82
        for x in range(target_w):
            alpha_bytes[idx] = max(0, min(255, int(round(ax[x] * fy * 255))))
            idx += 1
    alpha.frombytes(bytes(alpha_bytes))
    im.putalpha(alpha)

    buf = io.BytesIO()
    im.save(buf, format="PNG", optimize=True)
    return base64.b64encode(buf.getvalue()).decode("ascii")


def resolve_book_artwork(book_key: str, spec_art: str | None) -> Path | None:
    if spec_art:
        p = Path(spec_art)
        if p.exists():
            return p
    # Check book's chapter hero image first (pure visual art without cover text!)
    bjson = REPO / "data" / "books" / f"book{book_key}.json"
    if bjson.exists():
        try:
            bd = json.loads(bjson.read_text(encoding="utf-8"))
            for ch in bd.get("chapters", []):
                hi = ch.get("hero_image")
                if hi:
                    cand = REPO / "assets" / "chapters" / Path(hi).with_suffix(".jpg").name
                    if cand.exists():
                        return cand
        except Exception:
            pass
    # Fallback to book's generated cover art
    for sub in ("en", "ta"):
        cov = REPO / "assets" / "covers" / sub / f"book_{book_key}_{sub}.jpg"
        if cov.exists():
            return cov
    return None


def generate_scroll_atlas(spec: dict, out_drawio: Path) -> Path:
    pillars = spec.get("pillars", [])
    n_pillars = max(2, min(4, len(pillars)))
    pillars = pillars[:n_pillars]

    # Dynamic canvas sizing so every diagram is balanced, readable, and zero-overlap
    W = 2240 if n_pillars <= 3 else 2580
    OX = 70
    INNER_W = W - 2 * OX - 64  # usable width inside inner atlas border
    CONTENT_X = OX + 32

    max_nodes = max((len(p.get("nodes", [])) for p in pillars), default=3)
    has_lead = any(p.get("lead") for p in pillars)
    node_h = 104
    node_gap = 40
    lead_h = 92 if has_lead else 0
    lead_gap = 44 if has_lead else 0
    pillar_h = 56 + (lead_h + lead_gap if has_lead else 0) + max_nodes * node_h + max(0, max_nodes - 1) * node_gap + 28

    header_bottom = 178
    root_y = 206
    root_h = 96
    pillars_y = root_y + root_h + 72
    synth_y = pillars_y + pillar_h + 36
    synth_h = 96 if spec.get("synthesis") else 0
    legend_y = synth_y + (synth_h + 26 if synth_h else 0)
    legend_h = 74
    footer_y = legend_y + legend_h + 14
    H = footer_y + 72

    mxfile = ET.Element("mxfile", host="drawio", version="26.0.0")
    diag = ET.SubElement(mxfile, "diagram", id=f"atlas-{spec.get('slug','book')}", name=spec.get("title", "Scroll Atlas")[:60])
    model = ET.SubElement(
        diag, "mxGraphModel", dx="1422", dy="800", grid="1", gridSize="10", guides="1", tooltips="1",
        connect="1", arrows="1", fold="1", page="1", pageScale="1", pageWidth=str(W), pageHeight=str(H),
        math="0", shadow="0", background="#f1f5f9",
    )
    root_el = ET.SubElement(model, "root")
    ET.SubElement(root_el, "mxCell", id="0")

    # Locked Illuminated Scroll Background Layer (includes Indian Temple Top-Bar + 200% Borderless Feathered Artwork)
    ET.SubElement(root_el, "mxCell", id="layer_backdrop", value="Illuminated Scroll Atlas Backdrop", style="locked=1;", parent="0")
    art_path = resolve_book_artwork(str(spec.get("book_key", "")), spec.get("artwork"))
    art_png_b64 = encode_feathered_artwork_png_b64(art_path, target_w=560, target_h=320)
    bg_uri = build_scroll_backdrop_svg(W, H, compass_y=root_y + root_h // 2, art_png_b64=art_png_b64)
    bg_cell = ET.SubElement(
        root_el, "mxCell", id="backdrop_svg", value="",
        style=f"shape=image;imageAspect=0;aspect=fixed;pointerEvents=0;locked=1;image={bg_uri};",
        vertex="1", parent="layer_backdrop",
    )
    ET.SubElement(bg_cell, "mxGeometry", x="0", y="0", width=str(W), height=str(H), **{"as": "geometry"})

    ET.SubElement(root_el, "mxCell", id="1", value="Diagram Content", parent="0")

    def add_text(cid: str, val: str, x: int, y: int, w: int, h: int, align: str = "left", parent: str = "1") -> None:
        c = ET.SubElement(
            root_el, "mxCell", id=cid, value=val,
            style=f"text;html=1;whiteSpace=wrap;align={align};verticalAlign=middle;fillColor=none;strokeColor=none;fontFamily=Inter;fontColor=#0f172a;",
            vertex="1", parent=parent,
        )
        ET.SubElement(c, "mxGeometry", x=str(x), y=str(y), width=str(w), height=str(h), **{"as": "geometry"})

    def add_card(
        cid: str, title: str, lines: list[str], accent: str, x: int, y: int, w: int, h: int,
        badge: str = "", parent: str = "1", hero: bool = False, dashed: bool = False,
        align: str = "left", level: int = 4, title_size: float = 13, body_size: float = 10.5,
    ) -> None:
        acc = ACCENTS.get(accent, ACCENTS["cobalt"])
        bg = acc["tint"] if hero else "#ffffff"
        sw = LEVEL_SW.get(level, 1.7)
        dash = "dashed=1;dashPattern=6 4;" if dashed else ""
        style = (
            f"rounded=1;arcSize=13;whiteSpace=wrap;html=1;fillColor={bg};fillOpacity=98;"
            f"strokeColor={acc['stroke']};strokeWidth={sw};{dash}fontFamily=Inter;fontColor=#0f172a;"
            f"align={align};verticalAlign=middle;spacingLeft=12;spacingRight=12;spacingTop=6;spacingBottom=6;shadow=1;"
        )
        parts = [f'<div style="font-family:Inter,sans-serif;text-align:{align};line-height:1.34;">']
        if badge:
            parts.append(
                f'<div style="margin-bottom:3px;"><span style="display:inline-block;background:{acc["badge_bg"]};'
                f'color:{acc["badge_fg"]};padding:1.5px 7px;border-radius:999px;font-size:8.5px;font-weight:700;'
                f'letter-spacing:0.07em;text-transform:uppercase;">{html.escape(badge)}</span></div>'
            )
        dot = "" if badge else f'<span style="color:{acc["stroke"]};font-size:{title_size}px;margin-right:5px;">●</span>'
        parts.append(f'<div style="font-size:{title_size}px;font-weight:700;color:#0f172a;letter-spacing:-0.01em;margin-bottom:{2 if lines else 0}px;">{dot}{html.escape(title)}</div>')
        for idx, ln in enumerate(lines[:3]):
            parts.append(f'<div style="font-size:{body_size}px;color:{"#334155" if (idx==0 and hero) else "#475569"};">{html.escape(ln)}</div>')
        parts.append("</div>")
        c = ET.SubElement(root_el, "mxCell", id=cid, value="".join(parts), style=style, vertex="1", parent=parent)
        ET.SubElement(c, "mxGeometry", x=str(x), y=str(y), width=str(w), height=str(h), **{"as": "geometry"})

    def add_edge(
        eid: str, src: str, dst: str, label: str = "", accent: str = "cobalt",
        ex: float = 0.5, ey: float = 1.0, nx: float = 0.5, ny: float = 0.0,
        sw: float = 1.7, dashed: bool = False, waypoints: list[tuple[int, int]] | None = None,
        parent: str = "1",
    ) -> None:
        acc = ACCENTS.get(accent, ACCENTS["cobalt"])
        dash = "dashed=1;dashPattern=6 4;" if dashed else ""
        style = (
            f"edgeStyle=orthogonalEdgeStyle;rounded=1;arcSize=14;orthogonalLoop=1;jettySize=auto;html=1;"
            f"endArrow=classicThin;endFill=1;endSize=8;strokeColor={acc['stroke']};strokeWidth={sw};{dash}"
            f"fontFamily=Inter;fontSize=10;fontStyle=1;fontColor={acc['badge_fg']};"
            f"labelBackgroundColor=#ffffff;labelBorderColor=none;spacing=2;"
            f"exitX={ex};exitY={ey};exitDx=0;exitDy=0;entryX={nx};entryY={ny};entryDx=0;entryDy=0;"
        )
        val = f'<span style="font-family:Inter,sans-serif;font-size:9.5px;font-weight:700;padding:1px 4px;">{html.escape(label)}</span>' if label else ""
        c = ET.SubElement(root_el, "mxCell", id=eid, value=val, style=style, edge="1", parent=parent, source=src, target=dst)
        g = ET.SubElement(c, "mxGeometry", relative="1", **{"as": "geometry"})
        if waypoints:
            arr = ET.SubElement(g, "Array", **{"as": "points"})
            for wx, wy in waypoints:
                ET.SubElement(arr, "mxPoint", x=str(wx), y=str(wy))

    # 1. TOP HEADER: Strong Centered Display Title + Subtitle directly below (inside Indian Temple Top-Bar)
    raw_title = spec.get("title", "Guru Kula Desam Visual Atlas")
    main_title, sub_title = raw_title, ""
    for sep in (" — ", " – ", " - ", ": "):
        if sep in raw_title:
            main_title, sub_title = [s.strip() for s in raw_title.split(sep, 1)]
            break
    if not sub_title:
        sub_title = spec.get("root", {}).get("title", "")

    main_fs = 42 if len(main_title) <= 22 else (34 if len(main_title) <= 32 else 28)
    sub_fs = 17.5 if len(sub_title) <= 64 else 15.0
    sub_html = (
        f'<div style="margin-top:5px;font-family:Inter,sans-serif;font-size:{sub_fs}px;font-weight:700;color:#1e3a8a;letter-spacing:0.03em;line-height:1.24;">'
        f'<span style="color:#d97706;font-size:13px;">✦</span> &nbsp;{html.escape(sub_title)}&nbsp; <span style="color:#d97706;font-size:13px;">✦</span>'
        f'</div>'
        if sub_title else ""
    )
    add_text(
        "masthead_title",
        f'<div style="text-align:center;padding:0 140px;">'
        f'<div style="font-family:Georgia,Cinzel,serif;font-size:{main_fs}px;font-weight:900;color:#0f172a;letter-spacing:0.06em;line-height:1.12;text-transform:uppercase;">{html.escape(main_title)}</div>'
        f'{sub_html}'
        f'</div>',
        x=CONTENT_X, y=62, w=INNER_W, h=110, align="center",
    )

    # 2. LEVEL 1 ROOT NODE (4.0px boldest border)
    rt = spec["root"]
    root_w = 720
    root_x = (W - root_w) // 2
    add_card(
        "root_node", rt["title"], rt.get("lines", []), rt.get("accent", "indigo"),
        x=root_x, y=root_y, w=root_w, h=root_h,
        badge=rt.get("badge", "LEVEL 1 · CORE FRAMEWORK"), hero=True, align="center", level=1, title_size=16, body_size=11,
    )

    # 3. LEVEL 2 MAJOR PILLAR PANELS (3.0px borders) + LEVEL 3/4/5 NODES
    col_gap = 28
    col_w = (INNER_W - col_gap * (n_pillars - 1)) // n_pillars
    used_accents: list[tuple[str, str]] = [(rt.get("accent", "indigo"), "Level 1 Core Framework")]
    seen_acc = {rt.get("accent", "indigo")}

    corridor_y = root_y + root_h + 36
    for pi, pil in enumerate(pillars):
        px = CONTENT_X + pi * (col_w + col_gap)
        pacc_key = pil.get("accent", ["teal", "crimson", "cobalt", "purple"][pi % 4])
        pacc = ACCENTS.get(pacc_key, ACCENTS["teal"])
        if pacc_key not in seen_acc:
            used_accents.append((pacc_key, pil.get("kicker", f"Pillar {pi+1}") + " Domain"))
            seen_acc.add(pacc_key)

        pid = f"pillar_{pi}"
        p_style = (
            f"rounded=1;arcSize=3;whiteSpace=wrap;html=1;container=1;collapsible=0;pointerEvents=0;"
            f"fillColor=#ffffff;fillOpacity=86;strokeColor={pacc['stroke']};strokeWidth=3.0;"
            f"verticalAlign=top;align=left;spacingTop=10;spacingLeft=14;spacingRight=14;fontFamily=Inter;shadow=1;"
        )
        p_lbl = (
            f'<div style="font-family:Inter,sans-serif;line-height:1.25;">'
            f'<span style="display:inline-block;background:{pacc["badge_bg"]};color:{pacc["badge_fg"]};'
            f'border:1px solid {pacc["stroke"]};padding:2px 8px;border-radius:999px;font-size:8.5px;font-weight:700;'
            f'letter-spacing:0.08em;text-transform:uppercase;margin-right:7px;vertical-align:middle;">{html.escape(pil.get("kicker", f"PILLAR {pi+1}"))}</span>'
            f'<span style="font-size:12.5px;font-weight:700;color:#0f172a;vertical-align:middle;">{html.escape(pil["title"])}</span>'
            f'</div>'
        )
        p_cell = ET.SubElement(root_el, "mxCell", id=pid, value=p_lbl, style=p_style, vertex="1", parent="1")
        ET.SubElement(p_cell, "mxGeometry", x=str(px), y=str(pillars_y), width=str(col_w), height=str(pillar_h), **{"as": "geometry"})

        # Connect Root -> Pillar top border cleanly with evenly distributed exit ports
        ex = round((pi + 1) / (n_pillars + 1), 4)
        rx_exit = int(root_x + root_w * ex)
        px_center = px + col_w // 2
        add_edge(
            f"e_root_{pi}", "root_node", pid, label=pil.get("edge_label", ""),
            accent=pacc_key, ex=ex, ey=1.0, nx=0.5, ny=0.0, sw=2.4,
            waypoints=[(rx_exit, corridor_y), (px_center, corridor_y)],
        )

        # Optional Level 3 Lead Card inside pillar
        cur_y = 54
        prev_id: str | None = None
        card_w = col_w - 36
        if pil.get("lead"):
            ld = pil["lead"]
            ld_id = f"{pid}_lead"
            add_card(
                ld_id, ld["title"], ld.get("lines", []), ld.get("accent", pacc_key),
                x=18, y=cur_y, w=card_w, h=lead_h,
                badge=ld.get("badge", "LEVEL 3 · KEYSTONE"), parent=pid, hero=True, level=3, title_size=13, body_size=10.2,
            )
            prev_id = ld_id
            cur_y += lead_h + lead_gap

        # Chapter / Framework Nodes inside pillar (Level 4 or 5)
        for ni, nd in enumerate(pil.get("nodes", [])):
            nid = f"{pid}_n{ni}"
            nacc = nd.get("accent", pacc_key)
            lvl = int(nd.get("level", 4 if ni < 2 else 5))
            is_dash = bool(nd.get("dashed", lvl == 5))
            add_card(
                nid, nd["title"], nd.get("lines", []), nacc,
                x=18, y=cur_y, w=card_w, h=node_h,
                badge=nd.get("badge", ""), parent=pid, hero=(lvl == 3), dashed=is_dash, level=lvl, title_size=12.2, body_size=10.0,
            )
            if prev_id:
                add_edge(
                    f"e_{prev_id}_{nid}", prev_id, nid, label=nd.get("edge_label", ""),
                    accent=nacc, ex=0.5, ey=1.0, nx=0.5, ny=0.0,
                    sw=1.7 if lvl <= 4 else 1.2, dashed=is_dash, parent=pid,
                )
            prev_id = nid
            cur_y += node_h + node_gap

    # 4. SYNTHESIS / PRACTICAL MASTERY STRIP (if present)
    if spec.get("synthesis"):
        syn = spec["synthesis"]
        sacc = syn.get("accent", "gold")
        if sacc not in seen_acc:
            used_accents.append((sacc, "Synthesis & Living Mastery"))
            seen_acc.add(sacc)
        add_card(
            "synthesis_band", syn["title"], syn.get("lines", []), sacc,
            x=CONTENT_X, y=synth_y, w=INNER_W, h=synth_h,
            badge=syn.get("badge", "LIVING SYNTHESIS & DHARMIC APPLICATION"),
            hero=True, dashed=True, align="center", level=3, title_size=13.5, body_size=10.5,
        )

    # 5. LEGEND STRIP + BOTTOM SMALL METADATA / PROVENANCE
    leg_style = "rounded=1;arcSize=16;whiteSpace=wrap;html=1;container=1;collapsible=0;pointerEvents=0;fillColor=#ffffff;fillOpacity=94;strokeColor=#2563eb;strokeWidth=1.3;dashed=1;dashPattern=8 5;shadow=1;"
    leg_c = ET.SubElement(root_el, "mxCell", id="legend", value="", style=leg_style, vertex="1", parent="1")
    ET.SubElement(leg_c, "mxGeometry", x=str(CONTENT_X), y=str(legend_y), width=str(INNER_W), height=str(legend_h), **{"as": "geometry"})

    dots = " &nbsp;&nbsp;&nbsp;&nbsp; ".join(
        f'<span style="color:{ACCENTS[a]["stroke"]};font-size:13px;vertical-align:middle;">●</span> '
        f'<span style="color:#0f172a;font-size:10.5px;font-weight:600;vertical-align:middle;">{html.escape(lbl)}</span>'
        for a, lbl in used_accents
    )
    add_text("leg_r1", f'<div style="font-family:Inter,sans-serif;">{dots}</div>', 16, 10, INNER_W - 32, 26, "center", parent="legend")
    add_text(
        "leg_r2",
        '<div style="font-family:Inter,sans-serif;font-size:10px;color:#475569;">'
        '<b>Border Weight = Level:</b> <b>4.0px</b> Core Framework (L1) › <b>3.0px</b> Major Pillars (L2) › '
        '<b>2.4px</b> Keystones (L3) › <b>1.7px</b> Chapters &amp; Systems (L4) › <b>1.1px</b> Sub-Domains &amp; Branches (L5) '
        '&nbsp;|&nbsp; <b>Dashed</b> = Practice / Sub-Domain / Synthesis</div>',
        16, 40, INNER_W - 32, 24, "center", parent="legend",
    )

    sub_foot = spec.get("subtitle_footer", f"GURU KULA DESAM · BOOK {spec.get('book_key','')}")
    srcs = spec.get("sources", "Guru Kula Desam Classical Vedic & Tamil Corpus")
    add_text(
        "footer_left",
        f'<div style="font-family:Inter,sans-serif;font-size:9.8px;color:#475569;letter-spacing:0.04em;"><b style="color:#1e3a8a;">{html.escape(sub_foot)}</b> &nbsp;|&nbsp; Sources: {html.escape(srcs)}</div>',
        x=CONTENT_X + 6, y=footer_y, w=int(INNER_W * 0.72), h=26, align="left",
    )
    add_text(
        "footer_right",
        '<div style="font-family:Inter,sans-serif;font-size:9.8px;color:#64748b;letter-spacing:0.04em;text-align:right;"><b style="color:#1e3a8a;">GURU KULA DESAM · ILLUMINATED SCROLL ATLAS</b> &nbsp;·&nbsp; Editable .drawio</div>',
        x=CONTENT_X + int(INNER_W * 0.72), y=footer_y, w=int(INNER_W * 0.28) - 6, h=26, align="right",
    )

    out_drawio.parent.mkdir(parents=True, exist_ok=True)
    ET.indent(mxfile, space="  ")
    out_drawio.write_bytes(ET.tostring(mxfile, encoding="utf-8", xml_declaration=True))
    return out_drawio


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit("Usage: scroll_atlas_engine.py <spec.json> <out.drawio>")
    spec_data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    out = generate_scroll_atlas(spec_data, Path(sys.argv[2]))
    print(f"Generated {out}")
