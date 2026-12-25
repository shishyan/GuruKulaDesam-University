/* ==========================================================================
   Vedic Wisdom Institute — Recovery Cinema Engine (v1.0)
   Nano3 Image-Based + Code-Based Narrative Video Animation Engine
   Transforms the 16:9 Hero of every /courses/<id>/ recovery course into an
   interactive, narrated 5-scene animated film with:
     - Dual crossfading Nano3 image layers + continuous 2.5D Ken Burns motion
     - 60fps HTML5 <canvas> atmospheric golden dawn motes, breathing sunrise
       aura, and subtle film vignette
     - 5-Scene automated storyboard (Opening · Sacred Verse Card · Detour ·
       Honest Practice · Grace Reset + 3D Recovery Crest Reveal)
     - Real studio narration via POST https://ai.gurukuladesam.org/api/tts
       (Deepgram Aura-2 Deep Male / Warm Female English + Free Google Tamil TTS;
       ZERO ElevenLabs) with next-chunk & next-scene zero-gap pre-fetching
     - MasterClass-grade overlay controls: 5-segment interactive progress bar,
       Play/Pause, Restart, Voice Toggle, Speed, CC, Fullscreen
   ========================================================================== */
(function () {
  "use strict";

  const TTS_ENDPOINT = "https://ai.gurukuladesam.org/api/tts";
  const STYLE_ID = "gkd-recovery-cinema-css";

  const MALE_SPEAKERS = ["orion", "zeus", "apollo", "arcas"];
  const FEMALE_SPEAKERS = ["athena", "helena", "hera", "thalia"];
  const SPEED_OPTIONS = [0.9, 1.0, 1.15];

  const SPEAKER_LABELS = {
    orion: "Orion",
    zeus: "Zeus",
    apollo: "Apollo",
    arcas: "Arcas",
    athena: "Athena",
    helena: "Helena",
    hera: "Hera",
    thalia: "Thalia",
  };

  // Bespoke 2.5D Ken Burns camera trajectories per scene
  // Each defines start/end scale and normalized translation (% of frame)
  const CAMERA_PRESETS = [
    { s0: 1.04, s1: 1.14, x0: -1.8, x1: 1.8, y0: 0.6, y1: -0.8, dur: 24 }, // Scene 1: slow zoom-in + pan-right
    { s0: 1.14, s1: 1.05, x0: 1.6, x1: -1.6, y0: -0.5, y1: 0.7, dur: 26 }, // Scene 2: slow zoom-out + pan-left
    { s0: 1.05, s1: 1.14, x0: 0.4, x1: -0.6, y0: 2.2, y1: -2.0, dur: 25 }, // Scene 3: gentle upward dawn tilt
    { s0: 1.06, s1: 1.13, x0: -1.5, x1: 1.5, y0: 1.3, y1: -1.3, dur: 26 }, // Scene 4: warm diagonal drift
    { s0: 1.15, s1: 1.04, x0: -0.8, x1: 0.8, y0: -1.2, y1: 0.8, dur: 28 }, // Scene 5: serene pull-back reveal
  ];

  // Crisp inline SVG icons (zero emoji clutter)
  const SVG_PLAY =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
  const SVG_PLAY_LG =
    '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><polygon points="7 4 20 12 7 20 7 4"/></svg>';
  const SVG_PAUSE =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4.2" height="15" rx="1.2"/><rect x="13.8" y="4.5" width="4.2" height="15" rx="1.2"/></svg>';
  const SVG_RESTART =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>';
  const SVG_VOICE =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>';
  const SVG_FULLSCREEN =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
  const SVG_EXIT_FS =
    '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
  const SVG_CHECK =
    '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  let activeInstance = null;

  /* =====================================================================
     HELPERS
     ===================================================================== */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function cleanText(raw) {
    return String(raw == null ? "" : raw)
      .replace(/<[^>]+>/g, " ")
      .replace(/[*_~`#]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function resolveRecoveryImage(base, entry) {
    const cleanBase = String(base || "../..").replace(/\/$/, "");
    const fallback = `${cleanBase}/assets/recovery/recovery_calm_waters.jpg`;
    let val = "";
    if (typeof entry === "string") {
      val = entry.trim();
    } else if (entry && typeof entry === "object") {
      val = String(entry.image || entry.src || entry.file || entry.url || "").trim();
    }
    if (!val) return fallback;
    if (/^(https?:\/\/|data:|\/|\.\.?\/)/i.test(val)) return val;
    if (val.startsWith("assets/")) return `${cleanBase}/${val}`;
    return `${cleanBase}/assets/recovery/${val}`;
  }

  function chunkNarration(rawText, maxLen) {
    const limit = maxLen || 600;
    const clean = cleanText(rawText);
    if (!clean) return [];
    const sentences = clean.split(/(?<=[.!?।])\s+/);
    const chunks = [];
    let buf = "";

    for (let i = 0; i < sentences.length; i++) {
      const s = sentences[i].trim();
      if (!s) continue;
      if (buf && buf.length + 1 + s.length > limit) {
        chunks.push(buf);
        buf = s;
      } else {
        buf = buf ? `${buf} ${s}` : s;
      }
      while (buf.length > limit) {
        let cut = buf.lastIndexOf(". ", limit);
        if (cut < Math.floor(limit * 0.45)) cut = buf.lastIndexOf(", ", limit);
        if (cut < Math.floor(limit * 0.45)) cut = buf.lastIndexOf(" ", limit);
        const idx = cut > 80 ? cut + (buf[cut] === " " ? 0 : 1) : limit;
        chunks.push(buf.slice(0, idx).trim());
        buf = buf.slice(idx).trim();
      }
    }
    if (buf) chunks.push(buf);
    return chunks.filter(Boolean);
  }

  function capitalize(s) {
    const str = String(s || "");
    return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
  }

  /* =====================================================================
     STYLESHEET INJECTION (Self-Contained, Scoped .gkd-cin-*)
     ===================================================================== */
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
      .gkd-cin-stage {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        min-height: 360px;
        max-height: 520px;
        border-radius: 20px;
        overflow: hidden;
        background: #07090F;
        color: #FFFFFF;
        box-shadow: 0 22px 54px rgba(7, 9, 15, 0.34), 0 0 0 1px rgba(255, 255, 255, 0.08);
        font-family: var(--font-sans, 'Plus Jakarta Sans', 'Noto Sans Tamil', system-ui, -apple-system, sans-serif);
        user-select: none;
        -webkit-user-select: none;
        isolation: isolate;
      }
      .gkd-cin-stage:focus {
        outline: 2px solid rgba(251, 191, 36, 0.65);
        outline-offset: 2px;
      }
      .gkd-cin-stage:fullscreen,
      .gkd-cin-stage:-webkit-full-screen {
        max-height: none;
        min-height: 100vh;
        height: 100vh;
        border-radius: 0;
        aspect-ratio: auto;
      }

      /* Dual Crossfading Nano3 Image Layers */
      .gkd-cin-backdrop {
        position: absolute;
        inset: 0;
        overflow: hidden;
        background: #07090F;
        z-index: 1;
      }
      .gkd-cin-layer {
        position: absolute;
        inset: 0;
        opacity: 0;
        transition: opacity 1.4s cubic-bezier(0.4, 0, 0.2, 1);
        will-change: opacity;
        pointer-events: none;
      }
      .gkd-cin-layer.is-visible {
        opacity: 1;
      }
      .gkd-cin-layer img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
        transform-origin: center center;
        will-change: transform;
        filter: saturate(1.06) contrast(1.03) brightness(0.86);
      }

      /* Atmospheric 60fps Canvas Overlay */
      .gkd-cin-canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        z-index: 2;
        pointer-events: none;
      }

      /* Cinematic Scrim for Effortless Legibility */
      .gkd-cin-scrim {
        position: absolute;
        inset: 0;
        z-index: 3;
        pointer-events: none;
        background:
          linear-gradient(180deg,
            rgba(7, 9, 15, 0.62) 0%,
            rgba(7, 9, 15, 0.14) 24%,
            rgba(7, 9, 15, 0.16) 58%,
            rgba(7, 9, 15, 0.88) 100%);
      }

      /* Top Translucent Glass Bar */
      .gkd-cin-topbar {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        z-index: 6;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 18px;
        background: linear-gradient(180deg, rgba(7, 9, 15, 0.68) 0%, rgba(7, 9, 15, 0) 100%);
        transition: opacity 0.45s ease, transform 0.45s ease;
      }
      .gkd-cin-stage.is-playing.is-dimmed .gkd-cin-topbar {
        opacity: 0.34;
      }
      .gkd-cin-stage:hover .gkd-cin-topbar,
      .gkd-cin-stage:focus-within .gkd-cin-topbar {
        opacity: 1;
      }
      .gkd-cin-brand {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        flex: 1;
      }
      .gkd-cin-mini-crest {
        width: 38px;
        height: 38px;
        border-radius: 50%;
        padding: 3px;
        flex-shrink: 0;
        background: radial-gradient(circle, rgba(254, 243, 199, 0.25) 0%, rgba(15, 23, 42, 0.6) 100%);
        border: 1.5px solid rgba(253, 230, 138, 0.58);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
      }
      .gkd-cin-mini-crest img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
      }
      .gkd-cin-meta {
        min-width: 0;
      }
      .gkd-cin-course-title {
        font-family: var(--font-display, 'Fraunces', Georgia, serif);
        font-size: clamp(0.86rem, 1.4vw, 1.05rem);
        font-weight: 700;
        color: #FFFFFF;
        line-height: 1.2;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.55);
      }
      .gkd-cin-session-sub {
        font-size: 0.72rem;
        font-weight: 600;
        color: rgba(253, 230, 138, 0.92);
        letter-spacing: 0.03em;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        margin-top: 2px;
      }
      .gkd-cin-top-pills {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
      }
      .gkd-cin-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 11px;
        border-radius: 999px;
        background: rgba(15, 23, 42, 0.58);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #F8FAFC;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.04em;
        white-space: nowrap;
      }
      .gkd-cin-pill.is-earned {
        background: rgba(4, 120, 87, 0.8);
        border-color: rgba(110, 231, 183, 0.72);
        color: #ECFDF5;
      }

      /* Interactive Click Hit-Area for Stage Play/Pause */
      .gkd-cin-hitarea {
        position: absolute;
        inset: 54px 0 92px 0;
        z-index: 4;
        cursor: pointer;
      }

      /* Center Scene Storyboard Overlays */
      .gkd-cin-center-slot {
        position: absolute;
        inset: 58px 24px 136px 24px;
        z-index: 5;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;
      }
      .gkd-cin-card {
        max-width: min(640px, 94%);
        opacity: 0;
        transform: translateY(14px) scale(0.975);
        transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1), transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
        pointer-events: none;
      }
      .gkd-cin-card.is-active {
        opacity: 1;
        transform: translateY(0) scale(1);
      }

      /* Scene 1: Editorial Opening Slate */
      .gkd-cin-opening-slate {
        text-align: center;
        padding: 18px 26px;
        border-radius: 18px;
        background: linear-gradient(155deg, rgba(10, 14, 26, 0.66) 0%, rgba(15, 23, 42, 0.44) 100%);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(253, 230, 138, 0.28);
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.42);
      }
      .gkd-cin-eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: #FDE68A;
        margin-bottom: 8px;
      }
      .gkd-cin-slate-title {
        margin: 0;
        font-family: var(--font-display, 'Fraunces', Georgia, serif);
        font-size: clamp(1.18rem, 2.4vw, 1.72rem);
        font-weight: 800;
        line-height: 1.24;
        color: #FFFFFF;
        text-shadow: 0 2px 16px rgba(0, 0, 0, 0.48);
      }
      .gkd-cin-slate-phase {
        margin: 8px 0 0;
        font-size: 0.84rem;
        color: rgba(226, 232, 240, 0.9);
        line-height: 1.45;
      }

      /* Scene 2: Floating Golden Sacred Verse Card */
      .gkd-cin-verse-card {
        padding: 20px 26px;
        border-radius: 18px;
        background: linear-gradient(145deg, rgba(22, 16, 8, 0.82) 0%, rgba(12, 14, 24, 0.78) 100%);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1.5px solid rgba(251, 191, 36, 0.56);
        box-shadow:
          0 20px 52px rgba(0, 0, 0, 0.52),
          inset 0 1px 0 rgba(254, 243, 199, 0.24),
          0 0 36px rgba(245, 158, 11, 0.16);
        text-align: center;
      }
      .gkd-cin-verse-source {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: #FCD34D;
        margin-bottom: 10px;
      }
      .gkd-cin-verse-primary {
        font-family: var(--font-display, 'Fraunces', 'Noto Sans Tamil', Georgia, serif);
        font-size: clamp(0.98rem, 1.8vw, 1.26rem);
        font-weight: 700;
        line-height: 1.52;
        color: #FFFBEB;
        white-space: pre-line;
        margin-bottom: 6px;
        text-shadow: 0 2px 12px rgba(0, 0, 0, 0.45);
      }
      .gkd-cin-verse-translit {
        font-size: 0.8rem;
        font-style: italic;
        color: rgba(253, 230, 138, 0.82);
        white-space: pre-line;
        margin-bottom: 10px;
      }
      .gkd-cin-verse-meaning {
        font-size: clamp(0.8rem, 1.25vw, 0.92rem);
        line-height: 1.54;
        color: rgba(241, 245, 249, 0.94);
        border-top: 1px solid rgba(251, 191, 36, 0.24);
        padding-top: 10px;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      /* Scene 3: Minimal Floating Chapter Banner */
      .gkd-cin-chapter-badge {
        align-self: flex-start;
        margin-top: 6px;
        padding: 10px 18px;
        border-radius: 999px;
        background: rgba(10, 14, 24, 0.62);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.18);
        color: #F8FAFC;
        font-size: 0.82rem;
        font-weight: 700;
        letter-spacing: 0.03em;
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
      }
      .gkd-cin-chapter-badge span {
        color: #FDE68A;
        margin-right: 6px;
      }

      /* Scene 4: Honest Daily Practice Steps Card */
      .gkd-cin-practice-card {
        width: min(600px, 94%);
        padding: 16px 20px;
        border-radius: 16px;
        background: rgba(9, 14, 26, 0.74);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(110, 231, 183, 0.36);
        box-shadow: 0 18px 46px rgba(0, 0, 0, 0.48);
      }
      .gkd-cin-practice-list {
        list-style: none;
        margin: 8px 0 0;
        padding: 0;
        display: grid;
        gap: 7px;
      }
      .gkd-cin-practice-list li {
        display: flex;
        align-items: flex-start;
        gap: 9px;
        font-size: clamp(0.76rem, 1.15vw, 0.86rem);
        line-height: 1.42;
        color: rgba(241, 245, 249, 0.94);
        background: rgba(255, 255, 255, 0.05);
        padding: 7px 10px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.08);
      }
      .gkd-cin-step-num {
        width: 20px;
        height: 20px;
        border-radius: 50%;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: rgba(16, 185, 129, 0.25);
        border: 1px solid rgba(110, 231, 183, 0.55);
        color: #6EE7B7;
        font-size: 11px;
        font-weight: 800;
        margin-top: 1px;
      }

      /* Scene 5: 3D Recovery Crest Medallion Reveal */
      .gkd-cin-crest-reveal {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 16px 24px;
        border-radius: 20px;
        background: radial-gradient(circle at 50% 35%, rgba(251, 191, 36, 0.16) 0%, rgba(10, 14, 26, 0.78) 70%);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1.5px solid rgba(251, 191, 36, 0.45);
        box-shadow: 0 22px 54px rgba(0, 0, 0, 0.52);
        pointer-events: auto;
      }
      .gkd-cin-medallion-shell {
        position: relative;
        width: 116px;
        height: 116px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 10px;
        perspective: 680px;
      }
      .gkd-cin-medallion-halo {
        position: absolute;
        inset: -8px;
        border-radius: 50%;
        background: conic-gradient(from 0deg, rgba(251, 191, 36, 0.05), rgba(253, 230, 138, 0.85), rgba(245, 158, 11, 0.15), rgba(253, 230, 138, 0.75), rgba(251, 191, 36, 0.05));
        filter: blur(4px);
        animation: gkdCinHaloSpin 9s linear infinite;
      }
      .gkd-cin-medallion-disc {
        position: relative;
        width: 108px;
        height: 108px;
        border-radius: 50%;
        padding: 7px;
        background: radial-gradient(circle at 30% 25%, rgba(254, 243, 199, 0.34), rgba(15, 23, 42, 0.86));
        border: 2px solid rgba(251, 191, 36, 0.85);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55), 0 0 26px rgba(251, 191, 36, 0.38);
        animation: gkdCinMedallion3d 5.4s ease-in-out infinite;
      }
      .gkd-cin-medallion-disc img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        display: block;
        filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.45));
      }
      @keyframes gkdCinHaloSpin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes gkdCinMedallion3d {
        0%, 100% { transform: translateY(0px) rotateY(-10deg) rotateX(4deg); }
        50% { transform: translateY(-6px) rotateY(10deg) rotateX(-3deg); }
      }
      .gkd-cin-crest-name {
        font-family: var(--font-display, 'Fraunces', Georgia, serif);
        font-size: clamp(1rem, 1.7vw, 1.24rem);
        font-weight: 800;
        color: #FEF3C7;
        margin: 0;
      }
      .gkd-cin-crest-sub {
        font-size: 0.78rem;
        color: rgba(226, 232, 240, 0.9);
        margin: 4px 0 0;
      }
      .gkd-cin-complete-btn {
        margin-top: 10px;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 7px 14px;
        border-radius: 999px;
        border: 1px solid rgba(110, 231, 183, 0.65);
        background: linear-gradient(135deg, #059669 0%, #047857 100%);
        color: #FFFFFF;
        font-size: 12px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 8px 20px rgba(4, 120, 87, 0.42);
        transition: transform 0.16s ease, filter 0.16s ease;
      }
      .gkd-cin-complete-btn:hover {
        transform: translateY(-1px);
        filter: brightness(1.08);
      }

      /* Inviting Glass Center Play CTA Overlay */
      .gkd-cin-play-overlay {
        position: absolute;
        inset: 0;
        z-index: 7;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 14px;
        padding: 20px;
        background: radial-gradient(circle at 50% 50%, rgba(7, 9, 15, 0.22) 0%, rgba(7, 9, 15, 0.56) 100%);
        transition: opacity 0.35s ease, visibility 0.35s ease;
        cursor: pointer;
      }
      .gkd-cin-play-overlay.is-hidden {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
      }
      .gkd-cin-center-slot.is-obscured {
        opacity: 0;
        transition: opacity 0.28s ease;
      }
      .gkd-cin-play-hero-btn {
        display: inline-flex;
        align-items: center;
        gap: 14px;
        padding: 13px 22px 13px 15px;
        border-radius: 999px;
        border: 1.5px solid rgba(253, 230, 138, 0.55);
        background: rgba(11, 15, 28, 0.76);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        color: #FFFFFF;
        cursor: pointer;
        box-shadow: 0 18px 44px rgba(0, 0, 0, 0.52), 0 0 0 6px rgba(251, 191, 36, 0.12);
        transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
        text-align: left;
        max-width: 92%;
      }
      .gkd-cin-play-hero-btn:hover {
        transform: scale(1.03);
        background: rgba(15, 23, 42, 0.88);
        box-shadow: 0 22px 52px rgba(0, 0, 0, 0.6), 0 0 0 8px rgba(251, 191, 36, 0.2);
      }
      .gkd-cin-play-orb {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #D97706 0%, #9F1239 100%);
        color: #FFFFFF;
        box-shadow: 0 8px 22px rgba(159, 18, 57, 0.5);
        padding-left: 2px;
      }
      .gkd-cin-play-copy-main {
        font-family: var(--font-display, 'Fraunces', Georgia, serif);
        font-size: clamp(0.92rem, 1.5vw, 1.08rem);
        font-weight: 700;
        color: #FFFFFF;
        line-height: 1.2;
      }
      .gkd-cin-play-copy-sub {
        font-size: 0.76rem;
        color: #FDE68A;
        margin-top: 3px;
        font-weight: 600;
      }

      /* Live Lower-Third Glass Subtitle Bar */
      .gkd-cin-subtitle-wrap {
        position: absolute;
        left: 18px;
        right: 18px;
        bottom: 84px;
        z-index: 6;
        display: flex;
        justify-content: center;
        pointer-events: none;
        transition: opacity 0.3s ease, transform 0.3s ease;
      }
      .gkd-cin-subtitle-wrap.is-hidden {
        opacity: 0;
        transform: translateY(8px);
      }
      .gkd-cin-subtitle-box {
        max-width: min(760px, 100%);
        padding: 9px 16px 10px;
        border-radius: 13px;
        background: rgba(7, 10, 18, 0.76);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-top: 1px solid rgba(253, 230, 138, 0.34);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.42);
        text-align: center;
      }
      .gkd-cin-sub-tag {
        display: inline-block;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: #FCD34D;
        margin-bottom: 3px;
      }
      .gkd-cin-sub-text {
        font-size: clamp(0.8rem, 1.25vw, 0.94rem);
        line-height: 1.48;
        color: #F8FAFC;
        font-weight: 500;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      /* Bottom MasterClass Cinema Control Deck */
      .gkd-cin-controls {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 8;
        padding: 10px 16px 12px;
        background: linear-gradient(180deg, rgba(7, 9, 15, 0) 0%, rgba(7, 9, 15, 0.84) 36%, rgba(7, 9, 15, 0.96) 100%);
      }

      /* 5-Segment Interactive Scene Progress Bar */
      .gkd-cin-segments {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 6px;
        margin-bottom: 10px;
      }
      .gkd-cin-seg {
        position: relative;
        padding: 6px 0;
        background: transparent;
        border: none;
        cursor: pointer;
        text-align: left;
      }
      .gkd-cin-seg-track {
        height: 4.5px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.22);
        overflow: hidden;
        transition: height 0.16s ease, background 0.16s ease;
      }
      .gkd-cin-seg:hover .gkd-cin-seg-track,
      .gkd-cin-seg.is-current .gkd-cin-seg-track {
        height: 6px;
        background: rgba(255, 255, 255, 0.32);
      }
      .gkd-cin-seg-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: linear-gradient(90deg, #F59E0B 0%, #FDE68A 100%);
        transition: width 0.2s linear;
      }
      .gkd-cin-seg.is-done .gkd-cin-seg-fill {
        width: 100%;
        background: linear-gradient(90deg, #10B981 0%, #F59E0B 100%);
      }
      .gkd-cin-seg-tip {
        position: absolute;
        left: 50%;
        bottom: 16px;
        transform: translateX(-50%) translateY(4px);
        padding: 3px 8px;
        border-radius: 6px;
        background: rgba(15, 23, 42, 0.94);
        border: 1px solid rgba(255, 255, 255, 0.16);
        color: #F8FAFC;
        font-size: 10.5px;
        font-weight: 600;
        white-space: nowrap;
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.16s ease, transform 0.16s ease;
      }
      .gkd-cin-seg:hover .gkd-cin-seg-tip {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }

      /* Controls Bar Row */
      .gkd-cin-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        flex-wrap: wrap;
      }
      .gkd-cin-bar-left,
      .gkd-cin-bar-right {
        display: flex;
        align-items: center;
        gap: 7px;
        flex-wrap: wrap;
      }
      .gkd-cin-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 32px;
        padding: 0 10px;
        border-radius: 9px;
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: rgba(255, 255, 255, 0.09);
        color: #F8FAFC;
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 700;
        cursor: pointer;
        transition: background 0.14s ease, border-color 0.14s ease, transform 0.14s ease;
        white-space: nowrap;
      }
      .gkd-cin-btn:hover {
        background: rgba(255, 255, 255, 0.2);
        border-color: rgba(255, 255, 255, 0.34);
      }
      .gkd-cin-btn.is-primary {
        width: 36px;
        height: 36px;
        padding: 0;
        border-radius: 50%;
        border: none;
        background: linear-gradient(135deg, #D97706 0%, #9F1239 100%);
        color: #FFFFFF;
        box-shadow: 0 6px 18px rgba(159, 18, 57, 0.45);
      }
      .gkd-cin-btn.is-primary:hover {
        transform: scale(1.06);
        filter: brightness(1.08);
      }
      .gkd-cin-btn.is-active {
        background: rgba(251, 191, 36, 0.22);
        border-color: rgba(251, 191, 36, 0.65);
        color: #FEF3C7;
      }
      .gkd-cin-btn.is-voice {
        background: rgba(15, 23, 42, 0.72);
        border-color: rgba(253, 230, 138, 0.38);
        color: #FEF3C7;
        padding: 0 11px;
      }
      .gkd-cin-btn.is-icon {
        width: 32px;
        padding: 0;
      }

      /* Mini Audio Equalizer & Status */
      .gkd-cin-status {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 11.5px;
        font-weight: 600;
        color: rgba(226, 232, 240, 0.92);
        padding-left: 4px;
      }
      .gkd-cin-eq {
        display: inline-flex;
        align-items: flex-end;
        gap: 2px;
        height: 13px;
      }
      .gkd-cin-eq i {
        display: block;
        width: 2.5px;
        height: 3.5px;
        border-radius: 2px;
        background: #FBBF24;
        transition: height 0.2s ease;
      }
      .gkd-cin-eq.is-live i {
        animation: gkdCinEq 0.72s ease-in-out infinite alternate;
      }
      .gkd-cin-eq.is-live i:nth-child(2) { animation-delay: 0.16s; }
      .gkd-cin-eq.is-live i:nth-child(3) { animation-delay: 0.34s; }
      .gkd-cin-eq.is-live i:nth-child(4) { animation-delay: 0.48s; }
      @keyframes gkdCinEq {
        from { height: 3px; }
        to { height: 13px; }
      }

      /* Loading Spinner */
      .gkd-cin-spin {
        width: 16px;
        height: 16px;
        border: 2px solid rgba(255, 255, 255, 0.32);
        border-top-color: #FFFFFF;
        border-radius: 50%;
        animation: gkdCinSpin 0.75s linear infinite;
      }
      @keyframes gkdCinSpin {
        to { transform: rotate(360deg); }
      }

      @media (max-width: 720px) {
        .gkd-cin-stage {
          min-height: 360px;
          aspect-ratio: auto;
          height: 430px;
        }
        .gkd-cin-topbar {
          padding: 10px 12px;
        }
        .gkd-cin-mini-crest {
          width: 32px;
          height: 32px;
        }
        .gkd-cin-center-slot {
          inset: 52px 12px 132px 12px;
        }
        .gkd-cin-verse-card,
        .gkd-cin-opening-slate,
        .gkd-cin-practice-card {
          padding: 12px 14px;
        }
        .gkd-cin-medallion-shell {
          width: 84px;
          height: 84px;
          margin-bottom: 6px;
        }
        .gkd-cin-medallion-disc {
          width: 78px;
          height: 78px;
        }
        .gkd-cin-subtitle-wrap {
          left: 10px;
          right: 10px;
          bottom: 86px;
        }
        .gkd-cin-controls {
          padding: 8px 10px 10px;
        }
        .gkd-cin-status-label {
          display: none;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* =====================================================================
     STORYBOARD BUILDER (5 Sequential Narrative Scenes from book & session)
     ===================================================================== */
  function buildStoryboard(base, book, session) {
    const sNum = (session && session.session_num) || 1;
    const rawFallbacks = [
      (book && book.recovery_image) || "recovery_calm_waters.jpg",
      "arc_quiet_breath_pause.jpg",
      "recovery_sacred_mantra.jpg",
      "arc_honest_journal_dawn.jpg",
      "arc_sunlit_walk_freedom.jpg",
    ];
    const customList = Array.isArray(book && book.storyboard_scenes)
      ? book.storyboard_scenes
      : [];

    const sceneImages = [0, 1, 2, 3, 4].map((idx) =>
      resolveRecoveryImage(base, customList[idx] || rawFallbacks[idx])
    );

    const anchor = (session && session.sacred_anchor) || {};
    const parasEn = Array.isArray(session && session.counseling_paragraphs_en)
      ? session.counseling_paragraphs_en.filter(Boolean)
      : [];
    const parasTa = Array.isArray(session && session.counseling_paragraphs_ta)
      ? session.counseling_paragraphs_ta.filter(Boolean)
      : [];

    const splitEn = parasEn.length >= 2 ? Math.ceil(parasEn.length / 2) : parasEn.length;
    const splitTa = parasTa.length >= 2 ? Math.ceil(parasTa.length / 2) : parasTa.length;

    const firstHalfEn = parasEn.slice(0, splitEn).join(" ") || (book && book.karmic_test_summary_en) || "";
    const secondHalfEn = parasEn.slice(splitEn).join(" ");
    const firstHalfTa = parasTa.slice(0, splitTa).join(" ") || (book && book.karmic_test_summary_ta) || firstHalfEn;
    const secondHalfTa = parasTa.slice(splitTa).join(" ");

    const stepsEn = Array.isArray(session && session.practice_protocol_en)
      ? session.practice_protocol_en.filter(Boolean)
      : [];
    const stepsTa = Array.isArray(session && session.practice_protocol_ta)
      ? session.practice_protocol_ta.filter(Boolean)
      : [];

    const stepsSpokenEn = stepsEn.length
      ? "Today's honest practice: " + stepsEn.map((st, idx) => `Step ${idx + 1}. ${st}`).join(" ")
      : "";
    const stepsSpokenTa = stepsTa.length
      ? "இன்றைய நேர்மையான பயிற்சி: " + stepsTa.map((st, idx) => `படி ${idx + 1}. ${st}`).join(" ")
      : stepsSpokenEn;

    const titleEn = (session && session.title_en) || (book && book.book_title_en) || "Recovery Session";
    const titleTa = (session && session.title_ta) || (book && book.book_title_ta) || titleEn;
    const phaseEn = (session && session.phase_en) || "Guided Reflection";
    const phaseTa = (session && session.phase_ta) || phaseEn;

    const openEn = `Session ${sNum}: ${titleEn}. ${(session && session.opening_dialogue_en) || ""}`;
    const openTa = `அமர்வு ${sNum}: ${titleTa}. ${(session && session.opening_dialogue_ta) || (session && session.opening_dialogue_en) || ""}`;

    const verseSpokenEn = anchor.meaning_en
      ? `Sacred Wisdom Anchor from ${anchor.source_en || "Vedic wisdom"}. ${anchor.meaning_en}`
      : (book && book.karmic_test_summary_en) || titleEn;
    const verseSpokenTa = anchor.meaning_ta || anchor.verse_ta
      ? `மறைமொழி நங்கூரம்: ${anchor.source_ta || anchor.source_en || ""}. ${anchor.verse_ta || ""} இதன் பொருள்: ${anchor.meaning_ta || anchor.meaning_en || ""}`
      : verseSpokenEn;

    const practiceNarrEn = [secondHalfEn, stepsSpokenEn].filter(Boolean).join(" ") || firstHalfEn;
    const practiceNarrTa = [secondHalfTa, stepsSpokenTa].filter(Boolean).join(" ") || firstHalfTa;

    const badgeEn = (book && book.badge_en) || "Recovery Crest";
    const badgeTa = (book && book.badge_ta) || badgeEn;

    const graceNarrEn = `Sixty-second Grace Reset. ${(session && session.grace_reset_en) || ""} Carry this calm breath forward as you earn your ${badgeEn}.`;
    const graceNarrTa = `அறுபது விநாடி அமைதி மீட்பு. ${(session && session.grace_reset_ta) || (session && session.grace_reset_en) || ""} இந்த அமைதி மூச்சோடு உங்களின் ${badgeTa} பயணத்தை உறுதியாகத் தொடருங்கள்.`;

    return [
      {
        id: "opening",
        index: 0,
        image: sceneImages[0],
        shortEn: "1. Opening",
        shortTa: "1. தொடக்கம்",
        tagEn: `Session ${sNum} · Opening`,
        tagTa: `அமர்வு ${sNum} · தொடக்கம்`,
        titleEn,
        titleTa,
        phaseEn,
        phaseTa,
        textEn: cleanText(openEn),
        textTa: cleanText(openTa),
      },
      {
        id: "anchor",
        index: 1,
        image: sceneImages[1],
        shortEn: "2. Sacred Anchor",
        shortTa: "2. மறைமொழி",
        tagEn: `Session ${sNum} · Sacred Wisdom Anchor`,
        tagTa: `அமர்வு ${sNum} · மறைமொழி நங்கூரம்`,
        anchor,
        textEn: cleanText(verseSpokenEn),
        textTa: cleanText(verseSpokenTa),
      },
      {
        id: "detour",
        index: 2,
        image: sceneImages[2],
        shortEn: "3. Understanding",
        shortTa: "3. தெளிவு",
        tagEn: `Session ${sNum} · Understanding the Detour`,
        tagTa: `அமர்வு ${sNum} · திசைமாற்றத்தை உணர்தல்`,
        phaseEn,
        phaseTa,
        textEn: cleanText(firstHalfEn || titleEn),
        textTa: cleanText(firstHalfTa || titleTa),
      },
      {
        id: "practice",
        index: 3,
        image: sceneImages[3],
        shortEn: "4. Daily Practice",
        shortTa: "4. பயிற்சி",
        tagEn: `Session ${sNum} · Honest Daily Practice`,
        tagTa: `அமர்வு ${sNum} · இன்றைய நேர்மையான பயிற்சி`,
        stepsEn,
        stepsTa,
        textEn: cleanText(practiceNarrEn || titleEn),
        textTa: cleanText(practiceNarrTa || titleTa),
      },
      {
        id: "grace",
        index: 4,
        image: sceneImages[4],
        shortEn: "5. Grace & Crest",
        shortTa: "5. அமைதி & பதக்கம்",
        tagEn: `Session ${sNum} · 60-Second Grace Reset`,
        tagTa: `அமர்வு ${sNum} · 60-விநாடி அமைதி மீட்பு`,
        badgeEn,
        badgeTa,
        textEn: cleanText(graceNarrEn),
        textTa: cleanText(graceNarrTa),
      },
    ];
  }

  /* =====================================================================
     CINEMA CONTROLLER INSTANCE
     ===================================================================== */
  function createCinemaInstance(hostEl, opts) {
    const options = opts || {};
    const base = String(options.base || window.VWA_ROOT || "../..").replace(/\/$/, "");
    const book = options.book || {};
    const session = options.session || (Array.isArray(book.sessions) && book.sessions[0]) || {};
    const initialTa = Boolean(options.isTa);
    const unlocked = Boolean(options.unlocked);
    const completedCount = Number(options.completedCount || 0);
    const totalSessions = Number(
      options.totalSessions || (Array.isArray(book.sessions) && book.sessions.length) || 6
    );
    const studentName = cleanText(options.studentName || "");
    const onCompleteSession =
      typeof options.onCompleteSession === "function" ? options.onCompleteSession : null;

    // Resolve default male & female Deepgram Aura-2 speakers from book metadata
    const bookSpeaker = String(book.voice_speaker || book.speaker || "").toLowerCase().trim();
    const bookGender = String(book.voice_gender || book.gender || "").toLowerCase().trim();
    const maleSpeaker = MALE_SPEAKERS.includes(bookSpeaker) ? bookSpeaker : "orion";
    const femaleSpeaker = FEMALE_SPEAKERS.includes(bookSpeaker) ? bookSpeaker : "athena";

    // Default narrator mode
    let voiceMode = initialTa
      ? "tamil"
      : bookGender === "female" || FEMALE_SPEAKERS.includes(bookSpeaker)
      ? "female"
      : "male";

    let speedIdx = 1; // 1.0x
    let playbackRate = SPEED_OPTIONS[speedIdx];
    let captionsOn = true;

    const scenes = buildStoryboard(base, book, session);
    const badgeUrl = `${base}/assets/badges/${encodeURIComponent(book.id || "pure-prana")}.png?v=8.0`;
    const fallbackImgUrl = `${base}/assets/recovery/recovery_calm_waters.jpg`;

    // Preload all 5 storyboard Nano3 images silently
    scenes.forEach((sc) => {
      const pre = new Image();
      pre.src = sc.image;
    });

    // Runtime state
    let destroyed = false;
    let currentSceneIdx = 0;
    let currentChunkIdx = 0;
    let currentSceneProgress = 0;
    let isPlaying = false;
    let isPaused = false;
    let isLoadingAudio = false;
    let hasStartedOnce = false;
    let activeLayer = "A"; // Alternates A <-> B for 1.4s crossfades
    let sceneStartedAt = performance.now();
    let playbackSeq = 0;

    // Audio, fetch & timer resource tracking for leak-free destroy()
    let currentAudio = null;
    let fallbackTimer = null;
    let dimTimer = null;
    const activeObjectUrls = new Set();
    const activeControllers = new Set();
    const ttsCache = new Map(); // cacheKey -> Promise<Blob | null>

    // Canvas / Animation state
    let rafId = null;
    let resizeObs = null;
    let motes = [];
    let canvasW = 960;
    let canvasH = 540;
    let lastFrameTime = performance.now();
    let auraEnergy = 0.25;
    let targetAuraEnergy = 0.25;

    function useTamilContent() {
      return voiceMode === "tamil";
    }

    function uiTa() {
      return initialTa || voiceMode === "tamil";
    }

    function t(en, ta) {
      return uiTa() ? ta || en : en || ta;
    }

    function getSceneChunks(sceneIdx) {
      const sc = scenes[sceneIdx];
      if (!sc) return [];
      const isTamilVoice = useTamilContent();
      const text = isTamilVoice ? sc.textTa || sc.textEn : sc.textEn || sc.textTa;
      const limit = isTamilVoice ? 520 : 600;
      return chunkNarration(text, limit);
    }

    function getVoiceBadgeLabel() {
      if (voiceMode === "male") return `Male · ${SPEAKER_LABELS[maleSpeaker] || capitalize(maleSpeaker)}`;
      if (voiceMode === "female") return `Female · ${SPEAKER_LABELS[femaleSpeaker] || capitalize(femaleSpeaker)}`;
      return "தமிழ் · Free TTS";
    }

    function getPlayOverlaySubtitle() {
      if (voiceMode === "male") {
        return `Deep Male Voice (${SPEAKER_LABELS[maleSpeaker] || "Orion"}) · 5-Scene Animated Film`;
      }
      if (voiceMode === "female") {
        return `Warm Female Voice (${SPEAKER_LABELS[femaleSpeaker] || "Athena"}) · 5-Scene Animated Film`;
      }
      return "தமிழ் குரல் வழிகாட்டல் (Google Free TTS) · 5-காட்சி அனிமேஷன் படம்";
    }

    /* =====================================================================
       DOM CONSTRUCTION
       ===================================================================== */
    injectStyles();

    const sNum = session.session_num || 1;
    const courseTitle = initialTa
      ? book.book_title_ta || book.book_title_en || "Recovery Sanctuary"
      : book.book_title_en || book.book_title_ta || "Recovery Sanctuary";
    const sessionHeading = initialTa
      ? session.title_ta || session.title_en || ""
      : session.title_en || session.title_ta || "";

    hostEl.innerHTML = `
      <div class="gkd-cin-stage" tabindex="0" role="region" aria-label="${esc(courseTitle)} Narrated Cinema">
        <!-- Dual Crossfading Nano3 Image Layers -->
        <div class="gkd-cin-backdrop">
          <div class="gkd-cin-layer is-visible" data-layer="A">
            <img src="${esc(scenes[0].image)}" alt="${esc(courseTitle)}" decoding="async">
          </div>
          <div class="gkd-cin-layer" data-layer="B">
            <img src="${esc(scenes[1] ? scenes[1].image : scenes[0].image)}" alt="" decoding="async">
          </div>
        </div>

        <!-- 60fps Atmospheric Golden Dawn Canvas -->
        <canvas class="gkd-cin-canvas" aria-hidden="true"></canvas>

        <!-- Minimal Film Scrim -->
        <div class="gkd-cin-scrim" aria-hidden="true"></div>

        <!-- Top Translucent Glass Bar -->
        <div class="gkd-cin-topbar">
          <div class="gkd-cin-brand">
            <div class="gkd-cin-mini-crest">
              <img src="${esc(badgeUrl)}" alt="${esc(book.badge_en || "Recovery Crest")}" loading="lazy">
            </div>
            <div class="gkd-cin-meta">
              <div class="gkd-cin-course-title">${esc(courseTitle)}</div>
              <div class="gkd-cin-session-sub" data-el="sessionSub">
                ${esc(t(`Session ${sNum}/${totalSessions} · ${sessionHeading}`, `அமர்வு ${sNum}/${totalSessions} · ${sessionHeading}`))}
              </div>
            </div>
          </div>
          <div class="gkd-cin-top-pills">
            <span class="gkd-cin-pill ${unlocked ? "is-earned" : ""}">
              ${unlocked
                ? `★ ${esc(t("Crest Earned", "பதக்கம் பெற்றது"))}`
                : `${completedCount}/${totalSessions} ${esc(t("Sessions", "அமர்வுகள்"))}`}
            </span>
          </div>
        </div>

        <!-- Clickable Stage Body -->
        <div class="gkd-cin-hitarea" data-el="hitArea" title="${esc(t("Click to Play / Pause", "இயக்க / நிறுத்த கிளிக் செய்க"))}"></div>

        <!-- Center Dynamic Storyboard Card Slot -->
        <div class="gkd-cin-center-slot" data-el="centerSlot"></div>

        <!-- Inviting Center Play CTA Overlay -->
        <div class="gkd-cin-play-overlay" data-el="playOverlay">
          <button type="button" class="gkd-cin-play-hero-btn" data-el="heroPlayBtn">
            <span class="gkd-cin-play-orb">${SVG_PLAY_LG}</span>
            <span>
              <span class="gkd-cin-play-copy-main" style="display:block;" data-el="heroPlayTitle">
                ${esc(t(`Play Narrated Session ${sNum}`, `அமர்வு ${sNum} குரல் படத்தை இயக்கு`))}
              </span>
              <span class="gkd-cin-play-copy-sub" style="display:block;" data-el="heroPlaySub">
                ${esc(getPlayOverlaySubtitle())}
              </span>
            </span>
          </button>
        </div>

        <!-- Live Lower-Third Glass Subtitle Bar -->
        <div class="gkd-cin-subtitle-wrap is-hidden" data-el="subtitleWrap" aria-live="polite">
          <div class="gkd-cin-subtitle-box">
            <div class="gkd-cin-sub-tag" data-el="subTag"></div>
            <div class="gkd-cin-sub-text" data-el="subText"></div>
          </div>
        </div>

        <!-- Bottom MasterClass Cinema Control Deck -->
        <div class="gkd-cin-controls" data-el="controls">
          <div class="gkd-cin-segments" role="tablist" aria-label="Storyboard Scenes" data-el="segments">
            ${scenes
              .map(
                (sc, idx) => `
              <button type="button" class="gkd-cin-seg ${idx === 0 ? "is-current" : ""}" data-scene-idx="${idx}" aria-label="${esc(t(sc.shortEn, sc.shortTa))}">
                <span class="gkd-cin-seg-tip">${esc(t(sc.shortEn, sc.shortTa))}</span>
                <div class="gkd-cin-seg-track"><div class="gkd-cin-seg-fill" data-seg-fill="${idx}"></div></div>
              </button>`
              )
              .join("")}
          </div>

          <div class="gkd-cin-bar">
            <div class="gkd-cin-bar-left">
              <button type="button" class="gkd-cin-btn is-primary" data-el="playBtn" aria-label="Play or Pause">
                ${SVG_PLAY}
              </button>
              <button type="button" class="gkd-cin-btn is-icon" data-el="restartBtn" title="${esc(t("Restart Session Film", "மீண்டும் தொடக்கத்திலிருந்து இயக்கு"))}" aria-label="Restart">
                ${SVG_RESTART}
              </button>
              <div class="gkd-cin-status">
                <span class="gkd-cin-eq" data-el="eqBars"><i></i><i></i><i></i><i></i></span>
                <span data-el="sceneCounter">1 / 5</span>
                <span class="gkd-cin-status-label" data-el="statusLabel" style="opacity:.78;"></span>
              </div>
            </div>

            <div class="gkd-cin-bar-right">
              <button type="button" class="gkd-cin-btn is-voice" data-el="voiceBtn" title="${esc(t("Switch Narrator Voice (Male / Female / Tamil)", "குரலை மாற்று (ஆண் / பெண் / தமிழ்)"))}">
                ${SVG_VOICE}
                <span data-el="voiceLabel">${esc(getVoiceBadgeLabel())}</span>
              </button>
              <button type="button" class="gkd-cin-btn" data-el="speedBtn" title="${esc(t("Narration Speed", "வேகம்"))}">
                1.0x
              </button>
              <button type="button" class="gkd-cin-btn is-active" data-el="ccBtn" title="${esc(t("Toggle Captions", "துணை எழுத்து"))}">
                CC
              </button>
              <button type="button" class="gkd-cin-btn is-icon" data-el="fsBtn" title="${esc(t("Fullscreen", "முழுத்திரை"))}" aria-label="Fullscreen">
                ${SVG_FULLSCREEN}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Element handles
    const stageEl = hostEl.querySelector(".gkd-cin-stage");
    const layerAEl = stageEl.querySelector('[data-layer="A"]');
    const layerBEl = stageEl.querySelector('[data-layer="B"]');
    const imgAEl = layerAEl.querySelector("img");
    const imgBEl = layerBEl.querySelector("img");
    const canvasEl = stageEl.querySelector(".gkd-cin-canvas");
    const ctx = canvasEl.getContext("2d");
    const hitAreaEl = stageEl.querySelector('[data-el="hitArea"]');
    const centerSlotEl = stageEl.querySelector('[data-el="centerSlot"]');
    const playOverlayEl = stageEl.querySelector('[data-el="playOverlay"]');
    const heroPlayBtn = stageEl.querySelector('[data-el="heroPlayBtn"]');
    const heroPlaySub = stageEl.querySelector('[data-el="heroPlaySub"]');
    const subtitleWrapEl = stageEl.querySelector('[data-el="subtitleWrap"]');
    const subTagEl = stageEl.querySelector('[data-el="subTag"]');
    const subTextEl = stageEl.querySelector('[data-el="subText"]');
    const playBtn = stageEl.querySelector('[data-el="playBtn"]');
    const restartBtn = stageEl.querySelector('[data-el="restartBtn"]');
    const eqBarsEl = stageEl.querySelector('[data-el="eqBars"]');
    const sceneCounterEl = stageEl.querySelector('[data-el="sceneCounter"]');
    const statusLabelEl = stageEl.querySelector('[data-el="statusLabel"]');
    const voiceBtn = stageEl.querySelector('[data-el="voiceBtn"]');
    const voiceLabelEl = stageEl.querySelector('[data-el="voiceLabel"]');
    const speedBtn = stageEl.querySelector('[data-el="speedBtn"]');
    const ccBtn = stageEl.querySelector('[data-el="ccBtn"]');
    const fsBtn = stageEl.querySelector('[data-el="fsBtn"]');
    const segButtons = Array.from(stageEl.querySelectorAll(".gkd-cin-seg"));
    const segFills = Array.from(stageEl.querySelectorAll("[data-seg-fill]"));

    // Resilient image fallback handlers
    const attachImgFallback = (img) => {
      img.onerror = () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = "1";
        img.src = fallbackImgUrl;
      };
    };
    attachImgFallback(imgAEl);
    attachImgFallback(imgBEl);

    /* =====================================================================
       ATMOSPHERIC 60FPS CANVAS (Golden Dawn Motes + Sunrise Aura + Vignette)
       ===================================================================== */
    function initMotes(w, h) {
      const count = w < 640 ? 28 : 44;
      motes = [];
      for (let i = 0; i < count; i++) {
        const depth = 0.35 + Math.random() * 0.95; // 3-plane parallax feel
        motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: (1.1 + Math.random() * 2.7) * depth,
          vy: -(6 + Math.random() * 14) * depth,
          vx: (Math.random() - 0.5) * 6 * depth,
          phase: Math.random() * Math.PI * 2,
          sway: 8 + Math.random() * 16,
          alpha: 0.16 + Math.random() * 0.42,
          hue: Math.random() > 0.35 ? "253, 230, 138" : "251, 191, 36",
          depth,
        });
      }
    }

    function syncCanvasSize() {
      if (destroyed || !stageEl) return;
      const rect = stageEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasW = rect.width;
      canvasH = rect.height;
      const targetW = Math.round(canvasW * dpr);
      const targetH = Math.round(canvasH * dpr);
      if (canvasEl.width !== targetW || canvasEl.height !== targetH) {
        canvasEl.width = targetW;
        canvasEl.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!motes.length) initMotes(canvasW, canvasH);
    }

    function updateKenBurns(now) {
      const preset = CAMERA_PRESETS[currentSceneIdx % CAMERA_PRESETS.length];
      const elapsedSec = (now - sceneStartedAt) / 1000;
      // Smooth ping-pong cosine progression so motion stays endlessly alive even while ambient
      const cycle = 0.5 - 0.5 * Math.cos((elapsedSec / preset.dur) * Math.PI);
      const scale = preset.s0 + (preset.s1 - preset.s0) * cycle;
      const tx = preset.x0 + (preset.x1 - preset.x0) * cycle;
      const ty = preset.y0 + (preset.y1 - preset.y0) * cycle;

      const activeImg = activeLayer === "A" ? imgAEl : imgBEl;
      activeImg.style.transform = `translate3d(${tx.toFixed(3)}%, ${ty.toFixed(3)}%, 0) scale(${scale.toFixed(4)})`;
    }

    function drawFrame(now) {
      if (destroyed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      // 1. Update continuous 2.5D Ken Burns camera on active Nano3 layer
      updateKenBurns(now);

      // 2. Sync live progress bar smoothly if audio is playing
      if (isPlaying && !isPaused && currentAudio && currentAudio.duration > 0) {
        const chunks = getSceneChunks(currentSceneIdx);
        const totalC = Math.max(1, chunks.length);
        const chunkFrac = Math.min(1, Math.max(0, currentAudio.currentTime / currentAudio.duration));
        currentSceneProgress = Math.min(1, (currentChunkIdx + chunkFrac) / totalC);
        updateSegmentProgressUi();
      }

      // 3. Draw 60fps Atmospheric Canvas Overlay
      if (ctx && canvasW > 0 && canvasH > 0) {
        ctx.clearRect(0, 0, canvasW, canvasH);

        // Smooth aura breathing synced to active narration
        const speakingNow = isPlaying && !isPaused && !isLoadingAudio;
        targetAuraEnergy = speakingNow
          ? 0.58 + 0.22 * Math.sin(now * 0.0042) + 0.1 * Math.sin(now * 0.0115)
          : 0.24 + 0.08 * Math.sin(now * 0.0014);
        auraEnergy += (targetAuraEnergy - auraEnergy) * Math.min(1, dt * 4.5);

        // Warm radial sunrise aura
        const auraX = canvasW * (0.5 + 0.04 * Math.sin(now * 0.0005));
        const auraY = canvasH * 0.26;
        const auraR = Math.max(canvasW, canvasH) * (0.48 + auraEnergy * 0.14);
        const auraGrad = ctx.createRadialGradient(auraX, auraY, 8, auraX, auraY, auraR);
        auraGrad.addColorStop(0, `rgba(253, 224, 138, ${(0.16 * auraEnergy).toFixed(3)})`);
        auraGrad.addColorStop(0.45, `rgba(245, 158, 11, ${(0.075 * auraEnergy).toFixed(3)})`);
        auraGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.fillStyle = auraGrad;
        ctx.fillRect(0, 0, canvasW, canvasH);

        // Ascending golden dawn light motes with depth parallax
        const speedBoost = speakingNow ? 1.25 : 0.85;
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          m.y += m.vy * dt * speedBoost;
          m.x += (m.vx + Math.sin(now * 0.0008 + m.phase) * m.sway * 0.22) * dt;

          if (m.y < -12) {
            m.y = canvasH + 10;
            m.x = Math.random() * canvasW;
          }
          if (m.x < -12) m.x = canvasW + 10;
          if (m.x > canvasW + 12) m.x = -10;

          const twinkle = 0.55 + 0.45 * Math.sin(now * 0.0022 + m.phase);
          const alpha = m.alpha * twinkle * (0.78 + auraEnergy * 0.42);
          const rad = m.r * (1 + auraEnergy * 0.14);

          const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, rad * 3.1);
          g.addColorStop(0, `rgba(255, 251, 235, ${Math.min(0.95, alpha * 1.25).toFixed(3)})`);
          g.addColorStop(0.42, `rgba(${m.hue}, ${(alpha * 0.65).toFixed(3)})`);
          g.addColorStop(1, `rgba(${m.hue}, 0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(m.x, m.y, rad * 3.1, 0, Math.PI * 2);
          ctx.fill();
        }

        // Crisp subtle film vignette
        const vig = ctx.createRadialGradient(
          canvasW * 0.5,
          canvasH * 0.5,
          Math.min(canvasW, canvasH) * 0.34,
          canvasW * 0.5,
          canvasH * 0.5,
          Math.max(canvasW, canvasH) * 0.74
        );
        vig.addColorStop(0, "rgba(7, 9, 15, 0)");
        vig.addColorStop(1, "rgba(4, 6, 12, 0.46)");
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, canvasW, canvasH);
      }

      rafId = window.requestAnimationFrame(drawFrame);
    }

    /* =====================================================================
       SCENE VISUALS & CENTER OVERLAY RENDERER
       ===================================================================== */
    function crossfadeToSceneImage(sceneIdx) {
      const targetUrl = scenes[sceneIdx] ? scenes[sceneIdx].image : fallbackImgUrl;
      const incomingLayer = activeLayer === "A" ? "B" : "A";
      const incomingWrap = incomingLayer === "A" ? layerAEl : layerBEl;
      const outgoingWrap = activeLayer === "A" ? layerAEl : layerBEl;
      const incomingImg = incomingLayer === "A" ? imgAEl : imgBEl;

      sceneStartedAt = performance.now();
      const preset = CAMERA_PRESETS[sceneIdx % CAMERA_PRESETS.length];
      incomingImg.dataset.fallbackApplied = "";
      incomingImg.src = targetUrl;
      incomingImg.style.transform = `translate3d(${preset.x0}%, ${preset.y0}%, 0) scale(${preset.s0})`;

      activeLayer = incomingLayer;
      incomingWrap.classList.add("is-visible");
      outgoingWrap.classList.remove("is-visible");
    }

    function renderCenterOverlay(sceneIdx) {
      const sc = scenes[sceneIdx];
      if (!sc) return;
      const taMode = uiTa();
      let html = "";

      if (sc.id === "opening") {
        // Show editorial opening slate while playing or before start
        html = `
          <div class="gkd-cin-card gkd-cin-opening-slate">
            <div class="gkd-cin-eyebrow">✦ ${esc(taMode ? sc.tagTa : sc.tagEn)}</div>
            <h2 class="gkd-cin-slate-title">${esc(taMode ? sc.titleTa : sc.titleEn)}</h2>
            <p class="gkd-cin-slate-phase">${esc(taMode ? sc.phaseTa : sc.phaseEn)}</p>
          </div>
        `;
      } else if (sc.id === "anchor") {
        const a = sc.anchor || {};
        const srcLabel = taMode ? a.source_ta || a.source_en : a.source_en || a.source_ta;
        const primaryVerse = taMode
          ? a.verse_ta || a.translit || a.meaning_ta
          : a.verse_ta || a.translit || a.meaning_en;
        const secondaryLine = a.translit && a.verse_ta ? a.translit : "";
        const meaning = taMode ? a.meaning_ta || a.meaning_en : a.meaning_en || a.meaning_ta;
        html = `
          <div class="gkd-cin-card gkd-cin-verse-card">
            <div class="gkd-cin-verse-source">✦ ${esc(srcLabel || t("Sacred Wisdom Anchor", "மறைமொழி நங்கூரம்"))}</div>
            ${primaryVerse ? `<div class="gkd-cin-verse-primary">${esc(primaryVerse)}</div>` : ""}
            ${secondaryLine ? `<div class="gkd-cin-verse-translit">${esc(secondaryLine)}</div>` : ""}
            ${meaning ? `<div class="gkd-cin-verse-meaning">${esc(meaning)}</div>` : ""}
          </div>
        `;
      } else if (sc.id === "detour") {
        html = `
          <div class="gkd-cin-card gkd-cin-chapter-badge">
            <span>✦ ${esc(taMode ? sc.tagTa : sc.tagEn)}</span>
            ${esc(taMode ? sc.phaseTa : sc.phaseEn)}
          </div>
        `;
      } else if (sc.id === "practice") {
        const list = (taMode ? sc.stepsTa : sc.stepsEn) || [];
        const visibleSteps = list.slice(0, 3);
        if (visibleSteps.length) {
          html = `
            <div class="gkd-cin-card gkd-cin-practice-card">
              <div class="gkd-cin-eyebrow" style="margin-bottom:4px;color:#6EE7B7;">
                ✦ ${esc(taMode ? sc.tagTa : sc.tagEn)}
              </div>
              <ol class="gkd-cin-practice-list">
                ${visibleSteps
                  .map(
                    (st, i) => `
                  <li>
                    <span class="gkd-cin-step-num">${i + 1}</span>
                    <span>${esc(st)}</span>
                  </li>`
                  )
                  .join("")}
              </ol>
            </div>
          `;
        } else {
          html = `
            <div class="gkd-cin-card gkd-cin-chapter-badge">
              <span>✦</span> ${esc(taMode ? sc.tagTa : sc.tagEn)}
            </div>
          `;
        }
      } else if (sc.id === "grace") {
        const bName = taMode ? sc.badgeTa : sc.badgeEn;
        html = `
          <div class="gkd-cin-card gkd-cin-crest-reveal">
            <div class="gkd-cin-medallion-shell">
              <div class="gkd-cin-medallion-halo"></div>
              <div class="gkd-cin-medallion-disc">
                <img src="${esc(badgeUrl)}" alt="${esc(bName)}">
              </div>
            </div>
            <div class="gkd-cin-eyebrow" style="margin-bottom:4px;">
              ${esc(unlocked ? t("★ Recovery Crest Earned", "★ மீட்புப் பதக்கம் பெற்றது") : t("✦ 60-Second Grace Reset", "✦ 60-விநாடி அமைதி மீட்பு"))}
            </div>
            <h3 class="gkd-cin-crest-name">${esc(bName)}</h3>
            <p class="gkd-cin-crest-sub">
              ${esc(
                studentName
                  ? t(
                      `${studentName} · Session ${sNum} of ${totalSessions} · Breathe in steady grace`,
                      `${studentName} · அமர்வு ${sNum} / ${totalSessions} · அமைதி மூச்சோடு தொடருங்கள்`
                    )
                  : t(
                      `Session ${sNum} of ${totalSessions} · Breathe in steady grace`,
                      `அமர்வு ${sNum} / ${totalSessions} · அமைதி மூச்சோடு தொடருங்கள்`
                    )
              )}
            </p>
            ${
              onCompleteSession
                ? `<button type="button" class="gkd-cin-complete-btn" data-el="completeSessionBtn">
                     ${SVG_CHECK}
                     <span>${esc(t(`Mark Session ${sNum} Complete`, `அமர்வு ${sNum} நிறைவு செய்`))}</span>
                   </button>`
                : ""
            }
          </div>
        `;
      }

      centerSlotEl.innerHTML = html;

      // Bind Scene 5 completion CTA if present
      const doneBtn = centerSlotEl.querySelector('[data-el="completeSessionBtn"]');
      if (doneBtn && onCompleteSession) {
        doneBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          try {
            onCompleteSession(session);
          } catch {}
        });
      }

      // Trigger smooth spring entrance on next paint frame
      window.requestAnimationFrame(() => {
        if (destroyed) return;
        const card = centerSlotEl.querySelector(".gkd-cin-card");
        if (card) card.classList.add("is-active");
      });
    }

    function updateSubtitle(sceneIdx, text) {
      const sc = scenes[sceneIdx];
      if (!sc) return;
      const taMode = useTamilContent();
      subTagEl.textContent = taMode ? sc.tagTa : sc.tagEn;
      subTextEl.textContent = text || "";
      const shouldShow = captionsOn && Boolean(text) && (isPlaying || isPaused || hasStartedOnce);
      subtitleWrapEl.classList.toggle("is-hidden", !shouldShow);
    }

    function updateSegmentProgressUi() {
      segButtons.forEach((btn, idx) => {
        btn.classList.toggle("is-current", idx === currentSceneIdx);
        btn.classList.toggle("is-done", idx < currentSceneIdx);
        const fill = segFills[idx];
        if (!fill) return;
        if (idx < currentSceneIdx) {
          fill.style.width = "100%";
        } else if (idx === currentSceneIdx) {
          fill.style.width = `${Math.round(currentSceneProgress * 100)}%`;
        } else {
          fill.style.width = "0%";
        }
      });
      sceneCounterEl.textContent = `${currentSceneIdx + 1} / ${scenes.length}`;
    }

    function syncControlUi() {
      if (destroyed) return;
      const activeNow = isPlaying && !isPaused;
      stageEl.classList.toggle("is-playing", activeNow);

      // Show center Play CTA only before playback starts (or if autoplay was blocked),
      // so pausing mid-film keeps Sacred Verse / Practice / Recovery Crest unobstructed!
      const showOverlay = !isPlaying && !isLoadingAudio && !hasStartedOnce;
      playOverlayEl.classList.toggle("is-hidden", !showOverlay);
      centerSlotEl.classList.toggle("is-obscured", showOverlay);

      // Play / Pause / Loading icon on bottom bar
      if (isLoadingAudio) {
        playBtn.innerHTML = '<span class="gkd-cin-spin" aria-hidden="true"></span>';
      } else {
        playBtn.innerHTML = activeNow ? SVG_PAUSE : SVG_PLAY;
      }

      eqBarsEl.classList.toggle("is-live", activeNow && !isLoadingAudio);
      voiceLabelEl.textContent = getVoiceBadgeLabel();
      heroPlaySub.textContent = getPlayOverlaySubtitle();
      speedBtn.textContent = `${playbackRate}x`;
      ccBtn.classList.toggle("is-active", captionsOn);

      if (isLoadingAudio) {
        statusLabelEl.textContent = t("Preparing studio voice…", "குரல் தயாராகிறது…");
      } else if (activeNow) {
        statusLabelEl.textContent = t(scenes[currentSceneIdx].shortEn, scenes[currentSceneIdx].shortTa);
      } else if (isPaused) {
        statusLabelEl.textContent = t("Paused", "இடைநிறுத்தப்பட்டது");
      } else {
        statusLabelEl.textContent = t("Ambient Preview", "அமைதி முன்னோட்டம்");
      }

      // Gently auto-dim top chrome after 2.4s of active playback
      if (dimTimer) {
        clearTimeout(dimTimer);
        dimTimer = null;
      }
      if (activeNow) {
        dimTimer = setTimeout(() => {
          if (!destroyed && isPlaying && !isPaused) {
            stageEl.classList.add("is-dimmed");
          }
        }, 2400);
      } else {
        stageEl.classList.remove("is-dimmed");
      }

      updateSegmentProgressUi();
    }

    /* =====================================================================
       TTS ENGINE WITH ZERO-GAP NEXT-CHUNK & NEXT-SCENE PREFETCH
       POST https://ai.gurukuladesam.org/api/tts (Deepgram Aura-2 + Google Free TA)
       ===================================================================== */
    function buildTtsPayload(text) {
      if (voiceMode === "tamil") {
        return { text, lang: "ta" };
      }
      if (voiceMode === "female") {
        return { text, lang: "en", gender: "female", speaker: femaleSpeaker };
      }
      return { text, lang: "en", gender: "male", speaker: maleSpeaker };
    }

    function getCacheKey(sceneIdx, chunkIdx) {
      const spk = voiceMode === "tamil" ? "google-ta" : voiceMode === "female" ? femaleSpeaker : maleSpeaker;
      return `${voiceMode}:${spk}:${sceneIdx}:${chunkIdx}`;
    }

    function fetchTtsBlob(sceneIdx, chunkIdx) {
      const chunks = getSceneChunks(sceneIdx);
      const text = chunks[chunkIdx];
      if (!text) return Promise.resolve(null);

      const key = getCacheKey(sceneIdx, chunkIdx);
      if (ttsCache.has(key)) return ttsCache.get(key);

      const promise = (async () => {
        for (let attempt = 0; attempt < 2; attempt++) {
          if (destroyed) return null;
          const ctrl = new AbortController();
          activeControllers.add(ctrl);
          try {
            const resp = await fetch(TTS_ENDPOINT, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(buildTtsPayload(text)),
              signal: ctrl.signal,
            });
            activeControllers.delete(ctrl);
            if (!resp.ok) {
              if (attempt === 0) continue;
              return null;
            }
            const ct = resp.headers.get("content-type") || "";
            if (!ct.includes("audio")) {
              if (attempt === 0) continue;
              return null;
            }
            const blob = await resp.blob();
            if (blob && blob.size > 200) return blob;
          } catch {
            activeControllers.delete(ctrl);
            if (destroyed) return null;
          }
        }
        return null;
      })();

      // Keep cache bounded; on null result remove so retry is possible later
      ttsCache.set(key, promise);
      promise.then((res) => {
        if (!res) ttsCache.delete(key);
      });
      return promise;
    }

    function prefetchUpcoming(sceneIdx, chunkIdx) {
      if (destroyed) return;
      const chunks = getSceneChunks(sceneIdx);
      // 1. Always prefetch next chunk in current scene
      if (chunkIdx + 1 < chunks.length) {
        fetchTtsBlob(sceneIdx, chunkIdx + 1);
      }
      // 2. Always prefetch first chunk of NEXT scene for zero-gap transitions
      if (sceneIdx + 1 < scenes.length) {
        fetchTtsBlob(sceneIdx + 1, 0);
      }
    }

    function stopCurrentAudioOnly() {
      if (fallbackTimer) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      if (currentAudio) {
        try {
          currentAudio.onended = null;
          currentAudio.onerror = null;
          currentAudio.pause();
          currentAudio.src = "";
        } catch {}
        currentAudio = null;
      }
    }

    function revokeObjectUrl(url) {
      if (!url) return;
      try {
        URL.revokeObjectURL(url);
      } catch {}
      activeObjectUrls.delete(url);
    }

    /* =====================================================================
       PLAYBACK STATE MACHINE (5-Scene Narrated Film Loop)
       ===================================================================== */
    async function runStoryboardFrom(startSceneIdx, startChunkIdx, isAutoAttempt) {
      if (destroyed) return;

      // Stop any external site TTS so two voices never overlap
      if (window.GKD_VOICE && typeof window.GKD_VOICE.stop === "function") {
        try {
          window.GKD_VOICE.stop();
        } catch {}
      }

      const seq = ++playbackSeq;
      stopCurrentAudioOnly();

      isPlaying = true;
      isPaused = false;
      isLoadingAudio = true;
      hasStartedOnce = true;

      for (let sIdx = startSceneIdx; sIdx < scenes.length; sIdx++) {
        if (destroyed || seq !== playbackSeq) return;

        const isSceneChange = sIdx !== currentSceneIdx || !centerSlotEl.children.length;
        currentSceneIdx = sIdx;
        currentSceneProgress = 0;

        if (isSceneChange) {
          crossfadeToSceneImage(sIdx);
          renderCenterOverlay(sIdx);
        }

        const chunks = getSceneChunks(sIdx);
        const totalChunks = Math.max(1, chunks.length);
        const firstChunk = sIdx === startSceneIdx ? Math.min(startChunkIdx, totalChunks - 1) : 0;

        for (let cIdx = firstChunk; cIdx < totalChunks; cIdx++) {
          if (destroyed || seq !== playbackSeq) return;

          currentChunkIdx = cIdx;
          const chunkText = chunks[cIdx] || "";
          currentSceneProgress = cIdx / totalChunks;
          isLoadingAudio = true;
          updateSubtitle(sIdx, chunkText);
          syncControlUi();

          // Kick off prefetch for next chunk & next scene immediately
          prefetchUpcoming(sIdx, cIdx);

          const blob = await fetchTtsBlob(sIdx, cIdx);
          if (destroyed || seq !== playbackSeq) return;

          isLoadingAudio = false;
          syncControlUi();

          if (blob && blob.size > 200) {
            const objUrl = URL.createObjectURL(blob);
            activeObjectUrls.add(objUrl);

            const audio = new Audio(objUrl);
            audio.playbackRate = playbackRate;
            audio.preload = "auto";
            currentAudio = audio;

            const outcome = await new Promise((resolve) => {
              let settled = false;
              const finish = (val) => {
                if (settled) return;
                settled = true;
                resolve(val);
              };
              audio.onended = () => finish("ended");
              audio.onerror = () => finish("error");

              const playProm = audio.play();
              if (playProm && typeof playProm.catch === "function") {
                playProm.catch((err) => {
                  const blocked =
                    err && (err.name === "NotAllowedError" || /not allowed|gesture|autoplay/i.test(String(err.message || "")));
                  finish(blocked ? "blocked" : "error");
                });
              }
            });

            if (currentAudio === audio) currentAudio = null;
            revokeObjectUrl(objUrl);

            if (destroyed || seq !== playbackSeq) return;

            if (outcome === "blocked") {
              // Browser requires a user gesture: cleanly revert to inviting Play CTA
              isPlaying = false;
              isPaused = false;
              isLoadingAudio = false;
              if (isAutoAttempt) hasStartedOnce = false;
              updateSubtitle(sIdx, "");
              syncControlUi();
              return;
            }

            if (outcome === "error") {
              // Brief timed caption hold if audio decoding failed
              await waitVisualCaptionSlot(chunkText, seq, sIdx, cIdx, totalChunks);
              if (destroyed || seq !== playbackSeq) return;
            }
          } else {
            // Network/TTS unreachable: smoothly continue visual cinema with timed subtitles
            statusLabelEl.textContent = t("Visual Reading Mode", "காட்சி வாசிப்பு முறை");
            await waitVisualCaptionSlot(chunkText, seq, sIdx, cIdx, totalChunks);
            if (destroyed || seq !== playbackSeq) return;
          }

          currentSceneProgress = (cIdx + 1) / totalChunks;
          updateSegmentProgressUi();
        }
      }

      // Film finished cleanly on Scene 5 (keep Recovery Crest visible!)
      if (!destroyed && seq === playbackSeq) {
        isPlaying = false;
        isPaused = false;
        isLoadingAudio = false;
        currentSceneProgress = 1;
        syncControlUi();
      }
    }

    function waitVisualCaptionSlot(text, seq, sIdx, cIdx, totalChunks) {
      const ms = Math.min(
        13000,
        Math.max(4200, Math.round((String(text || "").length * 62) / playbackRate))
      );
      const start = performance.now();
      return new Promise((resolve) => {
        const tick = () => {
          if (destroyed || seq !== playbackSeq) {
            resolve();
            return;
          }
          if (isPaused) {
            fallbackTimer = setTimeout(tick, 180);
            return;
          }
          const frac = Math.min(1, (performance.now() - start) / ms);
          currentSceneProgress = Math.min(1, (cIdx + frac) / totalChunks);
          updateSegmentProgressUi();
          if (frac >= 1) {
            resolve();
          } else {
            fallbackTimer = setTimeout(tick, 140);
          }
        };
        fallbackTimer = setTimeout(tick, 140);
      });
    }

    /* =====================================================================
       PUBLIC INTERACTION HANDLERS
       ===================================================================== */
    function play() {
      if (destroyed) return;
      if (isPlaying && isPaused && currentAudio) {
        isPaused = false;
        currentAudio.playbackRate = playbackRate;
        currentAudio.play().catch(() => {});
        syncControlUi();
        return;
      }
      if (isPlaying && !isPaused) return;
      // If finished at end of Scene 5, restart cleanly from Scene 1
      const restartFromZero = currentSceneIdx === scenes.length - 1 && currentSceneProgress >= 0.99;
      runStoryboardFrom(restartFromZero ? 0 : currentSceneIdx, restartFromZero ? 0 : currentChunkIdx, false);
    }

    function pause() {
      if (destroyed || !isPlaying) return;
      if (currentAudio && !currentAudio.paused) {
        currentAudio.pause();
      }
      isPaused = true;
      syncControlUi();
    }

    function togglePlay() {
      if (isPlaying && !isPaused) pause();
      else play();
    }

    function restart() {
      if (destroyed) return;
      currentSceneIdx = 0;
      currentChunkIdx = 0;
      currentSceneProgress = 0;
      crossfadeToSceneImage(0);
      renderCenterOverlay(0);
      runStoryboardFrom(0, 0, false);
    }

    function jumpToScene(idx) {
      if (destroyed) return;
      const target = Math.max(0, Math.min(scenes.length - 1, Number(idx) || 0));
      currentSceneIdx = target;
      currentChunkIdx = 0;
      currentSceneProgress = 0;
      crossfadeToSceneImage(target);
      renderCenterOverlay(target);
      runStoryboardFrom(target, 0, false);
    }

    function cycleVoiceMode() {
      if (destroyed) return;
      const order = ["male", "female", "tamil"];
      const nextIdx = (order.indexOf(voiceMode) + 1) % order.length;
      voiceMode = order[nextIdx];
      renderCenterOverlay(currentSceneIdx);
      syncControlUi();

      // If currently playing or paused mid-session, seamlessly resume in the new narrator voice!
      if (isPlaying) {
        runStoryboardFrom(currentSceneIdx, 0, false);
      } else {
        // Warm cache for Scene 1 in newly chosen voice
        fetchTtsBlob(currentSceneIdx, 0);
      }
    }

    function cycleSpeed() {
      if (destroyed) return;
      speedIdx = (speedIdx + 1) % SPEED_OPTIONS.length;
      playbackRate = SPEED_OPTIONS[speedIdx];
      if (currentAudio) currentAudio.playbackRate = playbackRate;
      syncControlUi();
    }

    function toggleCaptions() {
      if (destroyed) return;
      captionsOn = !captionsOn;
      const hasSub = Boolean(subTextEl.textContent);
      subtitleWrapEl.classList.toggle("is-hidden", !captionsOn || !hasSub);
      syncControlUi();
    }

    function toggleFullscreen() {
      if (destroyed) return;
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl === stageEl) {
        if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else {
        if (stageEl.requestFullscreen) stageEl.requestFullscreen().catch(() => {});
        else if (stageEl.webkitRequestFullscreen) stageEl.webkitRequestFullscreen();
      }
    }

    function onFullscreenChange() {
      if (destroyed) return;
      const isFs = (document.fullscreenElement || document.webkitFullscreenElement) === stageEl;
      fsBtn.innerHTML = isFs ? SVG_EXIT_FS : SVG_FULLSCREEN;
      syncCanvasSize();
    }

    function onStageKeyDown(e) {
      if (destroyed) return;
      if (e.target && /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName)) return;
      if (e.code === "Space" || e.key === "k" || e.key === "K") {
        e.preventDefault();
        togglePlay();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (currentSceneIdx < scenes.length - 1) jumpToScene(currentSceneIdx + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (currentSceneIdx > 0) jumpToScene(currentSceneIdx - 1);
      } else if (e.key === "c" || e.key === "C") {
        toggleCaptions();
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      }
    }

    /* =====================================================================
       EVENT BINDINGS
       ===================================================================== */
    heroPlayBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      play();
    });
    playOverlayEl.addEventListener("click", () => play());
    hitAreaEl.addEventListener("click", () => togglePlay());
    playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePlay();
    });
    restartBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      restart();
    });
    voiceBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      cycleVoiceMode();
    });
    speedBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      cycleSpeed();
    });
    ccBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleCaptions();
    });
    fsBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFullscreen();
    });

    segButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        jumpToScene(Number(btn.dataset.sceneIdx));
      });
    });

    stageEl.addEventListener("keydown", onStageKeyDown);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    document.addEventListener("webkitfullscreenchange", onFullscreenChange);
    window.addEventListener("resize", syncCanvasSize);

    if (typeof ResizeObserver !== "undefined") {
      resizeObs = new ResizeObserver(syncCanvasSize);
      resizeObs.observe(stageEl);
    }

    /* =====================================================================
       INITIALIZE AMBIENT CINEMA & OPTIONAL AUTOPLAY
       ===================================================================== */
    syncCanvasSize();
    renderCenterOverlay(0);
    syncControlUi();
    lastFrameTime = performance.now();
    rafId = window.requestAnimationFrame(drawFrame);

    if (options.autoPlay) {
      runStoryboardFrom(0, 0, true);
    }

    /* =====================================================================
       CLEAN TEARDOWN (ZERO AUDIO / MEMORY / RAF LEAKS)
       ===================================================================== */
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      playbackSeq++;

      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (dimTimer) {
        clearTimeout(dimTimer);
        dimTimer = null;
      }
      stopCurrentAudioOnly();

      activeControllers.forEach((ctrl) => {
        try {
          ctrl.abort();
        } catch {}
      });
      activeControllers.clear();

      activeObjectUrls.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {}
      });
      activeObjectUrls.clear();
      ttsCache.clear();

      if (resizeObs) {
        try {
          resizeObs.disconnect();
        } catch {}
        resizeObs = null;
      }

      stageEl.removeEventListener("keydown", onStageKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      document.removeEventListener("webkitfullscreenchange", onFullscreenChange);
      window.removeEventListener("resize", syncCanvasSize);

      if (hostEl) {
        hostEl.innerHTML = "";
      }
    }

    return {
      destroy,
      play,
      pause,
      togglePlay,
      restart,
      jumpToScene,
      cycleVoiceMode,
      setVoiceMode(mode) {
        if (["male", "female", "tamil"].includes(mode) && mode !== voiceMode) {
          voiceMode = mode;
          renderCenterOverlay(currentSceneIdx);
          syncControlUi();
          if (isPlaying) runStoryboardFrom(currentSceneIdx, 0, false);
        }
      },
      getState() {
        return {
          isPlaying,
          isPaused,
          isLoadingAudio,
          currentSceneIdx,
          totalScenes: scenes.length,
          voiceMode,
          playbackRate,
          captionsOn,
        };
      },
    };
  }

  /* =====================================================================
     PUBLIC MODULE EXPORT: window.GKD_RECOVERY_CINEMA
     ===================================================================== */
  window.GKD_RECOVERY_CINEMA = {
    mount(hostEl, opts) {
      if (activeInstance) {
        try {
          activeInstance.destroy();
        } catch {}
        activeInstance = null;
      }
      if (!hostEl) return null;
      activeInstance = createCinemaInstance(hostEl, opts);
      return activeInstance;
    },

    destroy() {
      if (activeInstance) {
        try {
          activeInstance.destroy();
        } catch {}
        activeInstance = null;
      }
    },

    play() {
      if (activeInstance) activeInstance.play();
    },

    pause() {
      if (activeInstance) activeInstance.pause();
    },

    jumpToScene(idx) {
      if (activeInstance) activeInstance.jumpToScene(idx);
    },

    getState() {
      return activeInstance ? activeInstance.getState() : null;
    },
  };
})();
