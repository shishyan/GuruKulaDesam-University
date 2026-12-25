#!/usr/bin/env python3
"""
Generate 36 bespoke, colorful, modern, jewel-like SVG Recovery & Character Crest Badges
for Vedic Wisdom Academy by Guru Kula Desam (/assets/badges/<id>.svg).
Each badge has a distinct metallic-gold rim, multi-stop jewel gradient, glass sheen,
domain frame silhouette, and a custom symbolic center artwork representing recovery victory.
"""
import html
import json
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path("/home/shishyan/GitHub/GuruKulaDesam-University")
OUT_DIR = ROOT / "assets/badges"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# (frame_type, grad_start, grad_mid, grad_end, accent_light, center_svg_markup)
BADGE_DESIGNS = {
    "reduce-gaming-addiction": (
        "octagon", "#312E81", "#4F46E5", "#7C3AED", "#E0E7FF",
        '''<circle cx="80" cy="78" r="24" fill="none" stroke="#FDE68A" stroke-width="3.2"/>
           <path d="M52 78 Q80 50 108 78 Q80 106 52 78 Z" fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" stroke-width="2.6"/>
           <circle cx="80" cy="78" r="10" fill="#FDE68A"/>
           <circle cx="80" cy="78" r="4.5" fill="#312E81"/>
           <path d="M56 106 L70 96 M104 106 L90 96" stroke="#A5B4FC" stroke-width="2.6" stroke-linecap="round"/>'''
    ),
    "physical-social-interest": (
        "sunburst", "#065F46", "#059669", "#10B981", "#D1FAE5",
        '''<circle cx="80" cy="58" r="13" fill="#FDE68A"/>
           <path d="M80 39 V43 M62 58 H66 M94 58 H98 M67 45 L70 48 M93 45 L90 48" stroke="#FDE68A" stroke-width="2.4" stroke-linecap="round"/>
           <path d="M44 104 L68 72 L84 90 L96 76 L116 104 Z" fill="rgba(255,255,255,0.24)" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round"/>
           <path d="M54 104 Q80 94 106 104" fill="none" stroke="#FDE68A" stroke-width="2.6" stroke-linecap="round"/>'''
    ),
    "learn-and-earn-respect": (
        "shield", "#881337", "#BE123C", "#F43F5E", "#FFE4E6",
        '''<path d="M58 64 L66 48 L80 58 L94 48 L102 64 Z" fill="#FDE68A" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>
           <path d="M80 104 C68 96 64 82 72 70 L80 84 L88 70 C96 82 92 96 80 104 Z" fill="#FFFFFF" opacity="0.92"/>
           <path d="M80 70 V104" stroke="#BE123C" stroke-width="2"/>'''
    ),
    "learn-golden-virtues": (
        "lotus", "#92400E", "#D97706", "#F59E0B", "#FEF3C7",
        '''<path d="M80 106 C56 90 48 74 56 60 C63 49 75 54 80 63 C85 54 97 49 104 60 C112 74 104 90 80 106 Z" fill="#FDE68A" stroke="#FFFFFF" stroke-width="2.5"/>
           <path d="M80 68 L83 76 L92 76 L85 81 L87 90 L80 85 L73 90 L75 81 L68 76 L77 76 Z" fill="#92400E"/>'''
    ),
    "learn-sacred-mantras": (
        "lotus", "#4C1D95", "#7C3AED", "#A855F7", "#F3E8FF",
        '''<circle cx="80" cy="80" r="30" fill="none" stroke="rgba(253,230,138,0.45)" stroke-width="2" stroke-dasharray="5 4"/>
           <circle cx="80" cy="80" r="20" fill="none" stroke="#FDE68A" stroke-width="2.4"/>
           <circle cx="80" cy="80" r="9" fill="#FFFFFF"/>
           <path d="M46 80 Q54 64 60 80 Q66 96 72 80 M88 80 Q94 64 100 80 Q106 96 114 80" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>'''
    ),
    "anger-reset-calmness": (
        "circle", "#075985", "#0284C7", "#38BDF8", "#E0F2FE",
        '''<path d="M80 50 C88 64 96 74 80 86 C64 74 72 64 80 50 Z" fill="#FFFFFF"/>
           <path d="M80 86 C64 82 54 74 56 64 C66 66 74 74 80 86 Z M80 86 C96 82 106 74 104 64 C94 66 86 74 80 86 Z" fill="#FDE68A" opacity="0.92"/>
           <path d="M48 96 Q64 90 80 96 Q96 102 112 96 M54 105 Q68 100 80 105 Q92 110 106 105" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>'''
    ),
    "study-focus-discipline": (
        "octagon", "#115E59", "#0F766E", "#14B8A6", "#CCFBF1",
        '''<path d="M80 44 C90 58 92 68 80 78 C68 68 70 58 80 44 Z" fill="#FDE68A" stroke="#FFFFFF" stroke-width="2"/>
           <path d="M80 55 C84 62 84 67 80 73 C76 67 76 62 80 55 Z" fill="#FFFFFF"/>
           <path d="M54 84 H106 L96 98 H64 Z" fill="rgba(255,255,255,0.28)" stroke="#FDE68A" stroke-width="2.4" stroke-linejoin="round"/>
           <line x1="62" y1="104" x2="98" y2="104" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>'''
    ),
    "gratitude-over-entitlement": (
        "sunburst", "#78350F", "#B45309", "#F59E0B", "#FEF3C7",
        '''<path d="M52 78 C52 98 64 106 80 106 C96 106 108 98 108 78 Z" fill="#FDE68A" stroke="#FFFFFF" stroke-width="2.4"/>
           <path d="M62 72 Q68 54 80 50 Q92 54 98 72" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
           <circle cx="80" cy="60" r="6" fill="#FFFFFF"/>
           <circle cx="67" cy="67" r="4" fill="#FEF3C7"/>
           <circle cx="93" cy="67" r="4" fill="#FEF3C7"/>'''
    ),
    "peer-pressure-courage": (
        "shield", "#312E81", "#4338CA", "#6366F1", "#E0E7FF",
        '''<circle cx="80" cy="80" r="27" fill="none" stroke="#FFFFFF" stroke-width="2.4"/>
           <polygon points="80,48 88,80 80,112 72,80" fill="#FDE68A"/>
           <polygon points="80,48 88,80 80,80" fill="#FFFFFF"/>
           <circle cx="80" cy="80" r="5" fill="#312E81" stroke="#FFFFFF" stroke-width="2"/>'''
    ),
    "diaspora-cultural-pride": (
        "lotus", "#7C2D12", "#C2410C", "#F97316", "#FFEDD5",
        '''<polygon points="80,44 96,76 64,76" fill="#FDE68A" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>
           <rect x="60" y="76" width="40" height="12" rx="2" fill="#FFFFFF" opacity="0.9"/>
           <path d="M66 90 Q66 104 52 108 M80 90 V109 M94 90 Q94 104 108 108" fill="none" stroke="#FDE68A" stroke-width="2.6" stroke-linecap="round"/>'''
    ),
    "karma-accountability": (
        "octagon", "#1E3A8A", "#1D4ED8", "#3B82F6", "#DBEAFE",
        '''<line x1="80" y1="48" x2="80" y2="106" stroke="#FDE68A" stroke-width="3" stroke-linecap="round"/>
           <line x1="52" y1="62" x2="108" y2="62" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
           <path d="M52 62 L44 82 H60 Z M108 62 L100 82 H116 Z" fill="rgba(255,255,255,0.22)" stroke="#FDE68A" stroke-width="2.2" stroke-linejoin="round"/>
           <line x1="66" y1="106" x2="94" y2="106" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>'''
    ),
    "sleep-morning-acara": (
        "sunburst", "#9A3412", "#EA580C", "#FB923C", "#FFEDD5",
        '''<path d="M46 92 H114" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
           <path d="M58 92 A22 22 0 0 1 102 92 Z" fill="#FDE68A"/>
           <path d="M80 48 V58 M58 58 L65 65 M102 58 L95 65 M48 76 H56 M104 76 H112" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
           <path d="M64 102 Q80 97 96 102" fill="none" stroke="#FDE68A" stroke-width="2.4" stroke-linecap="round"/>'''
    ),
    "sibling-family-teamwork": (
        "shield", "#831843", "#DB2777", "#F472B6", "#FCE7F3",
        '''<path d="M48 64 L80 46 L112 64 Z" fill="#FDE68A" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round"/>
           <rect x="56" y="68" width="10" height="32" rx="3" fill="#FFFFFF"/>
           <rect x="75" y="68" width="10" height="32" rx="3" fill="#FDE68A"/>
           <rect x="94" y="68" width="10" height="32" rx="3" fill="#FFFFFF"/>
           <line x1="48" y1="104" x2="112" y2="104" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>'''
    ),
    "overcome-exam-anxiety": (
        "circle", "#164E63", "#0891B2", "#22D3EE", "#CFFAFE",
        '''<polygon points="80,46 108,80 80,114 52,80" fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" stroke-width="2.6"/>
           <polygon points="80,58 96,80 80,102 64,80" fill="#FDE68A"/>
           <circle cx="80" cy="80" r="6" fill="#164E63"/>'''
    ),
    "mindful-money-stewardship": (
        "octagon", "#14532D", "#15803D", "#22C55E", "#DCFCE7",
        '''<circle cx="80" cy="88" r="18" fill="#FDE68A" stroke="#FFFFFF" stroke-width="2.4"/>
           <path d="M80 70 C80 54 96 46 102 48 C98 62 90 68 80 70 Z" fill="#FFFFFF"/>
           <path d="M80 70 C80 56 64 50 58 52 C62 64 70 68 80 70 Z" fill="#BBF7D0"/>
           <circle cx="80" cy="88" r="7" fill="none" stroke="#14532D" stroke-width="2.4"/>'''
    ),
    "compassionate-speech-listening": (
        "lotus", "#581C87", "#9333EA", "#C084FC", "#F3E8FF",
        '''<path d="M52 72 C52 58 64 52 80 52 C96 52 108 58 108 72 C108 86 96 92 82 92 L66 104 L68 91 C58 88 52 81 52 72 Z" fill="rgba(255,255,255,0.2)" stroke="#FFFFFF" stroke-width="2.5"/>
           <path d="M80 61 C86 68 88 76 80 83 C72 76 74 68 80 61 Z" fill="#FDE68A"/>
           <path d="M80 83 C71 80 66 74 67 68 C73 70 77 75 80 83 Z M80 83 C89 80 94 74 93 68 C87 70 83 75 80 83 Z" fill="#FFFFFF"/>'''
    ),
    "cosmos-nature-wonder": (
        "sunburst", "#0C4A6E", "#0369A1", "#0EA5E9", "#E0F2FE",
        '''<circle cx="80" cy="80" r="24" fill="none" stroke="#FDE68A" stroke-width="2.2" stroke-dasharray="4 4"/>
           <path d="M80 48 L86 72 L110 78 L86 84 L80 108 L74 84 L50 78 L74 72 Z" fill="#FFFFFF"/>
           <circle cx="80" cy="78" r="7" fill="#FDE68A"/>'''
    ),
    "guru-mentor-coachability": (
        "lotus", "#3B0764", "#6D28D9", "#8B5CF6", "#EDE9FE",
        '''<path d="M64 52 C70 62 70 70 64 76 C58 70 58 62 64 52 Z" fill="#FDE68A"/>
           <path d="M96 52 C102 62 102 70 96 76 C90 70 90 62 96 52 Z" fill="#FFFFFF"/>
           <path d="M50 82 H78 L72 94 H56 Z M82 82 H110 L104 94 H88 Z" fill="rgba(255,255,255,0.26)" stroke="#FDE68A" stroke-width="2.2" stroke-linejoin="round"/>
           <path d="M70 64 Q80 58 90 64" fill="none" stroke="#FDE68A" stroke-width="2.2" stroke-dasharray="3 3"/>'''
    ),
    "teen-purpose-identity": (
        "diamond", "#1E1B4B", "#312E81", "#4F46E5", "#E0E7FF",
        '''<path d="M52 108 L74 62 H86 L108 108 Z" fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" stroke-width="2.2"/>
           <line x1="80" y1="68" x2="80" y2="104" stroke="#FDE68A" stroke-width="2.6" stroke-dasharray="5 4"/>
           <path d="M80 38 L84 48 L94 50 L84 54 L80 64 L76 54 L66 50 L76 48 Z" fill="#FDE68A"/>'''
    ),
    "mindful-vedic-parenting": (
        "sunburst", "#4C0519", "#9F1239", "#E11D48", "#FFE4E6",
        '''<path d="M48 76 C48 56 64 46 80 46 C96 46 112 56 112 76 Z" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" stroke-width="2.4"/>
           <path d="M80 64 C86 74 88 80 80 88 C72 80 74 74 80 64 Z" fill="#FDE68A"/>
           <path d="M62 92 H98 L92 104 H68 Z" fill="#FFFFFF" opacity="0.92"/>'''
    ),
    # === 16 NEW LIFE-COACHING, ADDICTION RECOVERY, PARENTS & BUSINESSMEN BADGES ===
    "social-media-short-video-addiction": (
        "octagon", "#1E1B4B", "#4F46E5", "#6366F1", "#E0E7FF",
        '''<rect x="58" y="48" width="44" height="62" rx="8" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2.4" stroke-dasharray="5 4"/>
           <path d="M48 102 L112 54" stroke="#FDE68A" stroke-width="3.2" stroke-linecap="round"/>
           <circle cx="80" cy="78" r="14" fill="#FDE68A"/>
           <path d="M74 78 L78 82 L87 72" fill="none" stroke="#1E1B4B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'''
    ),
    "vaping-smoking-substance-recovery": (
        "shield", "#881337", "#BE123C", "#FB7185", "#FFE4E6",
        '''<path d="M80 50 V84" stroke="#FDE68A" stroke-width="3" stroke-linecap="round"/>
           <path d="M78 60 C60 54 48 68 52 88 C55 98 68 100 76 90 Z" fill="#FFFFFF" opacity="0.92"/>
           <path d="M82 60 C100 54 112 68 108 88 C105 98 92 100 84 90 Z" fill="#FDE68A"/>
           <path d="M68 44 Q80 38 92 44" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>'''
    ),
    "pornography-lust-brahmacharya": (
        "diamond", "#4C1D95", "#7C3AED", "#A855F7", "#F3E8FF",
        '''<path d="M80 44 L106 66 L96 106 L80 114 L64 106 L54 66 Z" fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round"/>
           <path d="M80 56 C90 70 92 82 80 96 C68 82 70 70 80 56 Z" fill="#FDE68A"/>
           <path d="M80 67 C85 75 85 82 80 89 C75 82 75 75 80 67 Z" fill="#FFFFFF"/>'''
    ),
    "junk-food-sugar-night-bingeing": (
        "lotus", "#065F46", "#059669", "#34D399", "#D1FAE5",
        '''<path d="M80 46 C96 58 104 78 80 106 C56 78 64 58 80 46 Z" fill="#FDE68A" stroke="#FFFFFF" stroke-width="2.4"/>
           <line x1="80" y1="54" x2="80" y2="104" stroke="#065F46" stroke-width="2.4"/>
           <path d="M80 72 L91 65 M80 84 L69 77" stroke="#065F46" stroke-width="2.2" stroke-linecap="round"/>'''
    ),
    "online-gambling-betting-lootboxes": (
        "octagon", "#78350F", "#B45309", "#F59E0B", "#FEF3C7",
        '''<path d="M52 104 H70 V90 H84 V76 H98 V62 H110" fill="none" stroke="#FDE68A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
           <path d="M98 52 L110 52 L110 64" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
           <circle cx="64" cy="64" r="10" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" stroke-width="2"/>
           <path d="M60 64 L63 67 L69 61" fill="none" stroke="#FDE68A" stroke-width="2.4" stroke-linecap="round"/>'''
    ),
    "toxic-validation-fomo-comparison": (
        "circle", "#075985", "#0284C7", "#38BDF8", "#E0F2FE",
        '''<polygon points="80,46 98,68 80,110 62,68" fill="#FFFFFF" opacity="0.92"/>
           <polygon points="80,46 98,68 80,74 62,68" fill="#FDE68A"/>
           <path d="M50 56 L58 62 M110 56 L102 62 M48 80 H56 M104 80 H112" stroke="#FDE68A" stroke-width="2.4" stroke-linecap="round"/>'''
    ),
    "chronic-lying-secrecy-double-life": (
        "diamond", "#115E59", "#0F766E", "#2DD4BF", "#CCFBF1",
        '''<polygon points="80,46 112,102 48,102" fill="rgba(255,255,255,0.2)" stroke="#FFFFFF" stroke-width="2.6" stroke-linejoin="round"/>
           <polygon points="80,62 98,94 62,94" fill="#FDE68A"/>
           <line x1="42" y1="80" x2="66" y2="80" stroke="#FFFFFF" stroke-width="2.6"/>
           <line x1="94" y1="74" x2="118" y2="66" stroke="#FDE68A" stroke-width="2.4"/>
           <line x1="96" y1="84" x2="118" y2="88" stroke="#FFFFFF" stroke-width="2.4"/>'''
    ),
    "loneliness-despair-spiritual-anchor": (
        "lotus", "#4C0519", "#9F1239", "#F43F5E", "#FFE4E6",
        '''<path d="M80 40 L94 62 H66 Z" fill="#FDE68A" opacity="0.5"/>
           <rect x="66" y="62" width="28" height="36" rx="8" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" stroke-width="2.5"/>
           <path d="M80 68 C86 76 86 82 80 89 C74 82 74 76 80 68 Z" fill="#FDE68A"/>
           <path d="M72 62 C72 52 88 52 88 62" fill="none" stroke="#FDE68A" stroke-width="2.4"/>
           <line x1="62" y1="104" x2="98" y2="104" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>'''
    ),
    "entrepreneur-stress-ethical-wealth": (
        "shield", "#14532D", "#15803D", "#10B981", "#DCFCE7",
        '''<circle cx="80" cy="86" r="20" fill="none" stroke="#FDE68A" stroke-width="3"/>
           <circle cx="80" cy="86" r="6" fill="#FFFFFF"/>
           <path d="M80 66 V106 M60 86 H100 M66 72 L94 100 M94 72 L66 100" stroke="#FDE68A" stroke-width="1.8"/>
           <polygon points="80,42 92,62 68,62" fill="#FFFFFF"/>'''
    ),
    "workaholism-family-neglect": (
        "sunburst", "#9A3412", "#EA580C", "#F59E0B", "#FFEDD5",
        '''<path d="M48 76 L80 48 L112 76" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
           <path d="M56 76 V104 H104 V76" fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" stroke-width="2.6"/>
           <path d="M72 104 V84 A8 8 0 0 1 88 84 V104 Z" fill="#FDE68A"/>'''
    ),
    "marital-harmony-ego-dissolution": (
        "lotus", "#831843", "#DB2777", "#EC4899", "#FCE7F3",
        '''<circle cx="68" cy="78" r="18" fill="none" stroke="#FFFFFF" stroke-width="3"/>
           <circle cx="92" cy="78" r="18" fill="none" stroke="#FDE68A" stroke-width="3"/>
           <path d="M80 65 C86 73 86 83 80 91 C74 83 74 73 80 65 Z" fill="#FDE68A"/>'''
    ),
    "parental-burnout-anger-guilt": (
        "circle", "#164E63", "#0891B2", "#38BDF8", "#CFFAFE",
        '''<path d="M52 74 Q66 54 80 68 Q94 54 108 74 Q94 72 80 86 Q66 72 52 74 Z" fill="#FFFFFF"/>
           <circle cx="80" cy="60" r="6" fill="#FDE68A"/>
           <path d="M50 96 Q65 90 80 96 Q95 102 110 96" fill="none" stroke="#FDE68A" stroke-width="2.6" stroke-linecap="round"/>'''
    ),
    "debt-greed-financial-peace": (
        "sunburst", "#92400E", "#D97706", "#FBBF24", "#FEF3C7",
        '''<path d="M80 54 C90 66 94 78 80 90 C66 78 70 66 80 54 Z" fill="#FFFFFF"/>
           <path d="M80 90 C62 86 52 76 54 66 C66 68 74 78 80 90 Z M80 90 C98 86 108 76 106 66 C94 68 86 78 80 90 Z" fill="#FDE68A"/>
           <line x1="50" y1="100" x2="110" y2="100" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>'''
    ),
    "alcohol-coping-adult-habits": (
        "octagon", "#3B0764", "#6D28D9", "#A855F7", "#EDE9FE",
        '''<path d="M80 44 L86 68 L110 74 L86 80 L80 104 L74 80 L50 74 L74 68 Z" fill="#FDE68A"/>
           <circle cx="80" cy="74" r="9" fill="#FFFFFF"/>
           <circle cx="80" cy="74" r="4" fill="#6D28D9"/>'''
    ),
    "leadership-ego-betrayal-calm": (
        "shield", "#0F172A", "#1E1B4B", "#4338CA", "#E0E7FF",
        '''<path d="M54 98 V64 H64 V72 H74 V56 H86 V72 H96 V64 H106 V98 Z" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round"/>
           <path d="M74 98 V82 A6 6 0 0 1 86 82 V98 Z" fill="#FDE68A"/>
           <line x1="48" y1="104" x2="112" y2="104" stroke="#FDE68A" stroke-width="2.8" stroke-linecap="round"/>'''
    ),
    "midlife-emptiness-higher-purpose": (
        "sunburst", "#7C2D12", "#C2410C", "#F59E0B", "#FFEDD5",
        '''<circle cx="80" cy="60" r="14" fill="#FDE68A"/>
           <path d="M80 38 V44 M58 60 H64 M96 60 H102 M64 46 L68 50 M96 46 L92 50" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
           <path d="M56 108 L74 74 H86 L104 108 Z" fill="rgba(255,255,255,0.26)" stroke="#FFFFFF" stroke-width="2.2"/>
           <line x1="80" y1="78" x2="80" y2="104" stroke="#FDE68A" stroke-width="2.6" stroke-dasharray="4 4"/>'''
    ),
    # === 4 FAMILY LIFE COUNSELING BADGES (#37-40) ===
    "inlaws-extended-family-grace": (
        "lotus", "#831843", "#BE185D", "#F472B6", "#FDF2F8",
        '''<circle cx="80" cy="62" r="12" fill="#FDE68A"/>
           <circle cx="58" cy="88" r="12" fill="#FFFFFF" opacity="0.92"/>
           <circle cx="102" cy="88" r="12" fill="#FFFFFF" opacity="0.92"/>
           <path d="M80 74 L58 76 M80 74 L102 76 M70 88 H90" stroke="#FDE68A" stroke-width="2.8" stroke-linecap="round"/>'''
    ),
    "bridging-teen-parent-generation-gap": (
        "circle", "#075985", "#0284C7", "#38BDF8", "#F0F9FF",
        '''<path d="M44 92 Q80 54 116 92" fill="none" stroke="#FDE68A" stroke-width="4" stroke-linecap="round"/>
           <path d="M48 92 H112" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
           <line x1="64" y1="76" x2="64" y2="92" stroke="#FFFFFF" stroke-width="2.2"/>
           <line x1="80" y1="70" x2="80" y2="92" stroke="#FFFFFF" stroke-width="2.2"/>
           <line x1="96" y1="76" x2="96" y2="92" stroke="#FFFFFF" stroke-width="2.2"/>
           <circle cx="80" cy="54" r="6" fill="#FFFFFF"/>'''
    ),
    "elderly-parent-care-pithru-seva": (
        "sunburst", "#78350F", "#B45309", "#F59E0B", "#FFFBEB",
        '''<path d="M80 46 C64 56 54 72 58 92 C66 86 73 84 80 84 C87 84 94 86 102 92 C106 72 96 56 80 46 Z" fill="rgba(255,255,255,0.22)" stroke="#FFFFFF" stroke-width="2.4"/>
           <path d="M80 56 C86 64 88 72 80 80 C72 72 74 64 80 56 Z" fill="#FDE68A"/>
           <path d="M56 98 Q80 108 104 98" fill="none" stroke="#FDE68A" stroke-width="3" stroke-linecap="round"/>'''
    ),
    "family-grief-crisis-resilience": (
        "lotus", "#3B0764", "#6D28D9", "#A855F7", "#F5F3FF",
        '''<path d="M48 82 C48 60 64 48 80 48 C96 48 112 60 112 82" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>
           <path d="M80 56 C88 68 90 78 80 90 C70 78 72 68 80 56 Z" fill="#FDE68A"/>
           <path d="M64 96 H96" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>
           <circle cx="80" cy="42" r="4.5" fill="#FDE68A"/>'''
    ),
}

