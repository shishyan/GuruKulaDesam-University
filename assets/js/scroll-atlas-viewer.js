/* Guru Kula Desam — Live 4-Language Vector Illuminated Scroll Atlas + 70% Infinite-Zoom/Pan Lightbox (v12.0)
 * - Renders exact Illuminated Scroll Atlas (natural walnut/parchment rolled edges, pure white canvas,
 *   subtle azure/indigo Bhu-Mandala astrolabe & twin compass roses, top-right visual artwork,
 *   color-complementary solid & dashed borders, 5-tier hierarchical border thickness, small bottom metadata)
 *   as 100% pure crisp inline Vector SVG.
 * - Live-updates instantaneously on EN | தமிழ் | हिन्दी | తెలుగు language changes (vwa:lang-changed).
 * - Click any atlas -> centered 70% screen popup (70vw x 70vh) with silky drag-to-pan, pinch-to-zoom,
 *   cursor-centered infinite wheel zoom (unbounded vector sharpness!), Fit/100%/+/- controls, and inline lang toggle.
 */
(function () {
  "use strict";

  const VALID_LANGS = ["en", "ta", "hi", "te"];
  const ACCENTS = {
    indigo:  { stroke: "#4f46e5", badge_bg: "#e0e7ff", badge_fg: "#312e81", tint: "#f5f7ff" },
    purple:  { stroke: "#7c3aed", badge_bg: "#ede9fe", badge_fg: "#4c1d95", tint: "#faf5ff" },
    cobalt:  { stroke: "#2563eb", badge_bg: "#dbeafe", badge_fg: "#1e3a8a", tint: "#f0f7ff" },
    sky:     { stroke: "#0284c7", badge_bg: "#e0f2fe", badge_fg: "#0c4a6e", tint: "#f0f9ff" },
    teal:    { stroke: "#0d9488", badge_bg: "#ccfbf1", badge_fg: "#134e4a", tint: "#f0fdfa" },
    emerald: { stroke: "#059669", badge_bg: "#d1fae5", badge_fg: "#065f46", tint: "#ecfdf5" },
    crimson: { stroke: "#e11d48", badge_bg: "#ffe4e6", badge_fg: "#881337", tint: "#fff1f2" },
    magenta: { stroke: "#c026d3", badge_bg: "#fae8ff", badge_fg: "#701a75", tint: "#fdf4ff" },
    gold:    { stroke: "#d97706", badge_bg: "#fef3c7", badge_fg: "#78350f", tint: "#fffdf0" },
    solar:   { stroke: "#ea580c", badge_bg: "#ffedd5", badge_fg: "#7c2d12", tint: "#fff7ed" },
    slate:   { stroke: "#475569", badge_bg: "#f1f5f9", badge_fg: "#1e293b", tint: "#f8fafc" },
  };
  const LEVEL_SW = { 1: 4.0, 2: 3.0, 3: 2.4, 4: 1.7, 5: 1.1 };

  const UI_STRINGS = {
    en: {
      levelLegend: "Border Weight = Level: 4.0px Core (L1) › 3.0px Major Pillars (L2) › 2.4px Keystones (L3) › 1.7px Chapters (L4) › 1.1px Sub-Domains (L5)  |  Dashed = Practice / Sub-Domain / Synthesis",
      brandFoot: "GURU KULA DESAM · ILLUMINATED SCROLL ATLAS · Interactive Vector Edition",
      sources: "Sources",
      clickHint: "Click to open 70% popup · Infinite zoom & pan",
      fit: "Fit",
      reset: "100%",
      close: "Close",
      dragHint: "Scroll to zoom infinitely · Drag to move · Double-click to zoom in",
      coreRole: "Level 1 Core Framework",
      synthRole: "Synthesis & Living Mastery",
      domainSuffix: "Domain",
    },
    ta: {
      levelLegend: "எல்லைத் தடிமன் = நிலை: 4.0px மூலம் (L1) › 3.0px தூண்கள் (L2) › 2.4px முக்கியம் (L3) › 1.7px இயல்கள் (L4) › 1.1px பயிற்சி/கிளை (L5)  |  விட்டுவிட்டு = பயிற்சி / தொகுப்பு",
      brandFoot: "குரு குல தேசம் · காட்சி ஓலைச்சுவடி வரைபடம் · ஊடாடும் வெக்டர் பதிப்பு",
      sources: "மூல நூல்கள்",
      clickHint: "கிளிக் செய்க · 70% பெரிதாக்க & நகர்வு சாளரம்",
      fit: "பொருத்து",
      reset: "100%",
      close: "மூடு",
      dragHint: "சுழற்றி எல்லையின்றி பெரிதாக்குக · இழுத்து நகர்த்துக · இருமுறை கிளிக் செய்து பெரிதாக்குக",
      coreRole: "நிலை 1 மூலக் கட்டமைப்பு",
      synthRole: "வாழ்வியல் ஒருங்கிணைப்பு",
      domainSuffix: "பிரிவு",
    },
    hi: {
      levelLegend: "सीमा मोटाई = स्तर: 4.0px मूल (L1) › 3.0px प्रमुख स्तंभ (L2) › 2.4px आधारशिला (L3) › 1.7px अध्याय (L4) › 1.1px अभ्यास/शाखा (L5)  |  डैश = अभ्यास / समन्वय",
      brandFoot: "गुरु कुल देशम · सचित्र स्क्रॉल एटलस · इंटरैक्टिव वेक्टर संस्करण",
      sources: "मूल स्रोत",
      clickHint: "क्लिक करें · 70% अनंत ज़ूम व ड्रैग पॉपअप",
      fit: "फ़िट",
      reset: "100%",
      close: "बंद करें",
      dragHint: "अनंत ज़ूम के लिए स्क्रॉल करें · खिसकाने के लिए खींचें · ज़ूम के लिए डबल-क्लिक करें",
      coreRole: "स्तर 1 मूल संरचना",
      synthRole: "व्यावहारिक समन्वय",
      domainSuffix: "क्षेत्र",
    },
    te: {
      levelLegend: "సరిహద్దు మందం = స్థాయి: 4.0px మూలం (L1) › 3.0px ప్రధాన స్తంభాలు (L2) › 2.4px మూలస్తంభం (L3) › 1.7px అధ్యాయాలు (L4) › 1.1px అభ్యాసం/శాఖ (L5)  |  గీతలు = అభ్యాసం / సమన్వయం",
      brandFoot: "గురు కుల దేశం · సచిత్ర స్క్రోల్ అట్లాస్ · ఇంటరాక్టివ్ వెక్టర్ ఎడిషన్",
      sources: "మూల గ్రంథాలు",
      clickHint: "క్లిక్ చేయండి · 70% అనంత జూమ్ & కదలిక పాప్‌అప్",
      fit: "ఫిట్",
      reset: "100%",
      close: "మూసివేయి",
      dragHint: "అనంత జూమ్ కోసం స్క్రోల్ చేయండి · కదపడానికి లాగండి · జూమ్ కోసం డబుల్-క్లిక్ చేయండి",
      coreRole: "స్థాయి 1 మూల చట్రం",
      synthRole: "జీవన సమన్వయం",
      domainSuffix: "విభాగం",
    },
  };

  const SPEC_CACHE = new Map();
  let UID_SEQ = 0;

  function getLang() {
    const l = (document.documentElement.dataset.lang || "en").toLowerCase();
    return VALID_LANGS.indexOf(l) >= 0 ? l : "en";
  }

  function getRoot() {
    return (window.VWA_ROOT || window.GKD_PORTAL_BASE || ".").replace(/\/+$/, "");
  }

  function fontForLang(lang) {
    if (lang === "ta") return "'Noto Sans Tamil','Anek Tamil','Inter',sans-serif";
    if (lang === "hi") return "'Noto Sans Devanagari','Inter',sans-serif";
    if (lang === "te") return "'Noto Sans Telugu','Inter',sans-serif";
    return "'Inter','Noto Sans Tamil','Noto Sans Devanagari','Noto Sans Telugu',sans-serif";
  }

  function displayFontForLang(lang) {
    if (lang === "ta") return "'Noto Serif Tamil','Noto Sans Tamil','Inter',serif";
    if (lang === "hi") return "'Noto Serif Devanagari','Noto Sans Devanagari','Inter',serif";
    if (lang === "te") return "'Noto Serif Telugu','Noto Sans Telugu','Inter',serif";
    return "'Cinzel','Inter',serif";
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pick(obj, field, lang) {
    if (!obj) return "";
    const v = obj[field];
    if (v && typeof v === "object" && !Array.isArray(v)) {
      return v[lang] || v.en || "";
    }
    if (lang !== "en") {
      const loc = obj[field + "_" + lang];
      if (loc) return loc;
    }
    return v || "";
  }

  function pickLines(obj, lang) {
    if (!obj) return [];
    const v = obj.lines;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      return v[lang] || v.en || [];
    }
    if (lang !== "en" && Array.isArray(obj["lines_" + lang])) {
      return obj["lines_" + lang];
    }
    return Array.isArray(v) ? v : [];
  }

  async function loadSpec(specId) {
    if (SPEC_CACHE.has(specId)) return SPEC_CACHE.get(specId);
    const root = getRoot();
    const p = (async () => {
      // Try 4-language i18n spec first, fallback to base English spec
      const urls = [
        `${root}/data/diagrams_i18n/${encodeURIComponent(specId)}.json?v=12.1`,
        `${root}/data/diagrams/${encodeURIComponent(specId)}.json?v=12.1`,
      ];
      for (const u of urls) {
        try {
          const r = await fetch(u);
          if (r.ok) return await r.json();
        } catch {}
      }
      return null;
    })();
    SPEC_CACHE.set(specId, p);
    return p;
  }

  /* =====================================================================
     PURE VECTOR ILLUMINATED SCROLL ATLAS SVG RENDERER
     ===================================================================== */
  function lotusRing(cx, cy, rIn, rOut, petals, color, sw) {
    let out = "";
    const step = (2 * Math.PI) / petals;
    const half = step * 0.46;
    const rMid = rIn + (rOut - rIn) * 0.58;
    for (let i = 0; i < petals; i++) {
      const a = i * step - Math.PI / 2;
      const aL = a - half, aR = a + half;
      const x0 = cx + rIn * Math.cos(aL), y0 = cy + rIn * Math.sin(aL);
      const x1 = cx + rIn * Math.cos(aR), y1 = cy + rIn * Math.sin(aR);
      const xt = cx + rOut * Math.cos(a), yt = cy + rOut * Math.sin(a);
      const c1x = cx + rMid * Math.cos(aL + half * 0.16), c1y = cy + rMid * Math.sin(aL + half * 0.16);
      const c2x = cx + rMid * Math.cos(aR - half * 0.16), c2y = cy + rMid * Math.sin(aR - half * 0.16);
      out += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${xt.toFixed(1)} ${yt.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${color}" stroke-width="${sw}"/>`;
    }
    return out;
  }

  function celestialMandala(cx, cy, scale, opacity) {
    const indigo = "#4f46e5", teal = "#0d9488", gold = "#eab308";
    const radii = [60, 110, 175, 250, 345, 450, 560];
    let g = `<g opacity="${opacity}">`;
    radii.forEach((rr, idx) => {
      const r = rr * scale;
      const col = idx % 2 === 0 ? indigo : teal;
      const dash = idx % 2 === 1 ? ' stroke-dasharray="7 5"' : "";
      g += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${idx === 0 || idx === 3 || idx === 6 ? 1.4 : 0.9}"${dash}/>`;
      if (idx === 2 || idx === 4 || idx === 6) {
        g += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r + 8 * scale).toFixed(1)}" fill="none" stroke="${gold}" stroke-width="0.7"/>`;
      }
    });
    g += lotusRing(cx, cy, 60 * scale, 110 * scale, 8, indigo, 1.15);
    g += lotusRing(cx, cy, 175 * scale, 250 * scale, 16, teal, 1.0);
    g += lotusRing(cx, cy, 345 * scale, 450 * scale, 32, indigo, 0.85);
    for (let k = 0; k < 24; k++) {
      const a = k * ((2 * Math.PI) / 24);
      const r0 = (k % 2 === 0 ? 110 : 250) * scale;
      const r1 = (k % 3 === 0 ? 615 : 560) * scale;
      g += `<line x1="${(cx + r0 * Math.cos(a)).toFixed(1)}" y1="${(cy + r0 * Math.sin(a)).toFixed(1)}" x2="${(cx + r1 * Math.cos(a)).toFixed(1)}" y2="${(cy + r1 * Math.sin(a)).toFixed(1)}" stroke="${teal}" stroke-width="0.65"/>`;
    }
    return g + "</g>";
  }

  function wowCompass(cx, cy, r, opacity) {
    const blue = "#1d4ed8", cyan = "#0284c7", gold = "#d97706";
    let g = `<g opacity="${opacity}">`;
    g += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.80).toFixed(1)}" fill="none" stroke="${blue}" stroke-width="1.3"/>`;
    g += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.90).toFixed(1)}" fill="none" stroke="${gold}" stroke-width="0.9" stroke-dasharray="4 3"/>`;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 - Math.PI / 2;
      const len = k % 2 === 0 ? r : r * 0.72;
      const wA = k % 2 === 0 ? 0.22 : 0.16;
      const rB = r * 0.18;
      const tx = cx + len * Math.cos(a), ty = cy + len * Math.sin(a);
      const lx = cx + rB * Math.cos(a - wA), ly = cy + rB * Math.sin(a - wA);
      const rx = cx + rB * Math.cos(a + wA), ry = cy + rB * Math.sin(a + wA);
      g += `<polygon points="${cx.toFixed(1)},${cy.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)}" fill="${k % 2 === 0 ? blue : cyan}" stroke="${blue}" stroke-width="0.8"/>`;
      g += `<polygon points="${cx.toFixed(1)},${cy.toFixed(1)} ${tx.toFixed(1)},${ty.toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}" fill="#ffffff" stroke="${blue}" stroke-width="0.8"/>`;
    }
    g += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(r * 0.09).toFixed(1)}" fill="${gold}"/>`;
    const dirs = [["N", 0, -r - 10], ["E", r + 11, 4], ["S", 0, r + 15], ["W", -r - 13, 4]];
    dirs.forEach(([txt, dx, dy]) => {
      g += `<text x="${(cx + dx).toFixed(1)}" y="${(cy + dy).toFixed(1)}" text-anchor="middle" font-family="Inter,sans-serif" font-size="10" font-weight="800" fill="${blue}">${txt}</text>`;
    });
    return g + "</g>";
  }

  function indianTempleTopBarSvg(uid, x0, y0, w, h) {
    const yBot = y0 + h;
    let out = `<g id="${uid}_temple_topbar">`;
    out += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="6" fill="url(#${uid}_templeWash)"/>`;

    // Dravidian Gopuram / Vimana stepped tiers + Kalasham spires
    out += '<g opacity="0.16" fill="none" stroke="#1e3a8a" stroke-linejoin="round">';
    const gopurams = [[x0 + w * 0.14, 1.05], [x0 + w * 0.50, 1.24], [x0 + w * 0.86, 0.96]];
    const tierSpecs = [[118, 18], [94, 17], [72, 16], [50, 15]];
    gopurams.forEach(([gx, gs]) => {
      let cy = yBot - 14;
      tierSpecs.forEach(([tw, th]) => {
        const tws = tw * gs, ths = th * gs;
        out += `<rect x="${(gx - tws / 2).toFixed(1)}" y="${(cy - ths).toFixed(1)}" width="${tws.toFixed(1)}" height="${ths.toFixed(1)}" stroke-width="1.2"/>`;
        const nk = Math.max(3, Math.floor(tw / 22));
        const sk = tws / nk;
        for (let k = 0; k < nk; k++) {
          const kx = gx - tws / 2 + (k + 0.5) * sk;
          out += `<path d="M ${(kx - 5 * gs).toFixed(1)} ${(cy - ths).toFixed(1)} Q ${kx.toFixed(1)} ${(cy - ths - 6 * gs).toFixed(1)} ${(kx + 5 * gs).toFixed(1)} ${(cy - ths).toFixed(1)}" stroke-width="0.9"/>`;
        }
        cy -= ths;
      });
      const cw = 38 * gs, ch = 16 * gs;
      out += `<path d="M ${(gx - cw / 2).toFixed(1)} ${cy.toFixed(1)} Q ${(gx - cw * 0.42).toFixed(1)} ${(cy - ch).toFixed(1)} ${gx.toFixed(1)} ${(cy - ch * 1.1).toFixed(1)} Q ${(gx + cw * 0.42).toFixed(1)} ${(cy - ch).toFixed(1)} ${(gx + cw / 2).toFixed(1)} ${cy.toFixed(1)} Z" stroke-width="1.3" fill="#dbeafe" fill-opacity="0.35"/>`;
      [-11 * gs, 0, 11 * gs].forEach((dxk) => {
        const ky = cy - ch * 1.05;
        out += `<path d="M ${(gx + dxk).toFixed(1)} ${ky.toFixed(1)} L ${(gx + dxk).toFixed(1)} ${(ky - 11 * gs).toFixed(1)}" stroke="#d97706" stroke-width="1.5"/>`;
        out += `<circle cx="${(gx + dxk).toFixed(1)}" cy="${(ky - 5 * gs).toFixed(1)}" r="${(2.4 * gs).toFixed(1)}" fill="#d97706"/>`;
      });
    });
    out += "</g>";

    // Pillared Mandapam arcade + Pushpa-Potika lotus bracket corbels
    out += '<g opacity="0.18" fill="none">';
    const pitch = 160;
    for (let px = x0 + 36; px < x0 + w - 420; px += pitch) {
      out += `<line x1="${px.toFixed(1)}" y1="${y0 + 18}" x2="${px.toFixed(1)}" y2="${yBot - 16}" stroke="#4f46e5" stroke-width="1.1"/>`;
      out += `<line x1="${(px + 6).toFixed(1)}" y1="${y0 + 18}" x2="${(px + 6).toFixed(1)}" y2="${yBot - 16}" stroke="#4f46e5" stroke-width="0.7"/>`;
      out += `<path d="M ${(px - 18).toFixed(1)} ${y0 + 20} Q ${(px - 10).toFixed(1)} ${y0 + 32} ${px.toFixed(1)} ${y0 + 30} L ${(px + 6).toFixed(1)} ${y0 + 30} Q ${(px + 16).toFixed(1)} ${y0 + 32} ${(px + 24).toFixed(1)} ${y0 + 20}" stroke="#d97706" stroke-width="1.2"/>`;
      out += `<path d="M ${(px + 14).toFixed(1)} ${y0 + 22} Q ${(px + pitch * 0.28).toFixed(1)} ${y0 + 44} ${(px + pitch * 0.5).toFixed(1)} ${y0 + 16} Q ${(px + pitch * 0.72).toFixed(1)} ${y0 + 44} ${(px + pitch - 12).toFixed(1)} ${y0 + 22}" stroke="#0d9488" stroke-width="1.0" stroke-dasharray="4 3"/>`;
    }
    out += "</g>";

    // Top Kudu (horseshoe temple niche) cornice frieze
    out += '<g opacity="0.30" fill="none">';
    out += `<line x1="${x0}" y1="${y0 + 6}" x2="${x0 + w}" y2="${y0 + 6}" stroke="#d97706" stroke-width="1.4"/>`;
    out += `<line x1="${x0}" y1="${y0 + 14}" x2="${x0 + w}" y2="${y0 + 14}" stroke="#1d4ed8" stroke-width="0.9"/>`;
    for (let kx = x0 + 26; kx < x0 + w - 20; kx += 48) {
      out += `<path d="M ${kx - 10} ${y0 + 14} C ${kx - 10} ${y0 + 2}, ${kx + 10} ${y0 + 2}, ${kx + 10} ${y0 + 14}" stroke="#d97706" stroke-width="1.1"/>`;
      out += `<circle cx="${kx}" cy="${y0 + 10}" r="1.8" fill="#1d4ed8"/>`;
    }
    out += "</g>";

    // Bottom Padma-Pitha (inverted lotus-petal plinth) molding
    out += '<g opacity="0.58" fill="none">';
    out += `<line x1="${x0}" y1="${yBot - 10}" x2="${x0 + w}" y2="${yBot - 10}" stroke="#d97706" stroke-width="1.6"/>`;
    out += `<line x1="${x0}" y1="${yBot}" x2="${x0 + w}" y2="${yBot}" stroke="#1d4ed8" stroke-width="1.4"/>`;
    for (let lx = x0 + 14; lx < x0 + w - 16; lx += 24) {
      out += `<path d="M ${lx} ${yBot - 10} Q ${lx + 10} ${yBot - 1} ${lx + 20} ${yBot - 10}" stroke="#d97706" stroke-width="1.15" fill="#fef3c7" fill-opacity="0.45"/>`;
      out += `<circle cx="${lx + 10}" cy="${yBot - 3.5}" r="1.4" fill="#1d4ed8"/>`;
    }
    out += "</g></g>";
    return out;
  }

  function renderScrollShell(uid, W, H, compassY, artX, artY, artW, artH) {
    const sx0 = 58, sx1 = W - 58, sy0 = 28, sy1 = H - 28;
    const segs = 24, dx = (sx1 - sx0) / segs;
    const pts = [`M ${sx0} ${sy0}`];
    for (let i = 0; i < segs; i++) {
      const xm = sx0 + (i + 0.5) * dx, xe = sx0 + (i + 1) * dx;
      const dy = (i === 5 || i === 12 || i === 18) ? 6.5 : (i % 2 === 0 ? -4.0 : 3.2);
      pts.push(`Q ${xm.toFixed(1)} ${(sy0 + dy).toFixed(1)} ${xe.toFixed(1)} ${sy0}`);
    }
    pts.push(`L ${sx1} ${sy1}`);
    for (let i = segs - 1; i >= 0; i--) {
      const xm = sx0 + (i + 0.5) * dx, xe = sx0 + i * dx;
      const dy = (i === 4 || i === 11 || i === 19) ? -6.5 : (i % 2 === 0 ? 4.0 : -3.2);
      pts.push(`Q ${xm.toFixed(1)} ${(sy1 + dy).toFixed(1)} ${xe.toFixed(1)} ${sy1}`);
    }
    pts.push("Z");
    const sheetPath = pts.join(" ");

    const defs = `
      <defs>
        <linearGradient id="${uid}_tbl" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#e8eef6"/><stop offset="50%" stop-color="#f1f5f9"/><stop offset="100%" stop-color="#e2e8f0"/></linearGradient>
        <radialGradient id="${uid}_sht" cx="50%" cy="35%" r="72%"><stop offset="0%" stop-color="#ffffff"/><stop offset="74%" stop-color="#fcfdff"/><stop offset="100%" stop-color="#f2f6fc"/></radialGradient>
        <linearGradient id="${uid}_rl" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#9c7a52"/><stop offset="26%" stop-color="#f2e4cc"/><stop offset="56%" stop-color="#dfc7a2"/><stop offset="86%" stop-color="#a88459"/><stop offset="100%" stop-color="#6e4f2e"/></linearGradient>
        <linearGradient id="${uid}_rr" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#6e4f2e"/><stop offset="14%" stop-color="#a88459"/><stop offset="44%" stop-color="#dfc7a2"/><stop offset="74%" stop-color="#f2e4cc"/><stop offset="100%" stop-color="#9c7a52"/></linearGradient>
        <linearGradient id="${uid}_wd" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#3b2110"/><stop offset="32%" stop-color="#8c5830"/><stop offset="62%" stop-color="#6b3e1e"/><stop offset="100%" stop-color="#2a1508"/></linearGradient>
        <linearGradient id="${uid}_gd" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#8a5a14"/><stop offset="35%" stop-color="#fde08d"/><stop offset="65%" stop-color="#d49a2a"/><stop offset="100%" stop-color="#6e450d"/></linearGradient>
        <linearGradient id="${uid}_sl" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#5c3d1e" stop-opacity="0.22"/><stop offset="35%" stop-color="#8b653c" stop-opacity="0.06"/><stop offset="100%" stop-color="#8b653c" stop-opacity="0"/></linearGradient>
        <linearGradient id="${uid}_sr" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#8b653c" stop-opacity="0"/><stop offset="65%" stop-color="#8b653c" stop-opacity="0.06"/><stop offset="100%" stop-color="#5c3d1e" stop-opacity="0.22"/></linearGradient>
        <linearGradient id="${uid}_tr" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#b89262" stop-opacity="0.24"/><stop offset="100%" stop-color="#b89262" stop-opacity="0"/></linearGradient>
        <linearGradient id="${uid}_br" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#b89262" stop-opacity="0"/><stop offset="100%" stop-color="#b89262" stop-opacity="0.24"/></linearGradient>
        <filter id="${uid}_sh" x="-4%" y="-6%" width="108%" height="116%"><feDropShadow dx="0" dy="3" stdDeviation="3.5" flood-color="#0f172a" flood-opacity="0.10"/></filter>
        <linearGradient id="${uid}_templeWash" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#fffdf5" stop-opacity="0.96"/><stop offset="50%" stop-color="#f5f8ff" stop-opacity="0.94"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.18"/></linearGradient>
        <radialGradient id="${uid}_titleHalo" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.92"/><stop offset="68%" stop-color="#ffffff" stop-opacity="0.65"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
        <linearGradient id="${uid}_fadeX" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="black" stop-opacity="0"/><stop offset="30%" stop-color="white" stop-opacity="0.72"/><stop offset="68%" stop-color="white" stop-opacity="0.95"/><stop offset="100%" stop-color="white" stop-opacity="0.92"/></linearGradient>
        <linearGradient id="${uid}_fadeY" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="white" stop-opacity="1"/><stop offset="54%" stop-color="white" stop-opacity="0.88"/><stop offset="84%" stop-color="white" stop-opacity="0.28"/><stop offset="100%" stop-color="black" stop-opacity="0"/></linearGradient>
        <mask id="${uid}_artMaskX"><rect x="${artX}" y="${artY}" width="${artW}" height="${artH}" fill="url(#${uid}_fadeX)"/></mask>
        <mask id="${uid}_artMaskY"><rect x="${artX}" y="${artY}" width="${artW}" height="${artH}" fill="url(#${uid}_fadeY)"/></mask>
      </defs>`;

    let rolls = "";
    [["left", 20], ["right", W - 60]].forEach(([side, rx]) => {
      const grad = side === "left" ? `${uid}_rl` : `${uid}_rr`;
      const cx = rx + 20;
      rolls += `
        <rect x="${cx - 8}" y="12" width="16" height="22" rx="4" fill="url(#${uid}_wd)"/>
        <rect x="${rx - 2}" y="24" width="44" height="9" rx="4" fill="url(#${uid}_gd)" stroke="#6e450d" stroke-width="0.7"/>
        <ellipse cx="${cx}" cy="12" rx="14" ry="7" fill="url(#${uid}_wd)" stroke="#2a1508" stroke-width="0.7"/>
        <circle cx="${cx}" cy="8" r="5" fill="url(#${uid}_gd)"/>
        <rect x="${cx - 8}" y="${H - 34}" width="16" height="22" rx="4" fill="url(#${uid}_wd)"/>
        <rect x="${rx - 2}" y="${H - 33}" width="44" height="9" rx="4" fill="url(#${uid}_gd)" stroke="#6e450d" stroke-width="0.7"/>
        <ellipse cx="${cx}" cy="${H - 12}" rx="14" ry="7" fill="url(#${uid}_wd)" stroke="#2a1508" stroke-width="0.7"/>
        <circle cx="${cx}" cy="${H - 8}" r="5" fill="url(#${uid}_gd)"/>
        <rect x="${rx + 3}" y="35" width="40" height="${H - 62}" rx="11" fill="#3b2614" opacity="0.14"/>
        <rect x="${rx}" y="31" width="40" height="${H - 62}" rx="11" fill="url(#${grad})" stroke="#6e4f2e" stroke-width="1.2"/>
        <rect x="${rx}" y="48" width="40" height="12" fill="url(#${uid}_wd)" opacity="0.92"/>
        <rect x="${rx}" y="60" width="40" height="4" fill="url(#${uid}_gd)"/>
        <rect x="${rx}" y="${H - 60}" width="40" height="12" fill="url(#${uid}_wd)" opacity="0.92"/>
        <rect x="${rx}" y="${H - 64}" width="40" height="4" fill="url(#${uid}_gd)"/>`;
    });

    const bx0 = 76, by0 = 42, bw = W - 152, bh = H - 84;
    let border = `<g opacity="0.32">
      <rect x="${bx0}" y="${by0}" width="${bw}" height="${bh}" rx="8" fill="none" stroke="#1d4ed8" stroke-width="1.5"/>
      <rect x="${bx0 + 7}" y="${by0 + 7}" width="${bw - 14}" height="${bh - 14}" rx="5" fill="none" stroke="#0d9488" stroke-width="1.0" stroke-dasharray="8 5"/>`;
    for (let x = bx0 + 70; x < bx0 + bw - 50; x += 120) {
      border += `<line x1="${x}" y1="${by0}" x2="${x}" y2="${by0 + 7}" stroke="#1d4ed8" stroke-width="1.2"/>`;
      border += `<line x1="${x}" y1="${by0 + bh - 7}" x2="${x}" y2="${by0 + bh}" stroke="#1d4ed8" stroke-width="1.2"/>`;
    }
    for (let y = by0 + 70; y < by0 + bh - 50; y += 120) {
      border += `<line x1="${bx0}" y1="${y}" x2="${bx0 + 7}" y2="${y}" stroke="#1d4ed8" stroke-width="1.2"/>`;
      border += `<line x1="${bx0 + bw - 7}" y1="${y}" x2="${bx0 + bw}" y2="${y}" stroke="#1d4ed8" stroke-width="1.2"/>`;
    }
    [[bx0 + 7, by0 + 7, 1, 1], [bx0 + bw - 7, by0 + 7, -1, 1], [bx0 + 7, by0 + bh - 7, 1, -1], [bx0 + bw - 7, by0 + bh - 7, -1, -1]].forEach(([cx, cy, sx, sy]) => {
      border += `<path d="M ${cx} ${cy + 24 * sy} Q ${cx} ${cy} ${cx + 24 * sx} ${cy}" fill="none" stroke="#d97706" stroke-width="2.2"/>`;
      border += `<circle cx="${cx + 5 * sx}" cy="${cy + 5 * sy}" r="4" fill="#d97706"/>`;
    });
    border += "</g>";

    let grat = '<g opacity="0.09" fill="none">';
    for (let y = 250; y < H - 130; y += 190) {
      const bow = (y - H / 2) * 0.055;
      grat += `<path d="M 86 ${y} Q ${(W / 2).toFixed(0)} ${(y + bow).toFixed(1)} ${W - 86} ${y}" stroke="#0284c7" stroke-width="0.8" stroke-dasharray="8 8"/>`;
    }
    for (let x = 240; x < W - 180; x += 240) {
      const bow = (x - W / 2) * 0.06;
      grat += `<path d="M ${x} 44 Q ${(x + bow).toFixed(1)} ${(H / 2).toFixed(0)} ${x} ${H - 44}" stroke="#4f46e5" stroke-width="0.8" stroke-dasharray="8 8"/>`;
    }
    grat += "</g>";

    const ripples = `<g opacity="0.12" fill="none" stroke="#0ea5e9">
      ${[[130, compassY - 25], [210, compassY + 18], [W - 230, compassY - 20], [W - 190, compassY + 22]]
        .map(([wx, wy]) => `<path d="M ${wx} ${wy} q 9 -5 18 0 t 18 0 t 18 0" stroke-width="1.2" stroke-linecap="round"/>`).join("")}
    </g>`;

    return `
      ${defs}
      <rect width="${W}" height="${H}" fill="url(#${uid}_tbl)"/>
      <path d="${sheetPath}" transform="translate(0,9)" fill="#3b2614" opacity="0.10"/>
      <path d="${sheetPath}" transform="translate(0,4)" fill="#3b2614" opacity="0.08"/>
      <path d="${sheetPath}" fill="url(#${uid}_sht)" stroke="#8b6b43" stroke-width="1.9"/>
      <rect x="${sx0}" y="${sy0 + 1}" width="${sx1 - sx0}" height="13" fill="url(#${uid}_tr)"/>
      <rect x="${sx0}" y="${sy1 - 14}" width="${sx1 - sx0}" height="13" fill="url(#${uid}_br)"/>
      <rect x="${sx0}" y="${sy0 + 2}" width="36" height="${sy1 - sy0 - 4}" fill="url(#${uid}_sl)"/>
      <rect x="${sx1 - 36}" y="${sy0 + 2}" width="36" height="${sy1 - sy0 - 4}" fill="url(#${uid}_sr)"/>
      ${rolls}
      ${border}
      ${grat}
      ${ripples}
      ${celestialMandala(W / 2, H * 0.46, 0.96, 0.12)}
      ${wowCompass(360, compassY, 40, 0.28)}
    `;
  }

  function renderCardSvg(uid, font, x, y, w, h, accentKey, opts) {
    const acc = ACCENTS[accentKey] || ACCENTS.cobalt;
    const sw = LEVEL_SW[opts.level || 4] || 1.7;
    const bg = opts.hero ? acc.tint : "#ffffff";
    const dash = opts.dashed ? ' stroke-dasharray="6 4"' : "";
    const align = opts.align || "left";
    const titleSz = opts.titleSize || 13;
    const bodySz = opts.bodySize || 10.6;
    const badgeHtml = opts.badge
      ? `<div style="margin-bottom:3px;"><span style="display:inline-block;background:${acc.badge_bg};color:${acc.badge_fg};padding:1.5px 7px;border-radius:999px;font-size:8.5px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">${esc(opts.badge)}</span></div>`
      : "";
    const dot = opts.badge ? "" : `<span style="color:${acc.stroke};font-size:${titleSz}px;margin-right:5px;">●</span>`;
    const linesHtml = (opts.lines || []).slice(0, 3).map((ln, idx) =>
      `<div style="font-size:${bodySz}px;color:${idx === 0 && opts.hero ? "#334155" : "#475569"};line-height:1.36;">${esc(ln)}</div>`
    ).join("");

    return `
      <g filter="url(#${uid}_sh)">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${bg}" fill-opacity="0.98" stroke="${acc.stroke}" stroke-width="${sw}"${dash}/>
        <foreignObject x="${x + 12}" y="${y + 6}" width="${w - 24}" height="${h - 12}">
          <div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;text-align:${align};font-family:${font};overflow:hidden;">
            ${badgeHtml}
            <div style="font-size:${titleSz}px;font-weight:700;color:#0f172a;letter-spacing:-0.01em;line-height:1.25;margin-bottom:${linesHtml ? 2 : 0}px;">${dot}${esc(opts.title)}</div>
            ${linesHtml}
          </div>
        </foreignObject>
      </g>`;
  }

  function renderArrow(x1, y1, x2, y2, color, sw, dashed, label, labelColor, font, midY) {
    const dash = dashed ? ' stroke-dasharray="6 4"' : "";
    let d;
    if (Math.abs(x1 - x2) < 2) {
      d = `M ${x1} ${y1} L ${x2} ${y2 - 8}`;
    } else {
      const my = midY != null ? midY : (y1 + y2) / 2;
      const r = 10;
      const dir = x2 > x1 ? 1 : -1;
      d = `M ${x1} ${y1} L ${x1} ${my - r} Q ${x1} ${my} ${x1 + dir * r} ${my} L ${x2 - dir * r} ${my} Q ${x2} ${my} ${x2} ${my + r} L ${x2} ${y2 - 8}`;
    }
    const head = `<polygon points="${x2},${y2} ${x2 - 5},${y2 - 10} ${x2 + 5},${y2 - 10}" fill="${color}"/>`;
    let lbl = "";
    if (label) {
      const lx = Math.abs(x1 - x2) < 2 ? x1 : (x1 + x2) / 2;
      const ly = Math.abs(x1 - x2) < 2 ? (y1 + y2) / 2 : (midY != null ? midY : (y1 + y2) / 2);
      const estW = Math.min(260, Math.max(54, label.length * 6.8 + 16));
      lbl = `
        <rect x="${(lx - estW / 2).toFixed(1)}" y="${(ly - 10).toFixed(1)}" width="${estW.toFixed(1)}" height="20" rx="5" fill="#ffffff" fill-opacity="0.94"/>
        <text x="${lx.toFixed(1)}" y="${(ly + 3.5).toFixed(1)}" text-anchor="middle" font-family="${font}" font-size="9.5" font-weight="700" fill="${labelColor}">${esc(label)}</text>`;
    }
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}"${dash}/>${head}${lbl}`;
  }

  function resolveArtworkUrl(spec, root) {
    if (spec.artwork_web) return `${root}/${spec.artwork_web}`;
    const k = String(spec.book_key || "");
    if (k === "satya_yuga") return `${root}/assets/diagrams/scroll_atlas/satya_yuga_header_art.jpg`;
    if (k) {
      const l = (document.documentElement.dataset.lang || "en");
      const safeL = (l === "ta" || l === "hi" || l === "te") ? l : "en";
      return `${root}/assets/covers/${safeL}/book_${encodeURIComponent(k)}_${safeL}.jpg?v=12.0`;
    }
    return "";
  }

  function renderAtlasSvg(spec, lang) {
    const uid = "sa" + (++UID_SEQ);
    const font = fontForLang(lang);
    const ui = UI_STRINGS[lang] || UI_STRINGS.en;
    const root = getRoot();

    const pillars = (spec.pillars || []).slice(0, 4);
    const nPillars = Math.max(2, pillars.length);
    const W = nPillars <= 3 ? 2240 : 2580;
    const OX = 70;
    const INNER_W = W - 2 * OX - 64;
    const CONTENT_X = OX + 32;

    const maxNodes = Math.max(1, ...pillars.map((p) => (p.nodes || []).length));
    const hasLead = pillars.some((p) => Boolean(p.lead));
    // Slightly taller card heights for Indic scripts (Tamil/Devanagari/Telugu ascenders/descenders)
    const indicBoost = lang === "en" ? 0 : 12;
    const nodeH = 112 + indicBoost;
    const nodeGap = 40;
    const leadH = hasLead ? 98 + indicBoost : 0;
    const leadGap = hasLead ? 44 : 0;
    const pillarH = 58 + (hasLead ? leadH + leadGap : 0) + maxNodes * nodeH + Math.max(0, maxNodes - 1) * nodeGap + 26;

    const headerBottom = 178;
    const rootY = 206;
    const rootH = 100 + indicBoost;
    const pillarsY = rootY + rootH + 74;
    const synthY = pillarsY + pillarH + 34;
    const synthH = spec.synthesis ? 98 + indicBoost : 0;
    const legendY = synthY + (synthH ? synthH + 24 : 0);
    const legendH = 76;
    const footerY = legendY + legendH + 14;
    const H = footerY + 70;

    // 200%-zoomed borderless top-right artwork placed strictly behind the diagram
    const artW = 560, artH = 320;
    const artX = W - OX - 24 - artW;
    const artY = 48;

    let body = renderScrollShell(uid, W, H, rootY + rootH / 2, artX, artY, artW, artH);

    // 1. Indian Temple Architectural Top-Bar + 200% Borderless Feathered Artwork Behind Diagram + Strong Centered Title & Subtitle
    body += indianTempleTopBarSvg(uid, CONTENT_X - 8, 50, INNER_W + 16, 134);

    const artUrl = resolveArtworkUrl(spec, root);
    const rtAccKey = (spec.root && spec.root.accent) || "indigo";
    if (artUrl) {
      body += `
        <g id="${uid}_bg_artwork" mask="url(#${uid}_artMaskY)" opacity="0.82" pointer-events="none">
          <g mask="url(#${uid}_artMaskX)">
            <image href="${esc(artUrl)}" x="${artX}" y="${artY}" width="${artW}" height="${artH}" preserveAspectRatio="xMidYMid slice"/>
          </g>
        </g>`;
    }

    body += `<ellipse cx="${(W / 2).toFixed(0)}" cy="116" rx="560" ry="52" fill="url(#${uid}_titleHalo)" pointer-events="none"/>`;

    const rawTitle = pick(spec, "title", lang) || "Guru Kula Desam Scroll Atlas";
    let mainTitle = rawTitle;
    let subTitle = "";
    for (const sep of [" — ", " – ", " - ", ": "]) {
      const idx = rawTitle.indexOf(sep);
      if (idx > 0) {
        mainTitle = rawTitle.slice(0, idx).trim();
        subTitle = rawTitle.slice(idx + sep.length).trim();
        break;
      }
    }
    if (!subTitle && spec.root) {
      subTitle = pick(spec.root, "title", lang) || "";
    }
    const isEn = lang === "en";
    const dispFont = displayFontForLang(lang);
    const mainFs = isEn
      ? (mainTitle.length <= 22 ? 44 : (mainTitle.length <= 32 ? 36 : 30))
      : (mainTitle.length <= 22 ? 40 : (mainTitle.length <= 32 ? 34 : 28));
    const subFs = isEn
      ? (subTitle.length <= 64 ? 18 : 15.5)
      : (subTitle.length <= 58 ? 17 : 14.5);

    body += `
      <foreignObject x="${CONTENT_X}" y="60" width="${INNER_W}" height="114">
        <div xmlns="http://www.w3.org/1999/xhtml" style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 180px;box-sizing:border-box;">
          <div style="font-family:${dispFont};font-size:${mainFs}px;font-weight:900;color:#0f172a;letter-spacing:${isEn ? "0.06em" : "0.01em"};line-height:1.12;text-shadow:0 1px 0 rgba(255,255,255,0.95),0 3px 14px rgba(255,255,255,0.95);text-transform:${isEn ? "uppercase" : "none"};">
            ${esc(mainTitle)}
          </div>
          ${subTitle ? `<div style="margin-top:6px;display:inline-flex;align-items:center;gap:10px;font-family:${font};font-size:${subFs}px;font-weight:700;color:#1e3a8a;letter-spacing:${isEn ? "0.03em" : "0.01em"};line-height:1.24;text-shadow:0 1px 0 rgba(255,255,255,0.98);"><span style="color:#d97706;font-size:14px;">✦</span><span>${esc(subTitle)}</span><span style="color:#d97706;font-size:14px;">✦</span></div>` : ""}
        </div>
      </foreignObject>`;

    // 2. Level 1 Root Card (4.0px)
    const rootW = 760;
    const rootX = (W - rootW) / 2;
    body += renderCardSvg(uid, font, rootX, rootY, rootW, rootH, rtAccKey, {
      title: pick(spec.root, "title", lang),
      badge: pick(spec.root, "badge", lang),
      lines: pickLines(spec.root, lang),
      hero: true,
      align: "center",
      level: 1,
      titleSize: lang === "en" ? 16 : 15,
      bodySize: lang === "en" ? 11 : 10.6,
    });

    // 3. Level 2 Major Pillar Panels (3.0px) + Level 3/4/5 Cards
    const colGap = 28;
    const colW = (INNER_W - colGap * (nPillars - 1)) / nPillars;
    const corridorY = rootY + rootH + 37;
    const usedAccents = [[rtAccKey, ui.coreRole]];
    const seenAcc = new Set([rtAccKey]);

    pillars.forEach((pil, pi) => {
      const px = CONTENT_X + pi * (colW + colGap);
      const pAccKey = pil.accent || ["teal", "crimson", "cobalt", "purple"][pi % 4];
      const pAcc = ACCENTS[pAccKey] || ACCENTS.teal;
      const kickerTxt = pick(pil, "kicker", lang) || `PILLAR ${pi + 1}`;
      if (!seenAcc.has(pAccKey)) {
        usedAccents.push([pAccKey, `${kickerTxt} · ${ui.domainSuffix}`]);
        seenAcc.add(pAccKey);
      }

      // Root -> Pillar Arrow
      const ex = (pi + 1) / (nPillars + 1);
      const rxExit = rootX + rootW * ex;
      const pxCenter = px + colW / 2;
      body += renderArrow(rxExit, rootY + rootH, pxCenter, pillarsY, pAcc.stroke, 2.4, false, pick(pil, "edge_label", lang), pAcc.badge_fg, font, corridorY);

      // Pillar Container
      body += `
        <g filter="url(#${uid}_sh)">
          <rect x="${px}" y="${pillarsY}" width="${colW}" height="${pillarH}" rx="14" fill="#ffffff" fill-opacity="0.86" stroke="${pAcc.stroke}" stroke-width="3.0"/>
          <foreignObject x="${px + 14}" y="${pillarsY + 10}" width="${colW - 28}" height="38">
            <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:${font};line-height:1.25;display:flex;align-items:center;gap:8px;overflow:hidden;">
              <span style="flex:0 0 auto;background:${pAcc.badge_bg};color:${pAcc.badge_fg};border:1px solid ${pAcc.stroke};padding:2px 8px;border-radius:999px;font-size:8.5px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">${esc(kickerTxt)}</span>
              <span style="font-size:12.5px;font-weight:700;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(pick(pil, "title", lang))}</span>
            </div>
          </foreignObject>
        </g>`;

      const cardX = px + 18;
      const cardW = colW - 36;
      let curY = pillarsY + 56;
      let prevBottom = null;

      if (pil.lead) {
        const ldAcc = pil.lead.accent || pAccKey;
        body += renderCardSvg(uid, font, cardX, curY, cardW, leadH, ldAcc, {
          title: pick(pil.lead, "title", lang),
          badge: pick(pil.lead, "badge", lang),
          lines: pickLines(pil.lead, lang),
          hero: true,
          level: 3,
          titleSize: 13,
          bodySize: 10.3,
        });
        prevBottom = curY + leadH;
        curY += leadH + leadGap;
      }

      (pil.nodes || []).forEach((nd, ni) => {
        const nAccKey = nd.accent || pAccKey;
        const nAcc = ACCENTS[nAccKey] || pAcc;
        const lvl = Number(nd.level || (ni < 2 ? 4 : 5));
        const isDash = Boolean(nd.dashed != null ? nd.dashed : lvl === 5);

        if (prevBottom != null) {
          body += renderArrow(pxCenter, prevBottom, pxCenter, curY, nAcc.stroke, lvl <= 4 ? 1.7 : 1.2, isDash, pick(nd, "edge_label", lang), nAcc.badge_fg, font);
        }
        body += renderCardSvg(uid, font, cardX, curY, cardW, nodeH, nAccKey, {
          title: pick(nd, "title", lang),
          badge: pick(nd, "badge", lang),
          lines: pickLines(nd, lang),
          hero: lvl === 3,
          dashed: isDash,
          level: lvl,
          titleSize: 12.2,
          bodySize: 10.1,
        });
        prevBottom = curY + nodeH;
        curY += nodeH + nodeGap;
      });
    });

    // 4. Synthesis Band
    if (spec.synthesis) {
      const sAcc = spec.synthesis.accent || "gold";
      if (!seenAcc.has(sAcc)) {
        usedAccents.push([sAcc, ui.synthRole]);
        seenAcc.add(sAcc);
      }
      body += renderCardSvg(uid, font, CONTENT_X, synthY, INNER_W, synthH, sAcc, {
        title: pick(spec.synthesis, "title", lang),
        badge: pick(spec.synthesis, "badge", lang),
        lines: pickLines(spec.synthesis, lang),
        hero: true,
        dashed: true,
        align: "center",
        level: 3,
        titleSize: 13.5,
        bodySize: 10.6,
      });
    }

    // 5. Legend + Small Bottom Metadata
    const dotsHtml = usedAccents.map(([a, lbl]) => {
      const col = (ACCENTS[a] || ACCENTS.cobalt).stroke;
      return `<span style="white-space:nowrap;"><span style="color:${col};font-size:13px;vertical-align:middle;">●</span> <span style="color:#0f172a;font-size:10.5px;font-weight:600;vertical-align:middle;">${esc(lbl)}</span></span>`;
    }).join('<span style="display:inline-block;width:18px;"></span>');

    body += `
      <g filter="url(#${uid}_sh)">
        <rect x="${CONTENT_X}" y="${legendY}" width="${INNER_W}" height="${legendH}" rx="12" fill="#ffffff" fill-opacity="0.95" stroke="#2563eb" stroke-width="1.3" stroke-dasharray="8 5"/>
        <foreignObject x="${CONTENT_X + 16}" y="${legendY + 8}" width="${INNER_W - 32}" height="${legendH - 16}">
          <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:${font};text-align:center;line-height:1.45;">
            <div style="margin-bottom:4px;">${dotsHtml}</div>
            <div style="font-size:10px;color:#475569;">${esc(ui.levelLegend)}</div>
          </div>
        </foreignObject>
      </g>`;

    const subFoot = pick(spec, "subtitle_footer", lang) || `GURU KULA DESAM · BOOK ${spec.book_key || ""}`;
    const srcs = pick(spec, "sources", lang) || "Guru Kula Desam Corpus";
    body += `
      <foreignObject x="${CONTENT_X + 4}" y="${footerY}" width="${INNER_W - 8}" height="32">
        <div xmlns="http://www.w3.org/1999/xhtml" style="font-family:${font};font-size:9.8px;color:#475569;display:flex;justify-content:space-between;align-items:center;gap:16px;">
          <div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"><strong style="color:#1e3a8a;">${esc(subFoot)}</strong> &nbsp;|&nbsp; ${esc(ui.sources)}: ${esc(srcs)}</div>
          <div style="flex:0 0 auto;color:#64748b;"><strong style="color:#1e3a8a;">${esc(ui.brandFoot)}</strong></div>
        </div>
      </foreignObject>`;

    return `<svg class="gkd-atlas-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(rawTitle)}" style="width:100%;height:auto;display:block;user-select:none;">${body}</svg>`;
  }

  /* =====================================================================
     70% SCREEN-SIZE INFINITELY ZOOMABLE & MOVEABLE POPUP LIGHTBOX
     ===================================================================== */
  let MODAL_EL = null;
  let MODAL_STATE = {
    open: false,
    specId: null,
    spec: null,
    scale: 1,
    tx: 0,
    ty: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    startTx: 0,
    startTy: 0,
    pinchDist: 0,
    pinchScale: 1,
    svgW: 2240,
    svgH: 1500,
  };

  function injectStyles() {
    if (document.getElementById("gkd-atlas-modal-css")) return;
    const st = document.createElement("style");
    st.id = "gkd-atlas-modal-css";
    st.textContent = `
      .gkd-scroll-atlas-mount { position:relative; cursor:zoom-in; border-radius:10px; overflow:hidden; border:1px solid #cbd5e1; background:#f1f5f9; transition:box-shadow 0.2s ease, transform 0.2s ease; }
      .gkd-scroll-atlas-mount:hover { box-shadow:0 10px 28px rgba(15,23,42,0.12); }
      .gkd-atlas-hover-pill { position:absolute; left:50%; bottom:14px; transform:translateX(-50%); background:rgba(15,23,42,0.88); color:#ffffff; font-size:11.5px; font-weight:600; padding:6px 14px; border-radius:999px; pointer-events:none; backdrop-filter:blur(6px); box-shadow:0 4px 14px rgba(0,0,0,0.22); opacity:0; transition:opacity 0.2s ease, background 0.2s ease; white-space:nowrap; max-width:90%; overflow:hidden; text-overflow:ellipsis; }
      .gkd-scroll-atlas-mount:hover .gkd-atlas-hover-pill, .gkd-scroll-atlas-mount:focus-visible .gkd-atlas-hover-pill { opacity:0.96; background:#1e40af; }
      .gkd-atlas-backdrop { position:fixed; inset:0; z-index:99999; background:rgba(7,17,29,0.68); backdrop-filter:blur(6px); display:none; align-items:center; justify-content:center; padding:16px; }
      .gkd-atlas-backdrop.open { display:flex; }
      .gkd-atlas-dialog { width:70vw; height:70vh; min-width:min(94vw, 340px); min-height:min(86vh, 380px); max-width:96vw; max-height:92vh; background:#ffffff; border-radius:16px; box-shadow:0 28px 80px rgba(2,6,23,0.45); border:1px solid rgba(148,163,184,0.35); display:flex; flex-direction:column; overflow:hidden; position:relative; }
      .gkd-atlas-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:10px 14px; background:#0f172a; color:#f8fafc; flex-wrap:wrap; border-bottom:1px solid #1e293b; }
      .gkd-atlas-bar-title { font-size:0.92rem; font-weight:700; color:#f8fafc; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:34vw; }
      .gkd-atlas-bar-controls { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
      .gkd-atlas-btn { appearance:none; border:1px solid #334155; background:#1e293b; color:#f1f5f9; font-size:12px; font-weight:600; padding:5px 10px; border-radius:8px; cursor:pointer; line-height:1.2; transition:background 0.15s, border-color 0.15s; }
      .gkd-atlas-btn:hover { background:#334155; border-color:#60a5fa; }
      .gkd-atlas-btn.active { background:#2563eb; border-color:#60a5fa; color:#ffffff; }
      .gkd-atlas-btn-close { background:#991b1b; border-color:#dc2626; }
      .gkd-atlas-btn-close:hover { background:#b91c1c; }
      .gkd-atlas-zoom-readout { font-size:11.5px; font-weight:700; color:#93c5fd; min-width:48px; text-align:center; font-variant-numeric:tabular-nums; }
      .gkd-atlas-stage { flex:1; position:relative; overflow:hidden; background:#e8eef6; cursor:grab; touch-action:none; }
      .gkd-atlas-stage.dragging { cursor:grabbing; }
      .gkd-atlas-canvas { position:absolute; left:0; top:0; transform-origin:0 0; will-change:transform; }
      .gkd-atlas-footbar { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:6px 14px; background:#f8fafc; border-top:1px solid #e2e8f0; font-size:11px; color:#475569; }
      @media (max-width: 820px) { .gkd-atlas-dialog { width:92vw; height:76vh; } .gkd-atlas-bar-title { max-width:75vw; } }
      @media print { .gkd-atlas-hover-pill, .gkd-atlas-backdrop { display:none !important; } }
    `;
    document.head.appendChild(st);
  }

  function applyTransform() {
    if (!MODAL_EL) return;
    const canvas = MODAL_EL.querySelector(".gkd-atlas-canvas");
    const readout = MODAL_EL.querySelector(".gkd-atlas-zoom-readout");
    if (canvas) {
      canvas.style.transform = `translate3d(${MODAL_STATE.tx}px, ${MODAL_STATE.ty}px, 0) scale(${MODAL_STATE.scale})`;
    }
    if (readout) {
      readout.textContent = Math.round(MODAL_STATE.scale * 100) + "%";
    }
  }

  function fitModalToStage() {
    if (!MODAL_EL) return;
    const stage = MODAL_EL.querySelector(".gkd-atlas-stage");
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const pad = 20;
    const sx = (rect.width - pad * 2) / MODAL_STATE.svgW;
    const sy = (rect.height - pad * 2) / MODAL_STATE.svgH;
    const sc = Math.max(0.15, Math.min(sx, sy));
    MODAL_STATE.scale = sc;
    MODAL_STATE.tx = (rect.width - MODAL_STATE.svgW * sc) / 2;
    MODAL_STATE.ty = (rect.height - MODAL_STATE.svgH * sc) / 2;
    applyTransform();
  }

  function zoomAtPoint(factor, clientX, clientY) {
    if (!MODAL_EL) return;
    const stage = MODAL_EL.querySelector(".gkd-atlas-stage");
    const rect = stage.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    // Infinitely zoomable upward (no upper cap!), sensible lower floor (0.1x)
    const oldScale = MODAL_STATE.scale;
    const newScale = Math.max(0.1, oldScale * factor);
    const ratio = newScale / oldScale;
    MODAL_STATE.tx = px - (px - MODAL_STATE.tx) * ratio;
    MODAL_STATE.ty = py - (py - MODAL_STATE.ty) * ratio;
    MODAL_STATE.scale = newScale;
    applyTransform();
  }

  function renderModalContent(preserveTransform) {
    if (!MODAL_EL || !MODAL_STATE.spec) return;
    const lang = getLang();
    const ui = UI_STRINGS[lang] || UI_STRINGS.en;
    const svgHtml = renderAtlasSvg(MODAL_STATE.spec, lang);
    const canvas = MODAL_EL.querySelector(".gkd-atlas-canvas");
    canvas.innerHTML = svgHtml;
    const svgEl = canvas.querySelector("svg");
    if (svgEl) {
      const vb = (svgEl.getAttribute("viewBox") || "0 0 2240 1500").split(/\s+/).map(Number);
      MODAL_STATE.svgW = vb[2] || 2240;
      MODAL_STATE.svgH = vb[3] || 1500;
      svgEl.style.width = MODAL_STATE.svgW + "px";
      svgEl.style.height = MODAL_STATE.svgH + "px";
    }
    const titleEl = MODAL_EL.querySelector(".gkd-atlas-bar-title");
    if (titleEl) titleEl.textContent = pick(MODAL_STATE.spec, "title", lang);
    const hintEl = MODAL_EL.querySelector(".gkd-atlas-drag-hint");
    if (hintEl) hintEl.textContent = ui.dragHint;
    const fitBtn = MODAL_EL.querySelector('[data-atlas-act="fit"]');
    if (fitBtn) fitBtn.textContent = ui.fit;
    const closeBtn = MODAL_EL.querySelector('[data-atlas-act="close"]');
    if (closeBtn) closeBtn.textContent = "✕ " + ui.close;
    MODAL_EL.querySelectorAll("[data-atlas-lang]").forEach((b) => {
      b.classList.toggle("active", b.dataset.atlasLang === lang);
    });
    if (!preserveTransform) {
      requestAnimationFrame(fitModalToStage);
    } else {
      applyTransform();
    }
  }

  function ensureModal() {
    if (MODAL_EL) return MODAL_EL;
    injectStyles();
    const wrap = document.createElement("div");
    wrap.className = "gkd-atlas-backdrop";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.innerHTML = `
      <div class="gkd-atlas-dialog">
        <div class="gkd-atlas-bar">
          <div class="gkd-atlas-bar-title">Illuminated Scroll Atlas</div>
          <div class="gkd-atlas-bar-controls">
            <button type="button" class="gkd-atlas-btn" data-atlas-lang="en">EN</button>
            <button type="button" class="gkd-atlas-btn" data-atlas-lang="ta">தமிழ்</button>
            <button type="button" class="gkd-atlas-btn" data-atlas-lang="hi">हिन्दी</button>
            <button type="button" class="gkd-atlas-btn" data-atlas-lang="te">తెలుగు</button>
            <span style="width:1px;height:18px;background:#334155;margin:0 2px;"></span>
            <button type="button" class="gkd-atlas-btn" data-atlas-act="zoom-out" title="Zoom Out">−</button>
            <span class="gkd-atlas-zoom-readout">100%</span>
            <button type="button" class="gkd-atlas-btn" data-atlas-act="zoom-in" title="Zoom In (Infinite)">+</button>
            <button type="button" class="gkd-atlas-btn" data-atlas-act="fit">Fit</button>
            <button type="button" class="gkd-atlas-btn" data-atlas-act="reset">100%</button>
            <button type="button" class="gkd-atlas-btn gkd-atlas-btn-close" data-atlas-act="close">✕ Close</button>
          </div>
        </div>
        <div class="gkd-atlas-stage"><div class="gkd-atlas-canvas"></div></div>
        <div class="gkd-atlas-footbar">
          <span class="gkd-atlas-drag-hint">Scroll to zoom infinitely · Drag to move · Double-click to zoom in</span>
          <span>Vector SVG · Infinite Resolution</span>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    MODAL_EL = wrap;

    const stage = wrap.querySelector(".gkd-atlas-stage");

    // Close on backdrop click
    wrap.addEventListener("click", (e) => {
      if (e.target === wrap) closeModal();
    });

    // Toolbar actions
    wrap.addEventListener("click", (e) => {
      const langBtn = e.target.closest("[data-atlas-lang]");
      if (langBtn) {
        const nextLang = langBtn.dataset.atlasLang;
        // Trigger global site language switch so entire page & diagram stay in sync!
        const globalBtn = document.querySelector(`[data-set-lang="${nextLang}"]`);
        if (globalBtn) globalBtn.click();
        else {
          document.documentElement.dataset.lang = nextLang;
          document.documentElement.lang = nextLang;
          window.dispatchEvent(new CustomEvent("vwa:lang-changed", { detail: { lang: nextLang } }));
        }
        return;
      }
      const actBtn = e.target.closest("[data-atlas-act]");
      if (!actBtn) return;
      const act = actBtn.dataset.atlasAct;
      const rect = stage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      if (act === "close") closeModal();
      else if (act === "zoom-in") zoomAtPoint(1.35, cx, cy);
      else if (act === "zoom-out") zoomAtPoint(1 / 1.35, cx, cy);
      else if (act === "fit") fitModalToStage();
      else if (act === "reset") {
        MODAL_STATE.scale = 1;
        MODAL_STATE.tx = (rect.width - MODAL_STATE.svgW) / 2;
        MODAL_STATE.ty = (rect.height - MODAL_STATE.svgH) / 2;
        applyTransform();
      }
    });

    // Cursor-centered infinite wheel zoom
    stage.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.0018);
      zoomAtPoint(factor, e.clientX, e.clientY);
    }, { passive: false });

    // Double-click zoom in
    stage.addEventListener("dblclick", (e) => {
      e.preventDefault();
      zoomAtPoint(1.8, e.clientX, e.clientY);
    });

    // Pointer drag-to-pan
    stage.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      MODAL_STATE.dragging = true;
      MODAL_STATE.startX = e.clientX;
      MODAL_STATE.startY = e.clientY;
      MODAL_STATE.startTx = MODAL_STATE.tx;
      MODAL_STATE.startTy = MODAL_STATE.ty;
      stage.classList.add("dragging");
      try { stage.setPointerCapture(e.pointerId); } catch {}
    });
    stage.addEventListener("pointermove", (e) => {
      if (!MODAL_STATE.dragging) return;
      MODAL_STATE.tx = MODAL_STATE.startTx + (e.clientX - MODAL_STATE.startX);
      MODAL_STATE.ty = MODAL_STATE.startTy + (e.clientY - MODAL_STATE.startY);
      applyTransform();
    });
    const endDrag = (e) => {
      if (!MODAL_STATE.dragging) return;
      MODAL_STATE.dragging = false;
      stage.classList.remove("dragging");
      try { stage.releasePointerCapture(e.pointerId); } catch {}
    };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    // Touch 2-finger pinch zoom
    stage.addEventListener("touchstart", (e) => {
      if (e.touches.length === 2) {
        MODAL_STATE.dragging = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        MODAL_STATE.pinchDist = Math.hypot(dx, dy);
        MODAL_STATE.pinchScale = MODAL_STATE.scale;
      }
    }, { passive: true });
    stage.addEventListener("touchmove", (e) => {
      if (e.touches.length === 2 && MODAL_STATE.pinchDist > 0) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        const targetScale = Math.max(0.1, MODAL_STATE.pinchScale * (dist / MODAL_STATE.pinchDist));
        zoomAtPoint(targetScale / MODAL_STATE.scale, mx, my);
      }
    }, { passive: false });

    // Keyboard shortcuts (Esc, +/-, 0=fit, arrows=pan)
    window.addEventListener("keydown", (e) => {
      if (!MODAL_STATE.open) return;
      if (e.key === "Escape") { closeModal(); return; }
      const rect = stage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      if (e.key === "+" || e.key === "=") zoomAtPoint(1.3, cx, cy);
      else if (e.key === "-") zoomAtPoint(1 / 1.3, cx, cy);
      else if (e.key === "0") fitModalToStage();
      else if (e.key === "ArrowLeft") { MODAL_STATE.tx += 60; applyTransform(); }
      else if (e.key === "ArrowRight") { MODAL_STATE.tx -= 60; applyTransform(); }
      else if (e.key === "ArrowUp") { MODAL_STATE.ty += 60; applyTransform(); }
      else if (e.key === "ArrowDown") { MODAL_STATE.ty -= 60; applyTransform(); }
    });

    return wrap;
  }

  async function openModal(specId) {
    const spec = await loadSpec(specId);
    if (!spec) return;
    ensureModal();
    MODAL_STATE.open = true;
    MODAL_STATE.specId = specId;
    MODAL_STATE.spec = spec;
    MODAL_EL.classList.add("open");
    document.body.style.overflow = "hidden";
    renderModalContent(false);
  }

  function closeModal() {
    if (!MODAL_EL) return;
    MODAL_STATE.open = false;
    MODAL_EL.classList.remove("open");
    document.body.style.overflow = "";
  }

  /* =====================================================================
     MOUNT ALL INLINE ATLAS CONTAINERS & LIVE LANGUAGE SYNC
     ===================================================================== */
  async function hydrateOneMount(el) {
    const specId = el.dataset.atlasSpec;
    if (!specId) return;
    injectStyles();
    const spec = await loadSpec(specId);
    if (!spec) return;
    const lang = getLang();
    const ui = UI_STRINGS[lang] || UI_STRINGS.en;
    el.innerHTML = `${renderAtlasSvg(spec, lang)}<span class="gkd-atlas-hover-pill">🔍 ${esc(ui.clickHint)}</span>`;
    el.dataset.renderedLang = lang;
    if (!el.dataset.atlasBound) {
      el.dataset.atlasBound = "1";
      el.setAttribute("tabindex", "0");
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", ui.clickHint);
      el.addEventListener("click", (e) => {
        e.preventDefault();
        openModal(specId);
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openModal(specId);
        }
      });
    }
    // Also bind any sibling "Expand / Popup" trigger buttons targeting this specId
    document.querySelectorAll(`[data-open-atlas-modal="${CSS.escape(specId)}"]`).forEach((btn) => {
      if (btn.dataset.atlasBtnBound) return;
      btn.dataset.atlasBtnBound = "1";
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openModal(specId);
      });
    });
  }

  function hydrateAll(scope) {
    const root = scope && scope.querySelectorAll ? scope : document;
    root.querySelectorAll(".gkd-scroll-atlas-mount[data-atlas-spec]").forEach((el) => {
      if (el.dataset.renderedLang !== getLang()) {
        hydrateOneMount(el);
      }
    });
  }

  window.addEventListener("vwa:lang-changed", () => {
    hydrateAll(document);
    if (MODAL_STATE.open) renderModalContent(true);
  });

  // Also observe data-lang attribute mutations directly (handles any script switching lang)
  if (window.MutationObserver && document.documentElement) {
    new MutationObserver(() => {
      hydrateAll(document);
      if (MODAL_STATE.open) renderModalContent(true);
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-lang"] });
  }

  // Observe dynamic DOM injections (e.g. /reader/ and /pdf/ rendering chapters asynchronously)
  function startDomObserver() {
    hydrateAll(document);
    if (window.MutationObserver && document.body) {
      let raf = 0;
      new MutationObserver(() => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          hydrateAll(document);
        });
      }).observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startDomObserver);
  } else {
    startDomObserver();
  }

  window.GKDScrollAtlas = { open: openModal, close: closeModal, refresh: () => hydrateAll(document) };
})();
