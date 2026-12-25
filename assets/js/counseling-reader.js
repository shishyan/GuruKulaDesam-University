/* ==========================================================================
   Vedic Wisdom Institute — Emotional Recovery Sanctuary & AI Guru Counselor (v8.0)
   Powers all 40 1–3 Month Recovery & Life Counseling Mini-Books (/courses/<id>/)
   - Emotional 16:9 Recovery Hero Photography + Gleaming 3D Recovery Crest
   - Real Studio Neural Audio Player (/api/tts Deepgram Aura-2) with Play/Pause/Stop/Speed
   - Universal Whisper Mic (/api/stt) + Open-Weight 15-Skill AI Guru Counselor (Zero Frontier)
   - Calm 3-Step Session Flow: Hear/Read · Honest Practice + Grace Reset · Private Reflection
   ========================================================================== */
(function () {
  "use strict";

  const LMS_KEY = "gkd_univ_lms_v2";
  const COUNSEL_KEY = "vwa_counseling_v1";
  const BADGE_KEY = "vwa_badges_v1";
  const AI_CFG_KEY = "vwa_ai_config_v1";
  const AI_LOG_KEY = "vwa_ai_history_v1";

  let activeBook = null;
  let activeSessionIdx = 0;
  let aiMode = "text";
  let isListening = false;
  let ttsUnsub = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isTa() {
    return document.documentElement.dataset.lang === "ta";
  }

  function t(en, ta) {
    return isTa() ? (ta || en) : (en || ta);
  }

  function loadJson(key, fb) {
    try { return JSON.parse(localStorage.getItem(key) || "null") || fb; } catch { return fb; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  }

  function getActiveStudent() {
    const lms = loadJson(LMS_KEY, null);
    if (lms && Array.isArray(lms.students) && lms.students.length) {
      return lms.students.find((s) => s.id === lms.activeStudentId) || lms.students[0];
    }
    return { id: "VWA-2026-1001", name: isTa() ? "குருகுல மாணவர்" : "Seeker" };
  }

  function getCourseProgress(studentId, courseId) {
    const all = loadJson(COUNSEL_KEY, {});
    all[studentId] = all[studentId] || {};
    all[studentId][courseId] = Object.assign(
      { vowSigned: false, completedSessions: [], checkedSteps: {}, journals: {} },
      all[studentId][courseId] || {}
    );
    return { all, rec: all[studentId][courseId] };
  }

  function syncBadgeCompletion(studentId, courseId, completedSessions) {
    if (completedSessions.length >= 6) {
      const bAll = loadJson(BADGE_KEY, {});
      bAll[studentId] = bAll[studentId] || {};
      bAll[studentId][courseId] = [0, 1, 2, 3];
      saveJson(BADGE_KEY, bAll);
    }
  }

  function logParentCounselQA(question, answer, bookTitle, sessionTitle) {
    try {
      const stu = getActiveStudent();
      const logs = loadJson(AI_LOG_KEY, []);
      logs.unshift({
        student: stu.name,
        book: `Recovery: ${bookTitle}`,
        lesson: sessionTitle,
        question: question.slice(0, 220),
        answer: answer.slice(0, 320),
        mode: aiMode,
        at: new Date().toISOString(),
      });
      saveJson(AI_LOG_KEY, logs.slice(0, 60));
    } catch {}
  }

  /* =====================================================================
     SANCTUARY STYLES (Emotional, Calm, Uncluttered Recovery Aesthetics)
     ===================================================================== */
  function injectSanctuaryStyles() {
    if (document.getElementById("vwa-recovery-sanctuary-css")) return;
    const s = document.createElement("style");
    s.id = "vwa-recovery-sanctuary-css";
    s.textContent = `
      .vwa-rec-hero{
        position:relative;border-radius:20px;overflow:hidden;border:1px solid var(--border);
        background:#0B0D14;color:#FFFFFF;box-shadow:0 18px 44px rgba(11,13,18,.12);margin-bottom:22px;
      }
      .vwa-rec-hero-media{position:relative;height:310px;overflow:hidden;}
      @media(max-width:720px){.vwa-rec-hero-media{height:240px;}}
      .vwa-rec-hero-media img{width:100%;height:100%;object-fit:cover;display:block;filter:brightness(.82);}
      .vwa-rec-hero-scrim{
        position:absolute;inset:0;
        background:linear-gradient(180deg,rgba(11,13,20,.15) 0%,rgba(11,13,20,.45) 50%,rgba(11,13,20,.92) 100%);
      }
      .vwa-rec-hero-overlay{
        position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;
        padding:22px 26px;
      }
      .vwa-rec-top-pills{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;}
      .vwa-rec-glass-pill{
        display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;
        background:rgba(15,23,42,.58);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.22);
        color:#FFFFFF;font:600 11.5px/1 var(--font-sans);letter-spacing:.04em;text-transform:uppercase;
      }
      .vwa-rec-hero-bottom{display:flex;align-items:flex-end;gap:20px;flex-wrap:wrap;}
      .vwa-rec-crest-wrap{
        width:94px;height:94px;border-radius:50%;padding:5px;flex-shrink:0;
        background:radial-gradient(circle,rgba(255,255,255,.28) 0%,rgba(255,255,255,.06) 100%);
        border:1.5px solid rgba(253,230,138,.55);box-shadow:0 12px 30px rgba(0,0,0,.35);
      }
      .vwa-rec-crest-wrap img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 4px 12px rgba(0,0,0,.35));}
      .vwa-rec-crest-wrap.earned{border-color:#FBBF24;box-shadow:0 0 0 4px rgba(251,191,36,.28),0 14px 36px rgba(0,0,0,.45);}
      .vwa-rec-title{margin:0 0 6px;font-family:var(--font-display);font-size:clamp(1.38rem,2.3vw,1.9rem);font-weight:800;line-height:1.18;letter-spacing:-.025em;color:#FFFFFF;}
      .vwa-rec-sub{margin:0;color:rgba(241,245,249,.9);font-size:.94rem;max-width:66ch;line-height:1.5;}

      .vwa-rec-hero-foot{
        padding:14px 26px 18px;background:#0F172A;border-top:1px solid rgba(255,255,255,.1);
        display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;
      }
      .vwa-rec-prog-wrap{flex:1;min-width:220px;}
      .vwa-rec-prog-meta{display:flex;justify-content:space-between;font-size:12px;font-weight:600;color:#CBD5E1;margin-bottom:6px;}
      .vwa-rec-prog-track{height:7px;border-radius:999px;background:rgba(255,255,255,.14);overflow:hidden;}
      .vwa-rec-prog-fill{height:100%;border-radius:999px;transition:width .35s ease;}

      /* Dedicated Studio Neural Audio Player Bar */
      .vwa-audio-studio{
        display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;
        padding:14px 18px;border-radius:14px;background:linear-gradient(135deg,#0F172A 0%,#1E293B 100%);
        color:#FFFFFF;margin-bottom:20px;box-shadow:0 10px 28px rgba(15,23,42,.16);
      }
      .vwa-audio-left{display:flex;align-items:center;gap:13px;min-width:0;flex:1;}
      .vwa-audio-play-btn{
        width:46px;height:46px;border-radius:50%;border:none;background:#9F1239;color:#FFFFFF;
        display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;
        box-shadow:0 6px 18px rgba(159,18,57,.42);transition:transform .14s,background .14s;
      }
      .vwa-audio-play-btn:hover{background:#BE123C;transform:scale(1.05);}
      .vwa-audio-meta-title{font-family:var(--font-display);font-weight:700;font-size:.94rem;color:#FFFFFF;}
      .vwa-audio-meta-sub{font-size:.78rem;color:#CBD5E1;margin-top:2px;display:flex;align-items:center;gap:8px;}
      .vwa-audio-controls{display:flex;align-items:center;gap:7px;flex-wrap:wrap;}
      .vwa-audio-chip{
        background:rgba(255,255,255,.1);color:#F8FAFC;border:1px solid rgba(255,255,255,.18);
        border-radius:8px;padding:6px 10px;font:600 12px/1 var(--font-sans);cursor:pointer;transition:all .14s;
      }
      .vwa-audio-chip:hover,.vwa-audio-chip.active{background:#FFFFFF;color:#0F172A;border-color:#FFFFFF;}
      .vwa-wave-bars{display:inline-flex;align-items:flex-end;gap:2px;height:14px;}
      .vwa-wave-bars i{display:block;width:3px;height:4px;border-radius:2px;background:#FBBF24;transition:height .2s;}
      .vwa-wave-bars.playing i{animation:vwaWave .75s infinite ease-in-out alternate;}
      .vwa-wave-bars.playing i:nth-child(2){animation-delay:.18s;}
      .vwa-wave-bars.playing i:nth-child(3){animation-delay:.36s;}
      .vwa-wave-bars.playing i:nth-child(4){animation-delay:.52s;}
      @keyframes vwaWave{from{height:4px;}to{height:14px;}}

      /* Clean Visual 6-Step Journey Strip */
      .vwa-rec-stepper{
        display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-bottom:20px;
      }
      @media(max-width:780px){.vwa-rec-stepper{grid-template-columns:repeat(3,minmax(0,1fr));}}
      .vwa-step-btn{
        display:flex;flex-direction:column;align-items:flex-start;gap:3px;
        padding:11px 12px;border-radius:12px;border:1px solid var(--border);background:#FFFFFF;
        cursor:pointer;text-align:left;transition:all .16s;
      }
      .vwa-step-btn:hover{border-color:#94A3B8;transform:translateY(-1px);}
      .vwa-step-btn .num{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-muted);}
      .vwa-step-btn .lbl{font-size:12px;font-weight:700;color:var(--ink);line-height:1.25;}
      .vwa-step-btn.done{background:#ECFDF5;border-color:#A7F3D0;}
      .vwa-step-btn.done .num{color:#047857;}
      .vwa-step-btn.active{color:#FFFFFF;box-shadow:0 8px 20px rgba(15,23,42,.12);}
      .vwa-step-btn.active .num,.vwa-step-btn.active .lbl{color:#FFFFFF;}

      /* Checkable Practice Protocol Items */
      .vwa-prac-item{
        display:flex;align-items:flex-start;gap:11px;padding:11px 13px;border-radius:10px;
        background:#FFFFFF;border:1px solid var(--border);cursor:pointer;transition:all .14s;
      }
      .vwa-prac-item:hover{border-color:#CBD5E1;}
      .vwa-prac-item.checked{background:#ECFDF5;border-color:#A7F3D0;}
      .vwa-prac-item input{margin-top:3px;width:16px;height:16px;flex-shrink:0;}

      /* Calm Emergency Grace Card */
      .vwa-grace-sanctuary{
        background:linear-gradient(135deg,#FFF1F2 0%,#FFFBEB 100%);
        border:1px solid #FECDD3;border-radius:14px;padding:18px 20px;margin:22px 0;
      }
    `;
    document.head.appendChild(s);
  }

  /* =====================================================================
     VISUAL COUNSELING MAP SVG (The Highway Home vs. Detour)
     ===================================================================== */
  function buildHighwayVisualSvg(book, session) {
    const c = book.color || "#4F46E5";
    const sNum = session ? session.session_num : 1;
    const phase = session ? t(session.phase_en, session.phase_ta) : t("Highway Home", "வாழ்வியல் நெடுஞ்சாலை");
    return `
      <div class="vwa-ai-visual-card">
        <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${c};margin-bottom:8px;">
          ${t("Highway of Life · Recovery Map", "வாழ்வியல் நெடுஞ்சாலை · மீட்பு வரைபடம்")}
        </div>
        <svg viewBox="0 0 420 190" style="width:100%;height:auto;border-radius:10px;background:#FFFFFF;border:1px solid #E2E8F0;">
          <defs>
            <linearGradient id="hwGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#EEF2FF"/><stop offset="100%" stop-color="#ECFDF5"/>
            </linearGradient>
          </defs>
          <rect x="14" y="24" width="392" height="52" rx="12" fill="url(#hwGrad)" stroke="${c}" stroke-width="1.8"/>
          <line x1="28" y1="50" x2="392" y2="50" stroke="${c}" stroke-width="2" stroke-dasharray="7 6" opacity="0.55"/>
          <text x="34" y="42" font-size="9.5" font-weight="700" fill="#1E293B">BIRTH PURPOSE</text>
          <text x="34" y="64" font-size="8.5" fill="#475569">Unique Useful Work</text>
          <text x="388" y="42" text-anchor="end" font-size="9.5" font-weight="700" fill="#047857">HIGHER CONSCIOUSNESS</text>
          <text x="388" y="64" text-anchor="end" font-size="8.5" fill="#065F46">Way Home · Lighter Karma</text>
          <path d="M 110 76 Q 210 176 310 76" fill="none" stroke="#E11D48" stroke-width="2.2" stroke-dasharray="4 4"/>
          <rect x="134" y="128" width="152" height="44" rx="9" fill="#FFF1F2" stroke="#FB7185"/>
          <text x="210" y="146" text-anchor="middle" font-size="9.5" font-weight="700" fill="#BE123C">HABIT DETOUR (TEST)</text>
          <text x="210" y="161" text-anchor="middle" font-size="8.5" fill="#881337">No Shortcuts · Endure Honestly</text>
          <circle cx="210" cy="96" r="21" fill="${c}"/>
          <text x="210" y="94" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFFFFF">GRACE &amp;</text>
          <text x="210" y="105" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FDE68A">GURU</text>
          <path d="M 210 126 L 210 119" stroke="${c}" stroke-width="2"/>
          <path d="M 210 74 L 210 66" stroke="${c}" stroke-width="2"/>
        </svg>
        <div style="margin-top:8px;font-size:0.79rem;color:#334155;background:#F8FAFC;padding:8px 10px;border-radius:8px;border-left:3px solid ${c};">
          <strong>${t(`Session ${sNum}/6`, `அமர்வு ${sNum}/6`)}:</strong> ${esc(phase)}
        </div>
      </div>`;
  }

  /* =====================================================================
     UNIVERSAL NEURAL AUDIO BRIDGE (Uses GKD_VOICE Deepgram Aura-2 MP3)
     ===================================================================== */
  function speakText(text, englishFallback, label) {
    const wave = document.getElementById("vwaCounselVoiceWave");
    if (window.GKD_VOICE && window.GKD_VOICE.speak) {
      if (wave) wave.classList.add("speaking");
      window.GKD_VOICE.speak(text, {
        speaker: "helena",
        englishFallback: englishFallback || "",
        label: label || "Session Audio",
        onDone: () => { if (wave) wave.classList.remove("speaking"); },
      });
      return;
    }
    // Direct neural TTS fallback if script loaded before gkd-ai-assistant.js
    const clean = String(text || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 750);
    if (!clean) return;
    fetch("https://ai.gurukuladesam.org/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean, speaker: "helena" }),
    })
      .then((r) => (r.ok ? r.blob() : null))
      .then((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = new Audio(url);
        a.onended = () => URL.revokeObjectURL(url);
        a.play().catch(() => {});
      })
      .catch(() => {});
  }

  function stopSpeaking() {
    if (window.GKD_VOICE && window.GKD_VOICE.stop) window.GKD_VOICE.stop();
    if ("speechSynthesis" in window) { try { window.speechSynthesis.cancel(); } catch {} }
    const wave = document.getElementById("vwaCounselVoiceWave");
    if (wave) wave.classList.remove("speaking");
  }

  /* =====================================================================
     AI GURU COUNSELOR ENGINE (Open-Weight 15-Skill Engine + Contextual Fallback)
     ===================================================================== */
  async function generateCounselorReply(question) {
    const book = activeBook;
    const ses = (book && book.sessions && book.sessions[activeSessionIdx]) || null;
    const cfg = loadJson(AI_CFG_KEY, {});
    const qLow = question.toLowerCase();
    const ta = isTa();
    const wantsVisual = aiMode === "visual" || qLow.includes("map") || qLow.includes("visual") || qLow.includes("highway") || qLow.includes("வரைபடம்");
    const visualSvg = wantsVisual ? buildHighwayVisualSvg(book, ses) : "";

    const extraContext = [
      `Recovery Mini-Book: ${book.book_title_en} (${book.duration_label_en || ""})`,
      `Active Session ${ses ? ses.session_num : 1}: ${ses ? ses.title_en : ""}`,
      ses && ses.sacred_anchor ? `Sacred Anchor: ${ses.sacred_anchor.source_en} — ${ses.sacred_anchor.meaning_en}` : "",
      ses && ses.grace_reset_en ? `Grace Reset: ${ses.grace_reset_en}` : "",
      book.no_shortcut_vow_en ? `No-Shortcut Vow: ${book.no_shortcut_vow_en}` : "",
    ].filter(Boolean).join("\n");

    try {
      const openModel = (!cfg.model || cfg.model.startsWith("gemini")) ? "gemma-sea-lion" : cfg.model;
      const isAddiction = /addiction|alcohol|smoking|vaping|gambling|pornography|gaming|social-media/i.test(book.id || book.book_title_en || "");
      const agentId = isAddiction ? "l3" : "l2";
      if (window.GKD_TEACHER && window.GKD_TEACHER.queryOpenWeight) {
        const res = await window.GKD_TEACHER.queryOpenWeight(question, {
          agentId,
          engine: openModel === "zero" ? "zero" : `cloud:${openModel}`,
          extraContext,
          maxTokens: 520,
        });
        if (res && res.text) return { text: res.text, visual: visualSvg };
      } else {
        const resp = await fetch("https://ai.gurukuladesam.org/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: openModel === "zero" ? "gemma-sea-lion" : openModel,
            max_tokens: 460,
            messages: [
              { role: "system", content: `You are a compassionate Vedic Guru Counselor at Vedic Wisdom Institute. Answer warmly in ${ta ? "natural Tamil" : "clear English"} (max 150 words). For crisis/self-harm/severe withdrawal/abuse, immediately provide Level 4 Human Counselor + Tele-MANAS 14416 / KIRAN 1800-599-0019 / Emergency 112.\n${extraContext}` },
              { role: "user", content: question }
            ],
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data && data.content) return { text: data.content, visual: visualSvg };
        }
      }
    } catch {}

    let text = "";
    let visual = visualSvg;
    if (qLow.includes("intolerable") || qLow.includes("hard") || qLow.includes("give up") || qLow.includes("overwhelm") || qLow.includes("தாங்க")) {
      text = ta
        ? `இப்போது இது கடினமாக உணரப்பட்டால் தனியாகச் சுமக்க வேண்டாம். இறையருளும் குரு வழிகாட்டலும் உங்களுடன் உள்ளன.\n\n60-விநாடி அமைதிப் பயிற்சி:\n${ses ? ses.grace_reset_ta : ""}`
        : `Pause right here — you do not have to carry this weight alone. Take one slow breath and do this 60-second Grace Reset right now:\n\n${ses ? ses.grace_reset_en : ""}`;
      visual = buildHighwayVisualSvg(book, ses);
    } else if (qLow.includes("shortcut") || qLow.includes("slip") || qLow.includes("fail") || qLow.includes("சறுக்")) {
      text = ta
        ? `சறுக்கல் மனித இயல்பு; அதை மறைக்காமல் உண்மையாக ஒப்புக்கொண்டு அடுத்த 10 நிமிடத்தில் மீண்டும் பாதைக்குத் திரும்புவதே வெற்றி.\n\nஉறுதிமொழி: ${book.no_shortcut_vow_ta}`
        : `Slipping is human — hiding it is what traps us. Acknowledge the slip honestly without shame, take one calm breath, and return to the highway for the very next 10 minutes.\n\nYour vow: ${book.no_shortcut_vow_en}`;
    } else if (qLow.includes("practice") || qLow.includes("step") || qLow.includes("today") || qLow.includes("பயிற்சி")) {
      const steps = ses ? (ta ? ses.practice_protocol_ta : ses.practice_protocol_en) : [];
      text = steps.map((x, i) => `${i + 1}. ${x}`).join("\n");
    } else {
      const anchor = ses && ses.sacred_anchor ? (ta ? ses.sacred_anchor.meaning_ta : ses.sacred_anchor.meaning_en) : "";
      text = ta
        ? `அன்புள்ள பயணியே, "${ses ? ses.title_ta : book.book_title_ta}" அமர்வில் நாம் மெருகேற்றும் ஆன்மக் கூர்மை: ${book.karmic_test_summary_ta}\n\nமறைமொழி வழிகாட்டல்: ${anchor}`
        : `Dear traveler, in Session ${ses ? ses.session_num : 1} ("${ses ? ses.title_en : book.book_title_en}"), remember what you are healing: ${book.karmic_test_summary_en}\n\nSacred Anchor: ${anchor}`;
    }
    return { text, visual };
  }

  /* =====================================================================
     MOUNT AI GURU COUNSELOR SIDEBAR (Text · Neural Voice · Whisper Mic · Visual)
     ===================================================================== */
  function mountCounselorPanel() {
    const host = document.getElementById("vwaAiCounselorPanel");
    if (!host || !activeBook) return;
    const base = window.VWA_ROOT || "../..";

    host.innerHTML = `
      <div class="vwa-ai-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="vwa-ai-avatar" id="vwaCounselVoiceWave">
            <img src="${base}/assets/logo.png" alt="AI Guru Counselor">
          </div>
          <div>
            <div style="font-family:var(--font-display);font-weight:700;font-size:0.94rem;color:var(--ink);">
              ${t("AI Guru Counselor", "AI குரு ஆலோசகர்")}
            </div>
            <div style="font-size:0.73rem;color:var(--emerald);font-weight:600;">
              ${t("Private 1-on-1 · Neural Voice & Text", "தனிப்பட்ட ஆலோசனை · குரல் & உரை")}
            </div>
          </div>
        </div>
        <button type="button" id="vwaCStopVoice" class="vwa-slim-btn" style="font-size:0.72rem;padding:4px 8px;">${t("Stop Audio", "நிறுத்து")}</button>
      </div>

      <div class="vwa-ai-modes">
        <button type="button" class="vwa-ai-mode-btn ${aiMode === "text" ? "active" : ""}" data-cmode="text">${t("Text", "உரை")}</button>
        <button type="button" class="vwa-ai-mode-btn ${aiMode === "voice" ? "active" : ""}" data-cmode="voice">${t("Voice", "குரல்")}</button>
        <button type="button" class="vwa-ai-mode-btn ${aiMode === "visual" ? "active" : ""}" data-cmode="visual">${t("Visual", "காட்சி")}</button>
      </div>

      <div class="vwa-ai-chips">
        <button type="button" class="vwa-ai-chip" data-cprompt="This urge feels overwhelming right now — guide me calmly">${t("Urge Is Strong", "உந்துதல் அதிகம்")}</button>
        <button type="button" class="vwa-ai-chip" data-cprompt="I slipped off track — how do I reset without shame?">${t("I Slipped", "சறுக்கிவிட்டேன்")}</button>
        <button type="button" class="vwa-ai-chip" data-cprompt="Give me today's gentle step-by-step practice">${t("Today's Steps", "இன்றைய பயிற்சி")}</button>
        <button type="button" class="vwa-ai-chip" data-cprompt="Show the Highway of Life recovery map">${t("Recovery Map", "மீட்பு வரைபடம்")}</button>
      </div>

      <div class="vwa-ai-messages" id="vwaCMessages" aria-live="polite">
        <div class="vwa-ai-msg bot">
          ${t(
            `Namaskaram. You are safe here. As you walk through "${activeBook.book_title_en}", speak or type anytime an urge feels heavy — zero judgment, calm Vedic clarity, and practical next steps.`,
            `வணக்கம். இங்கே நீங்கள் பாதுகாப்பாக உள்ளீர்கள். "${activeBook.book_title_ta}" பயணத்தில் மனம் சஞ்சலப்படும்போது எப்போது வேண்டுமானாலும் பேசலாம் அல்லது எழுதலாம்.`
          )}
        </div>
      </div>

      <form class="vwa-ai-form" id="vwaCForm">
        <button type="button" id="vwaCMicBtn" class="vwa-slim-btn" title="Tap to record voice, tap again to send">${t("Mic", "குரல்")}</button>
        <input id="vwaCInput" type="text" placeholder="${t("Talk openly with your Counselor...", "ஆலோசகரிடம் வெளிப்படையாகக் கேளுங்கள்...")}">
        <button type="submit" class="vwa-btn vwa-btn-crimson vwa-btn-sm">${t("Ask", "கேள்")}</button>
      </form>
    `;

    const msgs = document.getElementById("vwaCMessages");
    const inp = document.getElementById("vwaCInput");

    const addMsg = (role, txt, vis) => {
      const d = document.createElement("div");
      d.className = `vwa-ai-msg ${role}`;
      const bodyHtml = (role === "bot" && window.GKD_TEACHER && window.GKD_TEACHER.renderMarkdown)
        ? window.GKD_TEACHER.renderMarkdown(txt)
        : `<div style="white-space:pre-line;">${esc(txt)}</div>`;
      d.innerHTML = `${bodyHtml}${vis || ""}`;
      if (role === "bot") {
        const sb = document.createElement("button");
        sb.type = "button";
        sb.className = "vwa-ai-speak-mini";
        sb.textContent = t("Listen Aloud", "ஒலி வடிவில் கேள்");
        sb.onclick = () => speakText(txt, txt, "Counselor Reply");
        d.appendChild(sb);
      }
      msgs.appendChild(d);
      msgs.scrollTop = msgs.scrollHeight;
      return d;
    };

    const ask = async (q) => {
      const clean = String(q || "").trim();
      if (!clean) return;
      addMsg("user", clean, "");
      const thinking = addMsg("bot", t("Listening with care…", "கவனமாகக் கேட்கிறேன்…"), "");
      const res = await generateCounselorReply(clean);
      thinking.remove();
      addMsg("bot", res.text, res.visual);
      const ses = activeBook.sessions[activeSessionIdx];
      logParentCounselQA(clean, res.text, activeBook.book_title_en, ses ? `S${ses.session_num}: ${ses.title_en}` : "");
      if (aiMode === "voice") speakText(res.text, res.text, "Counselor Voice");
    };

    host.querySelectorAll("[data-cmode]").forEach((b) => {
      b.onclick = () => {
        aiMode = b.dataset.cmode;
        host.querySelectorAll("[data-cmode]").forEach((x) => x.classList.toggle("active", x === b));
        if (aiMode === "visual") ask("Show the Highway of Life recovery map");
        else if (aiMode === "voice") {
          speakText(
            t("Voice counseling mode is active. Tap Mic, speak naturally, and tap Stop to send.", "குரல் ஆலோசனை முறை இயக்கப்பட்டது."),
            "Voice counseling mode is active. Tap Mic, speak naturally, and tap Stop to send.",
            "Voice Mode"
          );
        }
      };
    });
    host.querySelectorAll("[data-cprompt]").forEach((b) => { b.onclick = () => ask(b.dataset.cprompt); });
    document.getElementById("vwaCForm").onsubmit = (e) => { e.preventDefault(); const q = inp.value; inp.value = ""; ask(q); };
    document.getElementById("vwaCStopVoice").onclick = stopSpeaking;

    const micBtn = document.getElementById("vwaCMicBtn");
    if (micBtn) {
      micBtn.onclick = () => {
        if (window.GKD_VOICE && window.GKD_VOICE.startMic) {
          window.GKD_VOICE.startMic({
            onInterim: (msg) => { inp.placeholder = msg; },
            onFinal: (tr) => {
              inp.placeholder = t("Talk openly with your Counselor...", "ஆலோசகரிடம் வெளிப்படையாகக் கேளுங்கள்...");
              if (tr) { aiMode = "voice"; ask(tr); }
            },
            onState: (st, detail) => {
              isListening = st === "listening";
              micBtn.classList.toggle("active", st === "listening");
              micBtn.textContent = st === "listening" ? t("Stop", "நிறுத்து") : (st === "transcribing" ? "…" : t("Mic", "குரல்"));
              if (st === "error" && detail === "not-allowed") {
                addMsg("bot", t("Please allow microphone access in your browser bar to speak with your Counselor.", "மைக் அனுமதியை வழங்கவும்."), "");
              }
            }
          });
        }
      };
    }
  }

  /* =====================================================================
     RENDER THE EMOTIONAL RECOVERY SANCTUARY MINI-BOOK
     ===================================================================== */
  function renderMiniBook() {
    const root = document.getElementById("vwaCounselingBook");
    if (!root || !activeBook) return;
    injectSanctuaryStyles();
    const base = window.VWA_ROOT || "../..";
    const stu = getActiveStudent();
    const { all, rec } = getCourseProgress(stu.id, activeBook.id);
    const doneSet = new Set(rec.completedSessions || []);
    const pct = Math.round((doneSet.size / activeBook.sessions.length) * 100);
    const unlocked = doneSet.size >= activeBook.sessions.length && rec.vowSigned;
    const ses = activeBook.sessions[activeSessionIdx] || activeBook.sessions[0];
    const c = activeBook.color || "#9F1239";
    const tint = activeBook.tint || "#FFF1F2";

    const recImg = activeBook.recovery_image
      ? `${base}/assets/recovery/${esc(activeBook.recovery_image)}`
      : `${base}/assets/recovery/recovery_calm_waters.jpg`;

    const prefParas = String(t(activeBook.highway_preface_en, activeBook.highway_preface_ta)).split(/\n\n+/).filter(Boolean);
    const bodyParas = (isTa() ? ses.counseling_paragraphs_ta : ses.counseling_paragraphs_en) || [];
    const bodyParasEn = ses.counseling_paragraphs_en || [];
    const steps = (isTa() ? ses.practice_protocol_ta : ses.practice_protocol_en) || [];
    const prompts = (isTa() ? ses.reflection_prompts_ta : ses.reflection_prompts_en) || [];
    const anchor = ses.sacred_anchor || {};
    const journalVal = (rec.journals && rec.journals[String(ses.session_num)]) || "";
    const checkedSteps = new Set((rec.checkedSteps && rec.checkedSteps[String(ses.session_num)]) || []);
    const isSesDone = doneSet.has(ses.session_num);

    const sessionAudioTextTa = `${ses.title_ta || ses.title_en}. ${ses.opening_dialogue_ta || ""} ${(ses.counseling_paragraphs_ta || []).join(" ")} ${ses.grace_reset_ta || ""}`;
    const sessionAudioTextEn = `Session ${ses.session_num}: ${ses.title_en}. ${ses.opening_dialogue_en || ""} ${bodyParasEn.join(" ")} Emergency Grace Reset: ${ses.grace_reset_en || ""}`;

    root.innerHTML = `
      <!-- 1. EMOTIONAL CINEMATIC RECOVERY HERO -->
      <section class="vwa-rec-hero">
        <div class="vwa-rec-hero-media">
          <img src="${recImg}" alt="${esc(activeBook.book_title_en)}">
          <div class="vwa-rec-hero-scrim"></div>
          <div class="vwa-rec-hero-overlay">
            <div class="vwa-rec-top-pills">
              <span class="vwa-rec-glass-pill">${t(`Recovery Sanctuary #${String(activeBook.num).padStart(2, "0")}`, `மீட்புப் பயணம் #${String(activeBook.num).padStart(2, "0")}`)} · ${esc(t(activeBook.duration_label_en, activeBook.duration_label_ta))}</span>
              <span class="vwa-rec-glass-pill" style="${unlocked ? "background:rgba(4,120,87,.85);border-color:#6EE7B7;" : ""}">
                ${unlocked ? "★ " + t("Crest Earned: ", "பதக்கம் பெற்றது: ") : t("Recovery Crest: ", "மீட்புப் பதக்கம்: ")}${esc(t(activeBook.badge_en, activeBook.badge_ta))}
              </span>
            </div>
            <div class="vwa-rec-hero-bottom">
              <div class="vwa-rec-crest-wrap ${unlocked ? "earned" : ""}">
                <img src="${base}/assets/badges/${esc(activeBook.id)}.png?v=8.0" alt="${esc(activeBook.badge_en)}">
              </div>
              <div style="flex:1;min-width:240px;">
                <h1 class="vwa-rec-title">${esc(t(activeBook.book_title_en, activeBook.book_title_ta))}</h1>
                <p class="vwa-rec-sub">${esc(t(activeBook.subtitle_en, activeBook.subtitle_ta))}</p>
              </div>
            </div>
          </div>
        </div>
        <div class="vwa-rec-hero-foot">
          <div class="vwa-rec-prog-wrap">
            <div class="vwa-rec-prog-meta">
              <span>${t(`Your Recovery Journey · ${stu.name}`, `உங்கள் மீட்புப் பயணம் · ${stu.name}`)}</span>
              <span style="color:#FDE68A;">${doneSet.size} / ${activeBook.sessions.length} ${t("Sessions Completed", "அமர்வுகள் நிறைவு")} (${pct}%)</span>
            </div>
            <div class="vwa-rec-prog-track"><div class="vwa-rec-prog-fill" style="width:${pct}%;background:linear-gradient(90deg,#F59E0B,#10B981);"></div></div>
          </div>
          <a class="vwa-audio-chip" style="text-decoration:none;" href="${base}/courses/">← ${t("All 40 Recovery Paths", "அனைத்து 40 மீட்புப் பாதைகள்")}</a>
        </div>
      </section>

      <!-- 2. INTUITIVE 6-STEP RECOVERY STEPPER -->
      <div class="vwa-rec-stepper" role="tablist" aria-label="6 Recovery Sessions">
        ${activeBook.sessions.map((s, idx) => {
          const isDone = doneSet.has(s.session_num);
          const active = idx === activeSessionIdx;
          return `<button type="button" class="vwa-step-btn ${active ? "active" : ""} ${isDone ? "done" : ""}" data-sidx="${idx}" style="${active ? `background:${c};border-color:${c};` : ""}">
            <span class="num">${isDone ? "✓ " : ""}${t(`Step ${s.session_num}`, `படி ${s.session_num}`)}</span>
            <span class="lbl">${esc(t(s.timeline_en, s.timeline_ta))}</span>
          </button>`;
        }).join("")}
      </div>

      <!-- 3. DEDICATED STUDIO NEURAL AUDIO PLAYER FOR THIS SESSION -->
      <div class="vwa-audio-studio no-print" id="vwaSessionAudioBar">
        <div class="vwa-audio-left">
          <button type="button" id="vwaListenSessionBtn" class="vwa-audio-play-btn" aria-label="Listen to Session">
            <svg id="vwaPlayIcon" viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>
          </button>
          <div style="min-width:0;">
            <div class="vwa-audio-meta-title">${t(`Listen to Session ${ses.session_num}: `, `அமர்வு ${ses.session_num} ஒலிப் பாடம்: `)}${esc(t(ses.title_en, ses.title_ta))}</div>
            <div class="vwa-audio-meta-sub">
              <span class="vwa-wave-bars" id="vwaAudioWave"><i></i><i></i><i></i><i></i></span>
              <span id="vwaAudioStatus">${t("Warm Studio Neural Voice · Tap Play to listen hands-free", "தெளிவான குரல் வழிகாட்டல் · கேட்க Play அழுத்தவும்")}</span>
            </div>
          </div>
        </div>
        <div class="vwa-audio-controls">
          <button type="button" id="vwaAudioPauseBtn" class="vwa-audio-chip" style="display:none;">${t("Pause", "இடைநிறுத்து")}</button>
          <button type="button" id="vwaAudioStopBtn" class="vwa-audio-chip" style="display:none;">${t("Stop", "நிறுத்து")}</button>
          <button type="button" class="vwa-audio-chip" data-rate="0.88">0.9x</button>
          <button type="button" class="vwa-audio-chip active" data-rate="0.98">1.0x</button>
          <button type="button" class="vwa-audio-chip" data-rate="1.15">1.15x</button>
        </div>
      </div>

      <!-- 4. ACTIVE RECOVERY SESSION CARD -->
      <article class="vwa-session-card" style="border-top:4px solid ${c};border-radius:16px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:16px;">
          <div>
            <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${c};">
              ${t(`Session ${ses.session_num} of 6`, `அமர்வு ${ses.session_num} / 6`)} · ${esc(t(ses.phase_en, ses.phase_ta))}
            </div>
            <h2 class="vwa-h2" style="margin:4px 0 0;">${esc(t(ses.title_en, ses.title_ta))}</h2>
          </div>
          <button type="button" onclick="window.print()" class="vwa-slim-btn no-print">${t("Print / Save PDF", "அச்சிடு")}</button>
        </div>

        <!-- Step 1: Personal Guru Opening -->
        <div class="vwa-dialogue-box" style="background:${tint};border-left-color:${c};border-radius:12px;">
          <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${c};margin-bottom:6px;">
            ${t("Step 1 · A Quiet Word From Your Guide", "படி 1 · உங்கள் வழிகாட்டியின் அன்பு வார்த்தை")}
          </div>
          <p style="margin:0;font-size:1.01rem;font-style:italic;color:var(--ink);line-height:1.7;">"${esc(t(ses.opening_dialogue_en, ses.opening_dialogue_ta))}"</p>
        </div>

        <!-- Sacred Anchor Verse -->
        ${anchor.verse_ta ? `
        <div class="gkd-verse-box" style="margin:18px 0;padding:16px 18px;border-radius:12px;background:#FFFBEB;border-left:4px solid #B45309;">
          <div style="font-size:0.74rem;font-weight:700;color:#92400E;margin-bottom:6px;">✦ ${esc(t(anchor.source_en, anchor.source_ta))}</div>
          <div style="font-weight:700;font-size:1.02rem;color:#78350F;margin-bottom:4px;">${esc(isTa() ? anchor.verse_ta : (anchor.translit || anchor.verse_ta))}</div>
          <div style="font-size:0.9rem;color:#475569;margin-bottom:8px;">${esc(isTa() ? anchor.translit : anchor.verse_ta)}</div>
          <div style="font-size:0.92rem;color:#1E293B;"><strong>${t("Living Meaning:", "வாழ்வியல் பொருள்:")}</strong> ${esc(t(anchor.meaning_en, anchor.meaning_ta))}</div>
        </div>` : ""}

        <!-- Deep Recovery Narrative -->
        <div style="font-size:0.99rem;line-height:1.82;color:var(--ink);margin:20px 0;">
          ${bodyParas.map((p) => `<p style="margin:0 0 14px;">${esc(p)}</p>`).join("")}
        </div>

        <!-- Step 2: Checkable Honest Practice Protocol -->
        <div style="background:#F8FAFC;border:1px solid var(--border);border-radius:14px;padding:18px 20px;margin:22px 0;">
          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${c};margin-bottom:10px;">
            ${t("Step 2 · Your Honest Practice Today (Check Each As You Live It)", "படி 2 · இன்றைய நேர்மையான பயிற்சி")}
          </div>
          <div style="display:grid;gap:8px;">
            ${steps.map((st, si) => {
              const isCk = checkedSteps.has(si);
              return `<label class="vwa-prac-item ${isCk ? "checked" : ""}">
                <input type="checkbox" class="vwa-prac-cb" data-pidx="${si}" ${isCk ? "checked" : ""} style="accent-color:${c};">
                <span style="font-size:0.93rem;line-height:1.58;color:var(--ink);">${esc(st)}</span>
              </label>`;
            }).join("")}
          </div>
        </div>

        <!-- Emergency 60-Second Grace & Breath Reset -->
        <div class="vwa-grace-sanctuary">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
            <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#9F1239;">
              ${t("When the Urge Feels Too Heavy · 60-Second Grace Reset", "உந்துதல் தாங்க முடியாதபோது · 60-விநாடி அமைதி மீட்பு")}
            </div>
            <button type="button" id="vwaSpeakGraceBtn" class="vwa-slim-btn" style="background:#FFFFFF;border-color:#FECDD3;color:#9F1239;">
              ${t("Hear Calm Audio Reset", "அமைதி வழிகாட்டலைக் கேள்")}
            </button>
          </div>
          <p style="margin:0;font-size:0.94rem;color:#4C0519;line-height:1.7;">${esc(t(ses.grace_reset_en, ses.grace_reset_ta))}</p>
        </div>

        <!-- Step 3: Private Reflection & Personal Vow -->
        <div class="vwa-journal-box" style="border-radius:14px;">
          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#047857;margin-bottom:8px;">
            ${t("Step 3 · Private Recovery Check-In (Saved Only On Your Device)", "படி 3 · தனிப்பட்ட சுய ஆய்வு & குறிப்பேடு")}
          </div>
          <ul style="margin:0 0 12px;padding-left:18px;font-size:0.91rem;color:var(--ink-2);line-height:1.65;">
            ${prompts.map((pr) => `<li style="margin-bottom:4px;">${esc(pr)}</li>`).join("")}
          </ul>
          <textarea id="vwaSessionJournal" rows="4" style="width:100%;padding:11px 13px;border:1px solid var(--border-strong);border-radius:10px;font-family:var(--font-sans);font-size:0.92rem;background:#FFFFFF;" placeholder="${t("Write freely and honestly here — no one else sees this unless you choose to share...", "உங்கள் மனதில் உள்ளதை நேர்மையாக இங்கே எழுதுங்கள்...")}">${esc(journalVal)}</textarea>

          <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;margin-top:14px;padding:12px 14px;border-radius:10px;background:${rec.vowSigned ? "#ECFDF5" : "#FFFFFF"};border:1px solid ${rec.vowSigned ? "#A7F3D0" : "var(--border)"};">
            <input type="checkbox" id="vwaVowCheck" ${rec.vowSigned ? "checked" : ""} style="margin-top:3px;width:16px;height:16px;accent-color:${c};">
            <div>
              <div style="font-size:0.73rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:${rec.vowSigned ? "#047857" : "#9F1239"};">
                ${rec.vowSigned ? t("Honesty Vow Signed · Recovery Crest Eligible", "நேர்மை உறுதிமொழி ஏற்கப்பட்டது") : t("My Honest Recovery Vow (Required to Unlock Crest)", "எனது நேர்மையான மீட்பு உறுதிமொழி")}
              </div>
              <div style="font-size:0.88rem;color:var(--ink);margin-top:2px;">${esc(t(activeBook.no_shortcut_vow_en, activeBook.no_shortcut_vow_ta))}</div>
            </div>
          </label>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:14px;">
            <span id="vwaJournalSavedMsg" style="font-size:0.8rem;color:#047857;font-weight:600;"></span>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" id="vwaSaveJournalBtn" class="vwa-btn vwa-btn-outline vwa-btn-sm">${t("Save Reflection", "சேமி")}</button>
              <button type="button" id="vwaCompleteSessionBtn" class="vwa-btn ${isSesDone ? "vwa-btn-outline" : "vwa-btn-crimson"} vwa-btn-sm">
                ${isSesDone ? t("Session Completed ✓", "அமர்வு நிறைவு ✓") : t(`Complete Session ${ses.session_num} →`, `அமர்வு ${ses.session_num} நிறைவு செய் →`)}
              </button>
            </div>
          </div>
        </div>

        <!-- Optional Deep Philosophy Preface (collapsed so the session stays immediately inviting) -->
        <details class="vwa-highway-card" style="margin-top:18px;">
          <summary style="cursor:pointer;font-family:var(--font-display);font-weight:700;font-size:0.95rem;color:var(--ink);">
            ${t("Why This Journey Works · The Highway of Life Philosophy", "இப்பயணம் ஏன் பலனளிக்கிறது · வாழ்வியல் நெடுஞ்சாலைத் தத்துவம்")}
          </summary>
          <div style="margin-top:12px;color:var(--ink-2);font-size:0.92rem;line-height:1.72;">
            ${prefParas.map((p) => `<p style="margin:0 0 10px;">${esc(p)}</p>`).join("")}
            <div style="padding:12px 14px;border-radius:10px;background:#FFFBEB;border-left:4px solid #D97706;color:#78350F;font-size:0.88rem;margin-top:8px;">
              <strong>${t("What Is Healing Within You:", "உங்களுக்குள் மலரும் மாற்றம்:")}</strong> ${esc(t(activeBook.karmic_test_summary_en, activeBook.karmic_test_summary_ta))}
            </div>
          </div>
        </details>

        <!-- Session Footer Nav -->
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:20px;padding-top:16px;border-top:1px solid var(--border);flex-wrap:wrap;">
          <button type="button" id="vwaPrevSesBtn" class="vwa-btn vwa-btn-outline vwa-btn-sm" ${activeSessionIdx === 0 ? "disabled" : ""}>← ${t("Previous Session", "முந்தைய அமர்வு")}</button>
          <button type="button" id="vwaNextSesBtn" class="vwa-btn vwa-btn-primary vwa-btn-sm" ${activeSessionIdx >= activeBook.sessions.length - 1 ? "disabled" : ""}>${t("Next Session", "அடுத்த அமர்வு")} →</button>
        </div>
      </article>
    `;

    // Bind interactive practice checkboxes
    root.querySelectorAll(".vwa-prac-cb").forEach((cb) => {
      cb.onchange = () => {
        const idx = Number(cb.dataset.pidx);
        const sKey = String(ses.session_num);
        rec.checkedSteps = rec.checkedSteps || {};
        const set = new Set(rec.checkedSteps[sKey] || []);
        if (cb.checked) set.add(idx); else set.delete(idx);
        rec.checkedSteps[sKey] = [...set];
        saveJson(COUNSEL_KEY, all);
        cb.closest("label").classList.toggle("checked", cb.checked);
      };
    });

    // Bind Honesty Vow
    const vowCb = document.getElementById("vwaVowCheck");
    if (vowCb) {
      vowCb.onchange = () => {
        rec.vowSigned = vowCb.checked;
        saveJson(COUNSEL_KEY, all);
        syncBadgeCompletion(stu.id, activeBook.id, rec.completedSessions || []);
        renderMiniBook();
      };
    }

    // Bind 6-Step Stepper
    root.querySelectorAll("[data-sidx]").forEach((b) => {
      b.onclick = () => {
        stopSpeaking();
        activeSessionIdx = Number(b.dataset.sidx);
        renderMiniBook();
        window.scrollTo({ top: 140, behavior: "smooth" });
      };
    });

    // Bind Journal & Completion
    const saveJournal = () => {
      const val = (document.getElementById("vwaSessionJournal") || {}).value || "";
      rec.journals = rec.journals || {};
      rec.journals[String(ses.session_num)] = val;
      saveJson(COUNSEL_KEY, all);
      const tag = document.getElementById("vwaJournalSavedMsg");
      if (tag) tag.textContent = t("Reflection saved privately ✓", "குறிப்பு சேமிக்கப்பட்டது ✓");
    };
    const btnSave = document.getElementById("vwaSaveJournalBtn");
    if (btnSave) btnSave.onclick = saveJournal;

    const btnPass = document.getElementById("vwaCompleteSessionBtn");
    if (btnPass) {
      btnPass.onclick = () => {
        saveJournal();
        const set = new Set(rec.completedSessions || []);
        if (set.has(ses.session_num)) set.delete(ses.session_num);
        else set.add(ses.session_num);
        rec.completedSessions = [...set].sort((a, b) => a - b);
        saveJson(COUNSEL_KEY, all);
        syncBadgeCompletion(stu.id, activeBook.id, rec.completedSessions);
        renderMiniBook();
      };
    }

    // Bind Studio Neural Audio Player Controls
    const btnListen = document.getElementById("vwaListenSessionBtn");
    const btnPause = document.getElementById("vwaAudioPauseBtn");
    const btnStop = document.getElementById("vwaAudioStopBtn");
    const statusEl = document.getElementById("vwaAudioStatus");
    const waveEl = document.getElementById("vwaAudioWave");
    const playIcon = document.getElementById("vwaPlayIcon");

    const syncAudioUi = (st) => {
      if (!statusEl || !waveEl) return;
      const isPlayingThis = st.active && !st.paused;
      waveEl.classList.toggle("playing", isPlayingThis);
      if (btnPause) {
        btnPause.style.display = st.active ? "inline-flex" : "none";
        btnPause.textContent = st.paused ? t("Resume", "தொடர்") : t("Pause", "இடைநிறுத்து");
      }
      if (btnStop) btnStop.style.display = (st.active || st.loading) ? "inline-flex" : "none";
      if (playIcon) {
        playIcon.innerHTML = isPlayingThis
          ? '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'
          : '<polygon points="6 4 20 12 6 20 6 4"/>';
      }
      if (st.loading) {
        statusEl.textContent = t("Preparing warm neural narration…", "தெளிவான குரல் ஒலி தயாராகிறது…");
      } else if (st.active) {
        statusEl.textContent = st.paused
          ? t(`Paused · Part ${st.chunk} of ${st.total}`, `நிறுத்தப்பட்டது · பகுதி ${st.chunk}/${st.total}`)
          : t(`Playing Session Audio · Part ${st.chunk} of ${st.total}`, `ஒலிக்கிறது · பகுதி ${st.chunk}/${st.total}`);
      } else {
        statusEl.textContent = t("Warm Studio Neural Voice · Tap Play to listen hands-free", "தெளிவான குரல் வழிகாட்டல் · கேட்க Play அழுத்தவும்");
      }
    };

    if (ttsUnsub) { try { ttsUnsub(); } catch {} ttsUnsub = null; }
    if (window.GKD_VOICE && window.GKD_VOICE.onStateChange) {
      ttsUnsub = window.GKD_VOICE.onStateChange(syncAudioUi);
      syncAudioUi(window.GKD_VOICE.getState());
    }

    if (btnListen) {
      btnListen.onclick = () => {
        if (window.GKD_VOICE && window.GKD_VOICE.getState().active) {
          window.GKD_VOICE.pauseOrResume();
          return;
        }
        speakText(isTa() ? sessionAudioTextTa : sessionAudioTextEn, sessionAudioTextEn, `Session ${ses.session_num}`);
      };
    }
    if (btnPause) btnPause.onclick = () => { if (window.GKD_VOICE) window.GKD_VOICE.pauseOrResume(); };
    if (btnStop) btnStop.onclick = stopSpeaking;

    root.querySelectorAll("[data-rate]").forEach((rb) => {
      rb.onclick = () => {
        root.querySelectorAll("[data-rate]").forEach((x) => x.classList.toggle("active", x === rb));
        if (window.GKD_VOICE && window.GKD_VOICE.setRate) window.GKD_VOICE.setRate(Number(rb.dataset.rate));
      };
    });

    const btnGrace = document.getElementById("vwaSpeakGraceBtn");
    if (btnGrace) {
      btnGrace.onclick = () => {
        speakText(
          isTa() ? (ses.grace_reset_ta || ses.grace_reset_en) : ses.grace_reset_en,
          `Take one slow, steady breath. ${ses.grace_reset_en}`,
          "60-Second Grace Reset"
        );
      };
    }

    const prevBtn = document.getElementById("vwaPrevSesBtn");
    const nextBtn = document.getElementById("vwaNextSesBtn");
    if (prevBtn) prevBtn.onclick = () => { if (activeSessionIdx > 0) { stopSpeaking(); activeSessionIdx--; renderMiniBook(); window.scrollTo({ top: 140, behavior: "smooth" }); } };
    if (nextBtn) nextBtn.onclick = () => { if (activeSessionIdx < activeBook.sessions.length - 1) { stopSpeaking(); activeSessionIdx++; renderMiniBook(); window.scrollTo({ top: 140, behavior: "smooth" }); } };
  }

  /* =====================================================================
     INITIALIZE PAGE
     ===================================================================== */
  async function initCounselingReader() {
    const root = document.getElementById("vwaCounselingBook");
    if (!root) return;
    const cid = root.dataset.courseId;
    const base = window.VWA_ROOT || "../..";
    try {
      const resp = await fetch(`${base}/data/counseling/${encodeURIComponent(cid)}.json?v=8.0`);
      activeBook = await resp.json();
    } catch {
      root.innerHTML = `<div class="vwa-card">Unable to load counseling sanctuary.</div>`;
      return;
    }

    renderMiniBook();
    mountCounselorPanel();
    window.addEventListener("vwa:lang-changed", () => {
      renderMiniBook();
      mountCounselorPanel();
    });
  }

  document.addEventListener("DOMContentLoaded", initCounselingReader);
})();