def frame_path(ftype: str):
    if ftype == "shield":
        return (
            '<path d="M80 10 L138 30 V82 C138 118 112 140 80 150 C48 140 22 118 22 82 V30 Z" fill="url(#bg)" stroke="url(#gold)" stroke-width="5"/>'
            '<path d="M80 18 L130 35 V81 C130 112 108 131 80 140 C52 131 30 112 30 81 V35 Z" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.6"/>'
        )
    if ftype == "octagon":
        return (
            '<polygon points="52,12 108,12 148,52 148,108 108,148 52,148 12,108 12,52" fill="url(#bg)" stroke="url(#gold)" stroke-width="5" stroke-linejoin="round"/>'
            '<polygon points="55,20 105,20 140,55 140,105 105,140 55,140 20,105 20,55" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.6" stroke-linejoin="round"/>'
        )
    if ftype == "diamond":
        return (
            '<polygon points="80,8 148,52 130,136 80,152 30,136 12,52" fill="url(#bg)" stroke="url(#gold)" stroke-width="5" stroke-linejoin="round"/>'
            '<polygon points="80,17 139,55 123,129 80,143 37,129 21,55" fill="none" stroke="rgba(255,255,255,0.38)" stroke-width="1.6" stroke-linejoin="round"/>'
        )
    if ftype == "lotus":
        return (
            '<circle cx="80" cy="80" r="68" fill="url(#bg)" stroke="url(#gold)" stroke-width="5"/>'
            '<circle cx="80" cy="80" r="60" fill="none" stroke="rgba(253,230,138,0.55)" stroke-width="2" stroke-dasharray="6 4"/>'
            '<circle cx="80" cy="80" r="53" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="1.4"/>'
        )
    if ftype == "sunburst":
        return (
            '<polygon points="80,8 96,20 116,16 124,36 144,44 140,64 152,80 140,96 144,116 124,124 116,144 96,140 80,152 64,140 44,144 36,124 16,116 20,96 8,80 20,64 16,44 36,36 44,16 64,20" fill="url(#gold)"/>'
            '<circle cx="80" cy="80" r="61" fill="url(#bg)" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>'
        )
    return (
        '<circle cx="80" cy="80" r="68" fill="url(#bg)" stroke="url(#gold)" stroke-width="5.5"/>'
        '<circle cx="80" cy="80" r="59" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="1.8"/>'
    )

