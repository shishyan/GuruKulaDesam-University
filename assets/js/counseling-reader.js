/* ==========================================================================
   Vedic Wisdom Academy — Counseling Mini-Book Reader & AI Guru Counselor (v6.5)
   Powers all 20 dedicated 1-3 Month Counseling Mini-Books (/courses/<id>/)
   - Interactive 6-Session Counseling Reader (EN | தமிழ் live switchable)
   - Personal Counseling Journal + No-Shortcut Honesty Vow + Badge Unlock
   - Docked AI Guru Counselor (Text · Voice Mic/Read-Aloud · Visual Highway SVG)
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
  let recognition = null;
  let isListening = false;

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
    return { id: "VWA-2026-1001", name: isTa() ? "குருகுல மாணவர்" : "Ananya (Sample Learner)" };
  }

  function getCourseProgress(studentId, courseId) {
    const all = loadJson(COUNSEL_KEY, {});
    all[studentId] = all[studentId] || {};
    all[studentId][courseId] = Object.assign(
      { vowSigned: false, completedSessions: [], journals: {} },
      all[studentId][courseId] || {}
    );
    return { all, rec: all[studentId][courseId] };
  }

  function syncBadgeCompletion(studentId, courseId, completedSessions) {
    // When all 6 counseling sessions are honestly completed, also unlock the course badge in BADGE_KEY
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
        book: `Counseling: ${bookTitle}`,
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
     VISUAL COUNSELING MAP SVG (The Highway Home vs. Detour)
     ===================================================================== */
  function buildHighwayVisualSvg(book, session) {
    const c = book.color || "#4F46E5";
    const sNum = session ? session.session_num : 1;
    const phase = session ? t(session.phase_en, session.phase_ta) : t("Highway Home", "வாழ்வியல் நெடுஞ்சாலை");
    return `
      <div class="vwa-ai-visual-card">
        <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${c};margin-bottom:8px;">
          ${t("Highway of Life · Counseling Map", "வாழ்வியல் நெடுஞ்சாலை · ஆலோசனை வரைபடம்")}
        </div>
        <svg viewBox="0 0 420 190" style="width:100%;height:auto;border-radius:10px;background:#FFFFFF;border:1px solid #E2E8F0;">
          <defs>
            <linearGradient id="hwGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#EEF2FF"/><stop offset="100%" stop-color="#ECFDF5"/>
            </linearGradient>
          </defs>
          <!-- Main Highway Home -->
          <rect x="14" y="24" width="392" height="52" rx="12" fill="url(#hwGrad)" stroke="${c}" stroke-width="1.8"/>
          <line x1="28" y1="50" x2="392" y2="50" stroke="${c}" stroke-width="2" stroke-dasharray="7 6" opacity="0.55"/>
          <text x="34" y="42" font-size="9.5" font-weight="700" fill="#1E293B">BIRTH PURPOSE</text>
          <text x="34" y="64" font-size="8.5" fill="#475569">Unique Useful Work</text>
          <text x="388" y="42" text-anchor="end" font-size="9.5" font-weight="700" fill="#047857">HIGHER CONSCIOUSNESS</text>
          <text x="388" y="64" text-anchor="end" font-size="8.5" fill="#065F46">Way Home · Lighter Karma</text>

          <!-- Distraction Detour Curve -->
          <path d="M 110 76 Q 210 176 310 76" fill="none" stroke="#E11D48" stroke-width="2.2" stroke-dasharray="4 4"/>
          <rect x="134" y="128" width="152" height="44" rx="9" fill="#FFF1F2" stroke="#FB7185"/>
          <text x="210" y="146" text-anchor="middle" font-size="9.5" font-weight="700" fill="#BE123C">HABIT DETOUR (TEST)</text>
          <text x="210" y="161" text-anchor="middle" font-size="8.5" fill="#881337">No Shortcuts · Endure Honestly</text>

          <!-- Guru Lamp & Grace Return Arrow -->
          <circle cx="210" cy="96" r="21" fill="${c}"/>
          <text x="210" y="94" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FFFFFF">GRACE &amp;</text>
          <text x="210" y="105" text-anchor="middle" font-size="8.5" font-weight="700" fill="#FDE68A">GURU</text>
          <path d="M 210 126 L 210 119" stroke="${c}" stroke-width="2"/>
          <path d="M 210 74 L 210 66" stroke="${c}" stroke-width="2"/>
        </svg>
        <div style="margin-top:8px;font-size:0.79rem;color:#334155;background:#F8FAFC;padding:8px 10px;border-radius:8px;border-left:3px solid ${c};">
          <strong>${t(`Session ${sNum}/6`, `அமர்வு ${sNum}/6`)}:</strong> ${esc(phase)} — ${t("Seeking Grace above & Guru guidance brings you back onto the highway faster and steadier.", "இறையருளும் குரு வழிகாட்டலும் உங்களை மீண்டும் நெடுஞ்சாலைக்கு வேகமாகவும் தெளிவாகவும் கொண்டு சேர்க்கும்.")}
        </div>
      </div>`;
  }

  /* =====================================================================
     VOICE SYNTHESIS & SPEECH RECOGNITION
     ===================================================================== */
  function speakText(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const clean = String(text || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!clean) return;
    const cfg = loadJson(AI_CFG_KEY, { voiceRate: 0.94 });
    const utter = new SpeechSynthesisUtterance(clean);
    const hasTamil = /[\u0B80-\u0BFF]/.test(clean);
    utter.lang = hasTamil ? "ta-IN" : "en-US";
    utter.rate = Number(cfg.voiceRate || 0.94);
    const wave = document.getElementById("vwaCounselVoiceWave");
    if (wave) wave.classList.add("speaking");
    utter.onend = () => { if (wave) wave.classList.remove("speaking"); };
    utter.onerror = () => { if (wave) wave.classList.remove("speaking"); };
    window.speechSynthesis.speak(utter);
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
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
      `Counseling Mini-Book: ${book.book_title_en} (${book.duration_label_en || ""})`,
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
          maxTokens: 540,
        });
        if (res && res.text) {
          return { text: res.text, visual: visualSvg };
        }
      } else {
        const apiUrl = (cfg.endpoint && /^https?:\/\//i.test(cfg.endpoint) && !cfg.endpoint.includes("googleapis.com"))
          ? cfg.endpoint
          : "https://ai.gurukuladesam.org/api/chat";
        const sys = `You are a compassionate Vedic Guru Counselor at Vedic Wisdom Institute by Guru Kula Desam. Answer in ${ta ? "natural warm Tamil" : "warm, clear English"} (max 150 words). For self-harm, severe withdrawal, or abuse, immediately escalate to Level 4 Human Counselor + Tele-MANAS 14416 / KIRAN 1800-599-0019 / Emergency 112.\n${extraContext}`;
        const resp = await fetch(apiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: openModel === "zero" ? "qwen3.8-27b" : openModel,
            max_tokens: 480,
            messages: [
              { role: "system", content: sys },
              { role: "user", content: question }
            ],
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data && data.content) {
            return { text: data.content, visual: visualSvg };
          }
        }
      }
    } catch {}

    let text = "";
    let visual = "";

    if (qLow.includes("intolerable") || qLow.includes("hard") || qLow.includes("give up") || qLow.includes("struggl") || qLow.includes("overwhelm") || qLow.includes("தாங்க")) {
      text = ta
        ? `இப்போது இது கடினமாக உணரப்பட்டால், தனியாகச் சுமக்க வேண்டாம். இறைவனை உள்ளத்தில் நிறுத்தும்போது தாங்கக்கூடிய அளவே சோதனை வரும்; அதைத் தாண்டியதாகத் தோன்றும்போது மேலே உள்ள இறைவனிடமும் குருவிடமும் பெற்றோரிடமும் உதவி கேட்பதே ஞானம்.\n\nஇப்போதைய அமைதிப் பயிற்சி:\n${ses ? ses.grace_reset_ta : ""}`
        : `Pause right here—you do not have to carry an overwhelming weight alone. When you hold the Almighty in your heart, the tests placed before you stay within your capacity to endure. Whenever it feels too heavy, asking for Grace above and reaching out to your Guru or parents is strength, not weakness.\n\nDo this 60-second Grace Reset right now:\n${ses ? ses.grace_reset_en : ""}`;
      visual = buildHighwayVisualSvg(book, ses);
    } else if (qLow.includes("shortcut") || qLow.includes("cheat") || qLow.includes("fail") || qLow.includes("slip") || qLow.includes("குறுக்கு")) {
      text = ta
        ? `சறுக்கல் ஏற்படுவது தோல்வி அல்ல; ஆனால் அதை மறைப்பதோ குறுக்குவழி தேடுவதோ தேர்வை மீண்டும் எழுத வைக்கும். உண்மையாகச் சறுக்கலை ஒப்புக்கொண்டு, அடுத்த 10 நிமிடத்தில் மீண்டும் நெடுஞ்சாலைக்குத் திரும்புங்கள்.\n\nஉறுதிமொழி: ${book.no_shortcut_vow_ta}`
        : `Slipping off the highway is human—hiding it or looking for a shortcut is what keeps the karmic exam repeating. Do not cheat your own soul's polish. Honestly admit the slip, take one breath, and steer back onto the highway for the very next 10 minutes.\n\nRemember your vow: ${book.no_shortcut_vow_en}`;
    } else if (qLow.includes("visual") || qLow.includes("map") || qLow.includes("highway") || qLow.includes("detour") || qLow.includes("வரைபடம்")) {
      visual = buildHighwayVisualSvg(book, ses);
      text = ta
        ? `இதோ வாழ்வியல் நெடுஞ்சாலை ஆலோசனை வரைபடம்! கவனச் சிதறல் நம்மைத் திசைமாற்றத்திற்கு இழுத்தாலும், இறையருளும் குருவின் விளக்கும் நம்மை மீண்டும் பிறவி நோக்கப் பாதைக்கு வேகமாகக் கொண்டு சேர்க்கும்.`
        : `Here is your Highway of Life counseling map for "${book.book_title_en}". Distraction pulls travelers onto a detour that bears bitter karmic fruit—yet honest effort within your tolerance, paired with Grace above and a Guru's guidance, brings you back onto your highway home much faster.`;
    } else if (qLow.includes("practice") || qLow.includes("today") || qLow.includes("step") || qLow.includes("பயிற்சி")) {
      const steps = ses ? (ta ? ses.practice_protocol_ta : ses.practice_protocol_en) : [];
      text = ta
        ? `அமர்வு ${ses ? ses.session_num : 1} நடைமுறைப் பயிற்சி:\n` + steps.map((x, i) => `${i + 1}. ${x}`).join("\n")
        : `Here is your honest No-Shortcut Practice for Session ${ses ? ses.session_num : 1}:\n` + steps.map((x, i) => `${i + 1}. ${x}`).join("\n");
    } else {
      const anchor = ses && ses.sacred_anchor ? (ta ? ses.sacred_anchor.meaning_ta : ses.sacred_anchor.meaning_en) : "";
      text = ta
        ? `அன்புள்ள பயணியே, "${ses ? ses.title_ta : book.book_title_ta}" அமர்வில் நாம் மெருகேற்றும் ஆன்மக் கூர்மை இதுவே: ${book.karmic_test_summary_ta}\n\nமறைமொழி வழிகாட்டல்: ${anchor}\n\nஉங்கள் சவால் கடினமாக இருந்தால் 'தாங்க முடியாதபோது' பொத்தானையோ, அல்லது இன்றைய பயிற்சிக்கு 'இன்றைய பயிற்சி' பொத்தானையோ அழுத்தவும்.`
        : `Dear traveler, in Session ${ses ? ses.session_num : 1} ("${ses ? ses.title_en : book.book_title_en}"), remember why this test is before you: ${book.karmic_test_summary_en}\n\nSacred Anchor: ${anchor}\n\nAsk me anything about enduring this urge without shortcuts, or tap "Feels Intolerable" for an immediate Grace & Guru reset.`;
      if (aiMode === "visual") visual = buildHighwayVisualSvg(book, ses);
    }

    return { text, visual };
  }

  /* =====================================================================
     MOUNT AI GURU COUNSELOR SIDEBAR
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
              ${t("Private 1-on-1 · Text · Voice · Visual", "தனிப்பட்ட ஆலோசனை · உரை · குரல் · காட்சி")}
            </div>
          </div>
        </div>
        <button type="button" id="vwaCStopVoice" class="vwa-slim-btn" style="font-size:0.72rem;padding:4px 8px;">${t("Mute", "அமைதி")}</button>
      </div>

      <div class="vwa-ai-modes">
        <button type="button" class="vwa-ai-mode-btn ${aiMode === "text" ? "active" : ""}" data-cmode="text">${t("Text", "உரை")}</button>
        <button type="button" class="vwa-ai-mode-btn ${aiMode === "voice" ? "active" : ""}" data-cmode="voice">${t("Voice", "குரல்")}</button>
        <button type="button" class="vwa-ai-mode-btn ${aiMode === "visual" ? "active" : ""}" data-cmode="visual">${t("Visual", "காட்சி")}</button>
      </div>

      <div class="vwa-ai-chips">
        <button type="button" class="vwa-ai-chip" data-cprompt="This test feels intolerable right now, help me">${t("Feels Intolerable", "தாங்க முடியவில்லை")}</button>
        <button type="button" class="vwa-ai-chip" data-cprompt="Show the Highway of Life visual map">${t("Highway Map", "நெடுஞ்சாலை வரைபடம்")}</button>
        <button type="button" class="vwa-ai-chip" data-cprompt="I slipped off track—how do I return without shortcuts?">${t("I Slipped", "சறுக்கிவிட்டேன்")}</button>
        <button type="button" class="vwa-ai-chip" data-cprompt="Give me today's honest practice steps">${t("Today's Steps", "இன்றைய பயிற்சி")}</button>
      </div>

      <div class="vwa-ai-messages" id="vwaCMessages" aria-live="polite">
        <div class="vwa-ai-msg bot">
          ${t(
            `Namaskaram, traveler. You are walking through "${activeBook.book_title_en}" (${activeBook.duration_label_en}). Whenever distraction pulls you off the Highway of Life or the test feels too heavy, talk to me honestly—zero judgment, zero shortcuts.`,
            `வணக்கம் பயணியே! "${activeBook.book_title_ta}" (${activeBook.duration_label_ta}) பயணத்தில் உங்களுடன் இருக்கிறேன். மனச் சலனமோ சோதனையோ கடினமாகத் தோன்றும்போது தயங்காமல் என்னிடம் பேசுங்கள்.`
          )}
        </div>
      </div>

      <form class="vwa-ai-form" id="vwaCForm">
        <button type="button" id="vwaCMicBtn" class="vwa-slim-btn">${t("Mic", "குரல்")}</button>
        <input id="vwaCInput" type="text" placeholder="${t("Share honestly with your Guru Counselor...", "குரு ஆலோசகரிடம் வெளிப்படையாகக் கேளுங்கள்...")}">
        <button type="submit" class="vwa-btn vwa-btn-crimson vwa-btn-sm">${t("Ask", "கேள்")}</button>
      </form>
    `;

    const msgs = document.getElementById("vwaCMessages");
    const inp = document.getElementById("vwaCInput");

    const addMsg = (role, txt, vis) => {
      const d = document.createElement("div");
      d.className = `vwa-ai-msg ${role}`;
      d.innerHTML = `<div style="white-space:pre-line;">${esc(txt)}</div>${vis || ""}`;
      if (role === "bot") {
        const sb = document.createElement("button");
        sb.type = "button";
        sb.className = "vwa-ai-speak-mini";
        sb.textContent = t("Listen Aloud", "ஒலி வடிவில் கேள்");
        sb.onclick = () => speakText(txt);
        d.appendChild(sb);
      }
      msgs.appendChild(d);
      msgs.scrollTop = msgs.scrollHeight;
    };

    const ask = async (q) => {
      const clean = String(q || "").trim();
      if (!clean) return;
      addMsg("user", clean, "");
      const res = await generateCounselorReply(clean);
      addMsg("bot", res.text, res.visual);
      const ses = activeBook.sessions[activeSessionIdx];
      logParentCounselQA(clean, res.text, activeBook.book_title_en, ses ? `S${ses.session_num}: ${ses.title_en}` : "");
      if (aiMode === "voice") speakText(res.text);
    };

    host.querySelectorAll("[data-cmode]").forEach((b) => {
      b.onclick = () => {
        aiMode = b.dataset.cmode;
        host.querySelectorAll("[data-cmode]").forEach((x) => x.classList.toggle("active", x === b));
        if (aiMode === "visual") ask("Show the Highway of Life visual map");
        else if (aiMode === "voice") speakText(t("Voice counseling mode is active. Speak openly using the Mic button.", "குரல் ஆலோசனை முறை இயக்கப்பட்டது. குரல் பொத்தானை அழுத்திப் பேசுங்கள்."));
      };
    });
    host.querySelectorAll("[data-cprompt]").forEach((b) => { b.onclick = () => ask(b.dataset.cprompt); });
    document.getElementById("vwaCForm").onsubmit = (e) => { e.preventDefault(); const q = inp.value; inp.value = ""; ask(q); };
    document.getElementById("vwaCStopVoice").onclick = stopSpeaking;

    const micBtn = document.getElementById("vwaCMicBtn");
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (micBtn) {
      if (!SR) {
        micBtn.onclick = () => addMsg("bot", t("Voice microphone works in Chrome, Edge, and Safari. You can type or click Listen Aloud.", "குரல் உள்ளீடு Chrome/Edge உலாவிகளில் இயங்கும்."), "");
      } else {
        micBtn.onclick = () => {
          if (isListening && recognition) { recognition.stop(); return; }
          recognition = new SR();
          recognition.lang = isTa() ? "ta-IN" : "en-US";
          recognition.interimResults = false;
          recognition.onstart = () => { isListening = true; micBtn.classList.add("active"); micBtn.textContent = "…"; };
          recognition.onend = () => { isListening = false; micBtn.classList.remove("active"); micBtn.textContent = t("Mic", "குரல்"); };
          recognition.onresult = (ev) => {
            const tr = ev.results?.[0]?.[0]?.transcript || "";
            if (tr) { aiMode = "voice"; ask(tr); }
          };
          recognition.start();
        };
      }
    }
  }

  /* =====================================================================
     RENDER THE FULL COUNSELING MINI-BOOK
     ===================================================================== */
  function renderMiniBook() {
    const root = document.getElementById("vwaCounselingBook");
    if (!root || !activeBook) return;
    const base = window.VWA_ROOT || "../..";
    const stu = getActiveStudent();
    const { all, rec } = getCourseProgress(stu.id, activeBook.id);
    const doneSet = new Set(rec.completedSessions || []);
    const pct = Math.round((doneSet.size / activeBook.sessions.length) * 100);
    const unlocked = doneSet.size >= activeBook.sessions.length && rec.vowSigned;
    const ses = activeBook.sessions[activeSessionIdx] || activeBook.sessions[0];
    const c = activeBook.color || "#4F46E5";
    const tint = activeBook.tint || "#EEF2FF";

    const prefParas = String(t(activeBook.highway_preface_en, activeBook.highway_preface_ta)).split(/\n\n+/).filter(Boolean);
    const bodyParas = (isTa() ? ses.counseling_paragraphs_ta : ses.counseling_paragraphs_en) || [];
    const steps = (isTa() ? ses.practice_protocol_ta : ses.practice_protocol_en) || [];
    const prompts = (isTa() ? ses.reflection_prompts_ta : ses.reflection_prompts_en) || [];
    const anchor = ses.sacred_anchor || {};
    const journalVal = (rec.journals && rec.journals[String(ses.session_num)]) || "";
    const isSesDone = doneSet.has(ses.session_num);

    root.innerHTML = `
      <!-- Mini-Book Hero Banner with Artwork -->
      <div class="vwa-counsel-hero" style="background:${tint};border-color:${c};">
        <div class="vwa-chapter-art-banner" style="margin-bottom:20px;">
          <img src="${base}/assets/chapters/${esc(activeBook.hero_image)}" alt="${esc(activeBook.book_title_en)}" onerror="this.parentElement.style.display='none'">
        </div>
        <div style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-bottom:16px;">
          <img class="vwa-badge-medallion vwa-badge-medallion-lg ${unlocked ? "earned" : ""}" src="${base}/assets/badges/${esc(activeBook.id)}.png?v=7.0" alt="${esc(activeBook.badge_en)}" title="${esc(activeBook.badge_en)}">
          <div style="flex:1;min-width:240px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px;">
              <span style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${c};">
                ${t(`Counseling Mini-Book #${String(activeBook.num).padStart(2, "0")}`, `ஆலோசனைச் சிறுநூல் #${String(activeBook.num).padStart(2, "0")}`)} · ${esc(t(activeBook.duration_label_en, activeBook.duration_label_ta))}
              </span>
              <span class="vwa-badge-chip" style="background:${unlocked ? c : "#FFFFFF"};color:${unlocked ? "#FFFFFF" : c};border-color:${c};">
                ${unlocked ? "★ " + t("RECOVERY BADGE EARNED: ", "மீட்புப் பதக்கம் பெற்றது: ") : ""}${esc(t(activeBook.badge_en, activeBook.badge_ta))}
              </span>
            </div>
            <h1 class="vwa-h2" style="margin:0 0 6px;">${esc(t(activeBook.book_title_en, activeBook.book_title_ta))}</h1>
            <p style="margin:0;color:var(--ink-2);font-size:0.95rem;">${esc(t(activeBook.subtitle_en, activeBook.subtitle_ta))}</p>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:6px;font-size:0.8rem;font-weight:700;">
          <span>${t(`Traveler: ${stu.name}`, `பயணி: ${stu.name}`)}</span>
          <span style="color:${c};">${doneSet.size} / ${activeBook.sessions.length} ${t("Sessions Honestly Passed", "அமர்வுகள் நிறைவு")} (${pct}%)</span>
        </div>
        <div class="vwa-prog-track"><div class="vwa-prog-fill" style="width:${pct}%;background:${c};"></div></div>
      </div>

      <!-- Highway of Life Preface & Karmic Test Philosophy -->
      <details class="vwa-highway-card" ${activeSessionIdx === 0 ? "open" : ""}>
        <summary style="cursor:pointer;font-family:var(--font-display);font-weight:700;font-size:1.02rem;color:var(--ink);">
          ${t("Preface · Driving on the Highway of Life (Why This Test Matters)", "முன்னுரை · வாழ்வியல் நெடுஞ்சாலை (இச்சோதனை ஏன் வந்தது?)")}
        </summary>
        <div style="margin-top:14px;color:var(--ink-2);font-size:0.94rem;line-height:1.72;">
          ${prefParas.map((p) => `<p style="margin:0 0 12px;">${esc(p)}</p>`).join("")}
          <div style="padding:12px 14px;border-radius:10px;background:#FFFBEB;border-left:4px solid #D97706;color:#78350F;font-size:0.9rem;margin-top:10px;">
            <strong>${t("The Rough Edge Being Polished:", "மெருகேற்றப்படும் ஆன்மக் கூர்மை:")}</strong> ${esc(t(activeBook.karmic_test_summary_en, activeBook.karmic_test_summary_ta))}
          </div>
        </div>
      </details>

      <!-- Zero-Shortcut Honesty Vow -->
      <div class="vwa-vow-bar ${rec.vowSigned ? "signed" : ""}">
        <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;">
          <input type="checkbox" id="vwaVowCheck" ${rec.vowSigned ? "checked" : ""} style="margin-top:4px;accent-color:${c};">
          <div>
            <div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:${rec.vowSigned ? "#047857" : "#9F1239"};">
              ${rec.vowSigned ? t("Honesty Vow Accepted · Zero Shortcuts", "நேர்மை உறுதிமொழி ஏற்கப்பட்டது") : t("Required Before Badge Unlock · Zero Shortcuts, Zero Cheating", "பதக்கம் பெற அவசியம் · குறுக்குவழி இன்றி நேர்மை உறுதிமொழி")}
            </div>
            <div style="font-size:0.9rem;font-weight:600;color:var(--ink);margin-top:2px;">${esc(t(activeBook.no_shortcut_vow_en, activeBook.no_shortcut_vow_ta))}</div>
          </div>
        </label>
      </div>

      <!-- 6-Session Counseling Stepper -->
      <div class="vwa-session-pills" role="tablist">
        ${activeBook.sessions.map((s, idx) => {
          const isDone = doneSet.has(s.session_num);
          return `<button type="button" class="vwa-session-pill ${idx === activeSessionIdx ? "active" : ""} ${isDone ? "done" : ""}" data-sidx="${idx}" style="${idx === activeSessionIdx ? `background:${c};border-color:${c};color:#FFFFFF;` : ""}">
            <span>${isDone ? "✓ " : ""}${t(`Session ${s.session_num}`, `அமர்வு ${s.session_num}`)}</span>
            <small>${esc(t(s.timeline_en, s.timeline_ta))}</small>
          </button>`;
        }).join("")}
      </div>

      <!-- Active Counseling Session Chapter -->
      <article class="vwa-session-card" style="border-top:4px solid ${c};">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${c};">
              ${t(`Session ${ses.session_num} of 6`, `அமர்வு ${ses.session_num} / 6`)} · ${esc(t(ses.timeline_en, ses.timeline_ta))} · ${esc(t(ses.phase_en, ses.phase_ta))}
            </div>
            <h2 class="vwa-h2" style="margin:4px 0 0;">${esc(t(ses.title_en, ses.title_ta))}</h2>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" id="vwaListenSessionBtn" class="vwa-slim-btn">${t("Listen to Session", "ஒலி வடிவில் கேள்")}</button>
            <button type="button" onclick="window.print()" class="vwa-slim-btn no-print">${t("Print Mini-Book", "அச்சிடு")}</button>
          </div>
        </div>

        <!-- 1-on-1 Guru Opening Dialogue -->
        <div class="vwa-dialogue-box" style="background:${tint};border-left-color:${c};">
          <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${c};margin-bottom:5px;">
            ${t("One-on-One Guru Counseling Opening", "குருவின் நேரடி ஆலோசனைத் தொடக்கம்")}
          </div>
          <p style="margin:0;font-size:0.96rem;font-style:italic;color:var(--ink);line-height:1.68;">"${esc(t(ses.opening_dialogue_en, ses.opening_dialogue_ta))}"</p>
        </div>

        <!-- Vedic / Tamil Sacred Anchor -->
        ${anchor.verse_ta ? `
        <div class="gkd-verse-box" style="margin:18px 0;padding:16px 18px;border-radius:10px;background:#FFFBEB;border-left:4px solid #B45309;">
          <div style="font-size:0.75rem;font-weight:700;color:#92400E;margin-bottom:6px;">✦ ${esc(t(anchor.source_en, anchor.source_ta))}</div>
          <div style="font-weight:700;font-size:1.02rem;color:#78350F;margin-bottom:4px;">${esc(isTa() ? anchor.verse_ta : (anchor.translit || anchor.verse_ta))}</div>
          <div style="font-size:0.9rem;color:#475569;margin-bottom:8px;">${esc(isTa() ? anchor.translit : anchor.verse_ta)}</div>
          <div style="font-size:0.9rem;color:#1E293B;"><strong>${t("Essence:", "பொருள்:")}</strong> ${esc(t(anchor.meaning_en, anchor.meaning_ta))}</div>
        </div>` : ""}

        <!-- Deep Counseling Narrative -->
        <div style="font-size:0.98rem;line-height:1.78;color:var(--ink);margin:20px 0;">
          ${bodyParas.map((p) => `<p style="margin:0 0 14px;">${esc(p)}</p>`).join("")}
        </div>

        <!-- Honest No-Shortcut Practice Protocol -->
        <div style="background:#F8FAFC;border:1px solid var(--border);border-radius:12px;padding:18px 20px;margin:20px 0;">
          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:${c};margin-bottom:8px;">
            ${t("Your Honest Practice Protocol (No Shortcuts)", "நேர்மையான செயல்முறைப் பயிற்சி (குறுக்குவழி இல்லை)")}
          </div>
          <ol style="margin:0;padding-left:20px;color:var(--ink);font-size:0.93rem;line-height:1.72;">
            ${steps.map((st) => `<li style="margin-bottom:6px;">${esc(st)}</li>`).join("")}
          </ol>
        </div>

        <!-- Emergency Grace & Guru Reset (When Test Feels Intolerable) -->
        <div class="vwa-grace-box">
          <div style="font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#BE123C;margin-bottom:6px;">
            ${t("When the Test Feels Intolerable · 60-Second Grace & Guru Reset", "சோதனை தாங்க முடியாதபோது · 60-விநாடி இறையருள் & குரு மீட்பு")}
          </div>
          <p style="margin:0;font-size:0.92rem;color:#4C0519;line-height:1.68;">${esc(t(ses.grace_reset_en, ses.grace_reset_ta))}</p>
        </div>

        <!-- Honest Counseling Reflection & Journal -->
        <div class="vwa-journal-box">
          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#0F766E;margin-bottom:8px;">
            ${t("Private Counseling Check-In & Journal", "தனிப்பட்ட சுய ஆய்வு & குறிப்பேடு")}
          </div>
          <ul style="margin:0 0 12px;padding-left:18px;font-size:0.9rem;color:var(--ink-2);line-height:1.65;">
            ${prompts.map((pr) => `<li style="margin-bottom:4px;">${esc(pr)}</li>`).join("")}
          </ul>
          <textarea id="vwaSessionJournal" rows="4" style="width:100%;padding:10px 12px;border:1px solid var(--border-strong);border-radius:8px;font-family:var(--font-sans);font-size:0.9rem;" placeholder="${t("Write your honest reflection for this counseling session (saved privately on your device)...", "இந்த அமர்விற்கான உங்கள் நேர்மையான சிந்தனையை இங்கே எழுதுங்கள்...")}">${esc(journalVal)}</textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px;">
            <span id="vwaJournalSavedMsg" style="font-size:0.78rem;color:#047857;font-weight:600;"></span>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" id="vwaSaveJournalBtn" class="vwa-btn vwa-btn-outline vwa-btn-sm">${t("Save Reflection", "குறிப்பைச் சேமி")}</button>
              <button type="button" id="vwaCompleteSessionBtn" class="vwa-btn ${isSesDone ? "vwa-btn-outline" : "vwa-btn-crimson"} vwa-btn-sm">
                ${isSesDone ? t("Session Honestly Passed ✓", "அமர்வு நிறைவு ✓") : t(`Pass Session ${ses.session_num} Honestly →`, `அமர்வு ${ses.session_num} நிறைவு செய் →`)}
              </button>
            </div>
          </div>
        </div>

        <!-- Session Footer Nav -->
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:20px;padding-top:16px;border-top:1px solid var(--border);flex-wrap:wrap;">
          <button type="button" id="vwaPrevSesBtn" class="vwa-btn vwa-btn-outline vwa-btn-sm" ${activeSessionIdx === 0 ? "disabled" : ""}>← ${t("Previous Session", "முந்தைய அமர்வு")}</button>
          <a class="vwa-slim-btn" href="${base}/courses/">${t("All 20 Counseling Mini-Books", "20 ஆலோசனைச் சிறுநூல்கள்")}</a>
          <button type="button" id="vwaNextSesBtn" class="vwa-btn vwa-btn-primary vwa-btn-sm" ${activeSessionIdx >= activeBook.sessions.length - 1 ? "disabled" : ""}>${t("Next Session", "அடுத்த அமர்வு")} →</button>
        </div>
      </article>
    `;

    // Bind controls
    const vowCb = document.getElementById("vwaVowCheck");
    if (vowCb) {
      vowCb.onchange = () => {
        rec.vowSigned = vowCb.checked;
        saveJson(COUNSEL_KEY, all);
        syncBadgeCompletion(stu.id, activeBook.id, rec.completedSessions || []);
        renderMiniBook();
      };
    }

    root.querySelectorAll("[data-sidx]").forEach((b) => {
      b.onclick = () => { activeSessionIdx = Number(b.dataset.sidx); renderMiniBook(); window.scrollTo({ top: 180, behavior: "smooth" }); };
    });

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

    const btnListen = document.getElementById("vwaListenSessionBtn");
    if (btnListen) {
      btnListen.onclick = () => {
        const readText = `${t(ses.title_en, ses.title_ta)}. ${t(ses.opening_dialogue_en, ses.opening_dialogue_ta)} ${bodyParas.join(" ")}`;
        speakText(readText);
      };
    }

    const pBtn = document.getElementById("vwaPrevSesBtn");
    if (pBtn) pBtn.onclick = () => { if (activeSessionIdx > 0) { activeSessionIdx--; renderMiniBook(); window.scrollTo({ top: 180, behavior: "smooth" }); } };
    const nBtn = document.getElementById("vwaNextSesBtn");
    if (nBtn) nBtn.onclick = () => { if (activeSessionIdx < activeBook.sessions.length - 1) { activeSessionIdx++; renderMiniBook(); window.scrollTo({ top: 180, behavior: "smooth" }); } };
  }

  async function init() {
    const root = document.getElementById("vwaCounselingBook");
    if (!root) return;
    const courseId = root.dataset.courseId;
    const base = window.VWA_ROOT || "../..";
    try {
      const res = await fetch(`${base}/data/counseling/${encodeURIComponent(courseId)}.json?v=6.5`);
      activeBook = await res.json();
    } catch {
      root.innerHTML = `<div class="vwa-card">Unable to load counseling mini-book data.</div>`;
      return;
    }
    renderMiniBook();
    mountCounselorPanel();
    window.addEventListener("vwa:lang-changed", () => {
      renderMiniBook();
      mountCounselorPanel();
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