def main():
    courses = json.loads((ROOT / "data/character_courses.json").read_text(encoding="utf-8"))["courses"]
    for c in courses:
        cid = c["id"]
        ftype, g1, g2, g3, accent, center = BADGE_DESIGNS[cid]
        svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" role="img" aria-label="{html.escape(c["badge_en"], quote=True)}">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="{g1}"/>
      <stop offset="52%" stop-color="{g2}"/>
      <stop offset="100%" stop-color="{g3}"/>
    </linearGradient>
    <linearGradient id="gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FEF3C7"/>
      <stop offset="38%" stop-color="#F59E0B"/>
      <stop offset="72%" stop-color="#D97706"/>
      <stop offset="100%" stop-color="#FDE68A"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#FFFFFF" stop-opacity="0.04"/>
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
  </defs>
  {frame_path(ftype)}
  <ellipse cx="80" cy="48" rx="46" ry="26" fill="url(#sheen)"/>
  <g>{center}</g>
  <rect x="44" y="118" width="72" height="16" rx="8" fill="rgba(15,23,42,0.58)" stroke="#FDE68A" stroke-width="1.2"/>
  <text x="80" y="129.5" text-anchor="middle" font-family="Plus Jakarta Sans, Inter, sans-serif" font-size="8.5" font-weight="800" letter-spacing="0.8" fill="#FEF3C7">RECOVERY #{c["num"]:02d}</text>
</svg>
'''
        (OUT_DIR / f"{cid}.svg").write_text(svg, encoding="utf-8")
        ET.fromstring(svg)  # strict XML validation!
    print(f"SUCCESS: Generated & XML-validated {len(courses)} bespoke colorful SVG recovery badges in assets/badges/")

if __name__ == "__main__":
    main()
