/**
 * Vedic Wisdom Institute (https://gurukuladesam.org) — Native AI Vedic Teacher (v2.0)
 * Embedded natively across ALL 98 pages via editorial.js.
 *
 * ZERO FRONTIER MODELS (no OpenAI, no Claude, no paid Gemini API):
 *   1. Open-Weight Edge AI (Qwen 3.8 27B / Gemma SEA-LION 27B / Gemma 4 26B via headless API)
 *   2. Local In-Browser WebGPU (Qwen 3.5 2B / Gemma 4 E2B via WebLLM — 100% private)
 *   3. Zero-Model Instant Grounded Skills (15 verified skills · 147 chapters — works offline/everywhere)
 *
 * Native Teacher Surfaces:
 *   - Top Navigation "Ask Teacher" button + Mobile Drawer entry (all 98 pages)
 *   - Contextual Inline "Ask Your Vedic Teacher" bar (Text + Voice Mic + Page-Specific Prompts)
 *   - Unobtrusive Bottom-Right Teacher + Quick-Mic Bar (hidden on pages with docked Teacher panels)
 *   - Bidirectional Voice (SpeechRecognition en-IN/ta-IN + SpeechSynthesis read-aloud & Voice Mode)
 *   - In-Page Grounded Source Reader Modal (students never leave gurukuladesam.org)
 */
(() => {
  "use strict";
  if (window.__GKD_AI_ASSISTANT_MOUNTED__) return;
  window.__GKD_AI_ASSISTANT_MOUNTED__ = true;

  const AI_API_BASE = "https://ai.gurukuladesam.org";
  const INDEX_URL = `${AI_API_BASE}/data/skills-index.json`;
  const CHAT_API = `${AI_API_BASE}/api/chat`;
  const TTS_API = `${AI_API_BASE}/api/tts`;
  const STT_API = `${AI_API_BASE}/api/stt`;
  const WEBLLM_CDN = "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm";
  const TRANSFORMERS_CDN = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0/+esm";
  const AI_CFG_KEY = "vwa_ai_config_v1";
  const AI_LOG_KEY = "vwa_ai_history_v1";
  const LMS_KEY = "gkd_univ_lms_v2";

  const CRISIS_RE = /\b(suicid\w*|kill myself|end my life|self[- ]?harm\w*|overdos\w*|delirium tremens|seizures?|hallucinat\w*|domestic violence|child abuse|hang myself)\b/i;

  const AGENTS = [
    { id: "auto", en: "All-Knowing Vedic Teacher (Site + 14 Book Skills)", ta: "முழு வேத ஆசிரியர் (தளம் + 14 நூல் திறன்கள்)", slugs: null },
    { id: "site", en: "Institute Guide (98 Pages, 31 Books & 40 Mini-Books)", ta: "கழக வழிகாட்டி (98 பக்கங்கள், 31 நூல்கள், 40 சிறுநூல்கள்)", slugs: ["gkd-skill-vedic-wisdom-institute-site"] },
    { id: "l1", en: "Student Life Coach (Focus, Study & Daily Dharma)", ta: "மாணவர் வாழ்வியல் வழிகாட்டி (கவனம் & அன்றாட அறம்)", slugs: ["gkd-counselor-l1-student-life-coach", "gkd-skill-thirukkural", "gkd-skill-chanakya-vidura-niti", "gkd-skill-vedic-wisdom-institute-site"] },
    { id: "l2", en: "Vedic Life & Family Counselor (Emotions & Harmony)", ta: "வாழ்வியல் & குடும்ப ஆலோசகர்", slugs: ["gkd-counselor-l2-life-counseling", "gkd-skill-thirukkural", "gkd-skill-yoga-vasishtha", "gkd-skill-itihasa-dharma-ramayana-mahabharata", "gkd-skill-vedic-wisdom-institute-site"] },
    { id: "l3", en: "Addiction Recovery Counselor (Vedic + Clinical)", ta: "அடிமைத்தன மீட்பு ஆலோசகர்", slugs: ["gkd-counselor-l3-addiction-recovery", "gkd-skill-ayurveda-sattvavajaya-dinacharya", "gkd-skill-yoga-vasishtha", "gkd-skill-vedic-wisdom-institute-site"] },
    { id: "v1", en: "Sanatana Dharma & Karma Yoga Acharya", ta: "சனாதன தர்ம & கர்ம யோக ஆசாரியர்", slugs: ["gkd-vedic-l1-sanatana-foundations", "gkd-skill-thirukkural", "gkd-skill-itihasa-dharma-ramayana-mahabharata", "gkd-skill-ayurveda-sattvavajaya-dinacharya"] },
    { id: "v2", en: "Bhagavad Gita, Yoga Sutras & Upanishads Acharya", ta: "கீதை, யோக சூத்திரம் & உபநிடத ஆசாரியர்", slugs: ["gkd-vedic-l2-gita-yoga-upanishads", "gkd-skill-chanakya-vidura-niti", "gkd-skill-yoga-vasishtha"] },
    { id: "v3", en: "Advaita, Adi Shankaracharya & Brahma Sutras Acharya", ta: "அத்வைதம், ஆதி சங்கரர் & பிரம்ம சூத்திர ஆசாரியர்", slugs: ["gkd-vedic-l3-vedanta-brahma-sutras", "gkd-skill-adi-shankaracharya", "gkd-skill-brahma-sutras", "gkd-skill-ashtavakra-avadhuta-gita"] },
  ];

  // SVG Icons (crisp, zero emoji clutter)
  const ICO_MIC = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>`;
  const ICO_VOL = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;
  const ICO_STOP = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>`;
  const ICO_SEND = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`;
  const ICO_SLIDERS = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`;
  const ICO_BOOK = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`;

  let INDEX = null;
  let webllmMod = null;
  let webllmEngine = null;
  let loadedWebLLMId = null;
  let tfMod = null;
  let tfPipe = null;
  let loadedTfModelId = null;
  let hasWebGPU = false;
  let hasF16 = true;
  let localOllamaUrl = "http://127.0.0.1:11434";
  let localOllamaModels = [];
  let chatHistory = [];
  let voiceMode = false;
  let activeRec = null;
  let isListening = false;
  let isSpeaking = false;
  const mdCache = new Map();

  const rootBase = () => (window.VWA_ROOT || ".").replace(/\/$/, "");
  const isTa = () => document.documentElement.dataset.lang === "ta";
  const bi = (en, ta) => `<span class="t-en">${en}</span><span class="t-ta">${ta}</span>`;
  const t = (en, ta) => (isTa() ? (ta || en) : (en || ta));

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadCfg() {
    try {
      const saved = JSON.parse(localStorage.getItem(AI_CFG_KEY) || "{}");
      // Migrate legacy invalid model specs smoothly to "auto"
      let engineSpec = saved.engineSpec || "";
      if (!engineSpec) {
        if (saved.model === "zero") engineSpec = "zero";
        else if (saved.model && saved.model.includes(":")) engineSpec = saved.model;
        else engineSpec = "auto";
      }
      if (/Qwen3\.5-2B|gemma-4-E2B/i.test(engineSpec)) engineSpec = "webllm:Qwen3-1.7B-q4f16_1-MLC";
      return Object.assign(
        { model: "gemma-sea-lion", engineSpec, agentId: "", ollamaUrl: "http://127.0.0.1:11434", endpoint: "", apiKey: "", voiceRate: 0.94, autoSpeak: false },
        saved,
        { engineSpec }
      );
    } catch {
      return { model: "gemma-sea-lion", engineSpec: "auto", agentId: "", ollamaUrl: "http://127.0.0.1:11434", endpoint: "", apiKey: "", voiceRate: 0.94, autoSpeak: false };
    }
  }

  function saveCfg(patch) {
    try {
      const cur = loadCfg();
      const next = Object.assign({}, cur, patch || {});
      localStorage.setItem(AI_CFG_KEY, JSON.stringify(next));
      return next;
    } catch {
      return loadCfg();
    }
  }

  async function detectLocalOllama(baseUrl) {
    const url = String(baseUrl || localOllamaUrl || "http://127.0.0.1:11434").replace(/\/$/, "");
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 900);
      const res = await fetch(`${url}/api/tags`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return [];
      const data = await res.json();
      const rawNames = (data.models || []).map((m) => m.name).filter(Boolean);
      // Keep only clean, safe academic models for Guru Kula Desam learners
      const names = rawNames.filter((n) => !/uncensored|abliterated|dolphin/i.test(n));
      // Prioritize fast, high-reasoning multilingual models first (qwen2.5:3b, gemma3:4b, qwen3, llama3)
      const rank = (n) => {
        const s = n.toLowerCase();
        if (s.includes("qwen2.5:3b")) return 1;
        if (s.includes("gemma3:4b")) return 2;
        if (s.includes("qwen3")) return 3;
        if (s.includes("gemma3")) return 4;
        if (s.includes("qwen2.5")) return 5;
        if (s.includes("llama3")) return 6;
        return 10;
      };
      names.sort((a, b) => rank(a) - rank(b));
      localOllamaUrl = url;
      localOllamaModels = names;
      return names;
    } catch {
      return [];
    }
  }

  function logTeacherQA(question, answer, modeLabel) {
    try {
      const lms = JSON.parse(localStorage.getItem(LMS_KEY) || "{}");
      const stu = (lms.students || []).find((s) => s.id === lms.activeStudentId) || (lms.students || [])[0];
      const logs = JSON.parse(localStorage.getItem(AI_LOG_KEY) || "[]");
      logs.unshift({
        student: (stu && stu.name) || "Learner",
        book: (document.title || "Vedic Wisdom Institute").split("|")[0].trim(),
        lesson: location.pathname || "/",
        question: String(question || "").slice(0, 220),
        answer: String(answer || "").slice(0, 320),
        mode: modeLabel || (voiceMode ? "voice" : "text"),
        at: new Date().toISOString(),
      });
      localStorage.setItem(AI_LOG_KEY, JSON.stringify(logs.slice(0, 60)));
    } catch {}
  }

  function detectDefaultAgent() {
    const p = (location.pathname || "/").toLowerCase();
    if (/addiction|alcohol|smoking|vaping|gambling|pornography|gaming|social-media/.test(p)) return "l3";
    if (/anger|fear|marital|parent|burnout|inlaws|loneliness|grief|elderly/.test(p)) return "l2";
    if (/exam|study|student|focus|peer|school|assessment|classroom/.test(p)) return "l1";
    if (/university|college|book1[6-9]|book2[0-8]/.test(p)) return "v2";
    if (/books|reader|pdf/.test(p)) return "v1";
    if (/enroll|about|levels|courses|academy|study-plan/.test(p)) return "site";
    return "auto";
  }

  function getPageContext() {
    const path = location.pathname || "/";
    const title = (document.title || "").trim();
    const h1 = (document.querySelector("h1")?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 180);
    const desc = (document.querySelector('meta[name="description"]')?.content || "").trim().slice(0, 260);
    const mainText = (document.querySelector("main, article, .vwa-hero-split, body")?.textContent || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 950);
    return { path, title, h1, desc, mainText };
  }

  function getPageStarterPrompts() {
    const p = (location.pathname || "/").toLowerCase();
    if (p.includes("/courses/")) {
      return [
        { en: "Which mini-book helps overcome distraction or stress?", ta: "கவனச் சிதறல் அல்லது மன அழுத்தத்திற்கு எந்தச் சிறுநூல் உதவும்?", q: "Which counseling mini-book on gurukuladesam.org helps overcome phone/gaming distraction or stress, and how do I start?" },
        { en: "How do the 6 sessions and Recovery Badges work?", ta: "6 அமர்வுகள் & மீட்புப் பதக்கங்கள் எவ்வாறு செயல்படுகின்றன?", q: "Explain how the 40 counseling mini-books, 6 sessions, and Recovery Badges work." },
        { en: "Give me a 2-minute Vedic calm practice right now", ta: "இப்போதே 2 நிமிட வேத அமைதிப் பயிற்சி கூறுங்கள்", q: "Guide me through a practical 2-minute Vedic calm & breath reset grounded in Sivananda and Yoga Sutras." },
      ];
    }
    if (p.includes("/books/")) {
      return [
        { en: "Which textbook should a beginner start with?", ta: "புதிய மாணவர் எந்தப் பாடநூலில் தொடங்க வேண்டும்?", q: "Which of the 82 textbooks on gurukuladesam.org should a beginner start with, and how do I read or download Chapter PDFs?" },
        { en: "Summarize Thirukkural's key advice on learning", ta: "கல்வி குறித்து திருக்குறள் கூறும் முக்கிய நெறி என்ன?", q: "Summarize Thirukkural's core guidance on education, wisdom, and self-discipline with exact Adhikaram context." },
        { en: "How does Bhagavad Gita explain Karma Yoga?", ta: "பகவத் கீதை கர்ம யோகத்தை எவ்வாறு விளக்குகிறது?", q: "Explain Karma Yoga from the Bhagavad Gita clearly for a student." },
      ];
    }
    if (p.includes("/levels/") || p.includes("/assessment/") || p.includes("/study-plan/")) {
      return [
        { en: "Help me pick the right Academy Level for my age", ta: "என் வயதிற்கு ஏற்ற நிலையைத் தேர்வு செய்ய உதவுங்கள்", q: "Explain the 7 Academy Levels on gurukuladesam.org and help me choose the right level by age and experience." },
        { en: "How many hours per week does study take?", ta: "வாரம் எத்தனை மணி நேரம் படிக்க வேண்டும்?", q: "How many hours per week do the Academy levels require?" },
        { en: "What is the 3D Dharma framework?", ta: "3D அறப் பயிற்சி என்றால் என்ன?", q: "Explain Duty, Discipline, and Dignity in Vedic student life." },
      ];
    }
    if (p.includes("/student/")) {
      return [
        { en: "Build a daily student Dinacharya for focus", ta: "கவனத்திற்கான அன்றாட மாணவர் தினசரி அமை", q: "Give me a practical student Dinacharya (daily routine) for concentration, memory, and exam calm." },
        { en: "How do I beat exam anxiety using Vedic tools?", ta: "தேர்வு பயத்தை வெல்ல வேத வழிமுறைகள் என்ன?", q: "How can a student overcome exam anxiety and fear of failure using Vedic Life Coaching principles?" },
        { en: "Explain a famous Thirukkural for students", ta: "மாணவர்களுக்கான சிறந்த திருக்குறள் ஒன்றை விளக்குங்கள்", q: "Share and explain a practical Thirukkural couplet for students building discipline and focus." },
      ];
    }
    if (p.includes("/parent/")) {
      return [
        { en: "How can parents gently reduce screen addiction?", ta: "திரை பழக்கத்தை அன்புடன் குறைக்க பெற்றோர் என்ன செய்யலாம்?", q: "What Vedic parenting strategies help reduce children's screen or gaming addiction gently without conflict?" },
        { en: "Which books fit ages 5–12 at home?", ta: "5–12 வயது குழந்தைகளுக்கு வீட்டில் எந்த நூல்கள் ஏற்றவை?", q: "Which books and courses on gurukuladesam.org are best for children aged 5 to 12?" },
        { en: "How do we practice calm family harmony?", ta: "குடும்ப அமைதி & மரியாதையை எவ்வாறு வளர்ப்பது?", q: "Share Vedic Grihastha and family harmony practices for calm communication at home." },
      ];
    }
    if (p.includes("/classroom/") || p.includes("/enroll/")) {
      return [
        { en: "How do I enroll right now?", ta: "இப்போதே எவ்வாறு சேர்க்கை பெறுவது?", q: "Walk me step by step through enrollment and Live Q&A classes on gurukuladesam.org." },
        { en: "Who teaches the classes and in what languages?", ta: "வகுப்புகளை யார் எந்த மொழிகளில் கற்பிக்கிறார்கள்?", q: "Explain the classes, teachers, and English/Tamil bilingual learning options on gurukuladesam.org." },
        { en: "What makes Vedic Wisdom Institute unique?", ta: "வேத ஞானக் கழகத்தின் தனித்துவம் என்ன?", q: "What makes Vedic Wisdom Institute by Guru Kula Desam unique across its 7 levels and 40 counseling mini-books?" },
      ];
    }
    return [
      { en: "Guide me where to start on this site", ta: "இத்தளத்தில் எங்கிருந்து தொடங்குவது?", q: "I am new to Vedic Wisdom Institute (gurukuladesam.org). Guide me clearly on where to start based on my goals." },
      { en: "How do I build deep focus & overcome habits?", ta: "ஆழ்ந்த கவனம் & நல்ல பழக்கங்களை எவ்வாறு வளர்ப்பது?", q: "How do Vedic student coaching and counseling skills help build deep focus and overcome distracting habits?" },
      { en: "Teach me a verse from Gita or Thirukkural", ta: "கீதை அல்லது திருக்குறள் நல்வழி ஒன்று கற்பியுங்கள்", q: "Teach me one timeless practical lesson from Thirukkural or the Bhagavad Gita that I can apply today." },
    ];
  }

  /* =====================================================================
     UNIVERSAL NEURAL VOICE ENGINE (Cloudflare Deepgram Aura-2 TTS + Whisper STT)
     Works on 100% of browsers & OSes (Linux, Mac, Windows, iOS, Android)
     with zero broken OS speechSynthesis or blocked SpeechRecognition!
     ===================================================================== */
  let currentAudio = null;
  let currentAudioUrl = null;
  let ttsSessionSeq = 0;
  let ttsPaused = false;
  let ttsRate = 0.96;
  let ttsListeners = new Set();
  let ttsState = { active: false, paused: false, loading: false, chunk: 0, total: 0, label: "" };

  let mediaRecorder = null;
  let mediaStream = null;
  let recordedChunks = [];
  let recordTimer = null;

  function emitTtsState(patch) {
    ttsState = Object.assign({}, ttsState, patch);
    isSpeaking = ttsState.active && !ttsState.paused;
    document.querySelectorAll(".gkd-speak-indicator").forEach((el) => el.classList.toggle("active", isSpeaking));
    const stopBtn = document.getElementById("gkdVoiceStopBtn");
    if (stopBtn) stopBtn.style.display = (ttsState.active || ttsState.loading) ? "inline-flex" : "none";
    ttsListeners.forEach((fn) => { try { fn(ttsState); } catch {} });
  }

  function onTtsStateChange(fn) {
    ttsListeners.add(fn);
    return () => ttsListeners.delete(fn);
  }

  function stripForSpeech(md) {
    return String(md || "")
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/^[#>*\-\d.]+\s+/gm, "")
      .replace(/[*_~|✦★✓→←]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function chunkForSpeech(cleanText, maxLen = 580) {
    const sentences = cleanText.split(/(?<=[.!?।])\s+/);
    const chunks = [];
    let buf = "";
    for (const rawS of sentences) {
      const s = rawS.trim();
      if (!s) continue;
      if (buf && (buf.length + 1 + s.length) > maxLen) {
        chunks.push(buf);
        buf = s;
      } else {
        buf = buf ? `${buf} ${s}` : s;
      }
      while (buf.length > maxLen) {
        const cut = buf.lastIndexOf(" ", maxLen);
        const idx = cut > 120 ? cut : maxLen;
        chunks.push(buf.slice(0, idx).trim());
        buf = buf.slice(idx).trim();
      }
    }
    if (buf) chunks.push(buf);
    return chunks.length ? chunks : [cleanText.slice(0, maxLen)];
  }

  function pickBrowserVoice(hasTamil) {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    if (hasTamil) {
      return voices.find((v) => /^ta[-_]IN/i.test(v.lang)) || voices.find((v) => /^ta/i.test(v.lang)) || null;
    }
    return (
      voices.find((v) => /^en[-_]IN/i.test(v.lang) && /natural|google|female|neerja/i.test(v.name)) ||
      voices.find((v) => /^en[-_]IN/i.test(v.lang)) ||
      voices.find((v) => /^en[-_](US|GB)/i.test(v.lang)) ||
      null
    );
  }

  function stopSpeaking() {
    ttsSessionSeq++;
    ttsPaused = false;
    if (currentAudio) {
      try { currentAudio.pause(); currentAudio.src = ""; } catch {}
      currentAudio = null;
    }
    if (currentAudioUrl) {
      try { URL.revokeObjectURL(currentAudioUrl); } catch {}
      currentAudioUrl = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    emitTtsState({ active: false, paused: false, loading: false, chunk: 0, total: 0, label: "" });
  }

  function pauseOrResumeSpeaking() {
    if (!ttsState.active) return false;
    if (currentAudio) {
      if (currentAudio.paused) {
        ttsPaused = false;
        currentAudio.play().catch(() => {});
        emitTtsState({ paused: false });
      } else {
        ttsPaused = true;
        currentAudio.pause();
        emitTtsState({ paused: true });
      }
      return true;
    }
    if ("speechSynthesis" in window) {
      if (window.speechSynthesis.paused) {
        ttsPaused = false;
        window.speechSynthesis.resume();
        emitTtsState({ paused: false });
      } else {
        ttsPaused = true;
        window.speechSynthesis.pause();
        emitTtsState({ paused: true });
      }
      return true;
    }
    return false;
  }

  function setSpeakingRate(rate) {
    ttsRate = Math.max(0.75, Math.min(1.25, Number(rate) || 0.96));
    if (currentAudio) currentAudio.playbackRate = ttsRate;
  }

  const MALE_SPEAKERS = new Set(["orion", "zeus", "apollo"]);

  function resolveTtsOpts(cleanText, optsOrSpeaker) {
    const opts = typeof optsOrSpeaker === "string"
      ? { speaker: optsOrSpeaker }
      : (optsOrSpeaker || {});
    const hasTamil = /[\u0B80-\u0BFF]/.test(cleanText);
    const rawLang = String(opts.lang || "").toLowerCase();
    const lang = rawLang.startsWith("ta")
      ? "ta"
      : (rawLang.startsWith("en") ? "en" : (hasTamil ? "ta" : "en"));
    const speaker = String(
      opts.speaker || (opts.gender === "male" ? "orion" : "helena")
    ).toLowerCase();
    const gender = opts.gender
      ? String(opts.gender).toLowerCase()
      : (MALE_SPEAKERS.has(speaker) ? "male" : "female");
    return { lang, gender, speaker };
  }

  async function fetchNeuralTtsBlob(chunkText, opts) {
    const clean = String(chunkText || "").trim();
    if (!clean) throw new Error("Empty TTS text");
    const { lang, gender, speaker } = resolveTtsOpts(clean, opts);
    const resp = await fetch(TTS_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: clean, lang, gender, speaker }),
    });
    if (!resp.ok) throw new Error(`TTS HTTP ${resp.status}`);
    const ct = resp.headers.get("content-type") || "";
    if (!ct.includes("audio")) throw new Error("Non-audio TTS response");
    return await resp.blob();
  }

  async function fetchChunkUrl(text, opts) {
    const clean = stripForSpeech(text);
    if (!clean) return null;
    try {
      const blob = await fetchNeuralTtsBlob(clean, opts);
      if (!blob || blob.size < 200) return null;
      return URL.createObjectURL(blob);
    } catch {
      return null;
    }
  }

  function speakBrowserFallback(chunks, seq, hasTamil, onDone) {
    if (!("speechSynthesis" in window)) {
      emitTtsState({ active: false, loading: false });
      if (onDone) onDone();
      return;
    }
    const voice = pickBrowserVoice(hasTamil);
    if (!voice && hasTamil) {
      // No Tamil OS voice installed; emit cleanly
      emitTtsState({ active: false, loading: false });
      if (onDone) onDone();
      return;
    }
    let idx = 0;
    const playNext = () => {
      if (seq !== ttsSessionSeq || idx >= chunks.length) {
        if (seq === ttsSessionSeq) {
          emitTtsState({ active: false, paused: false, loading: false, chunk: 0, total: 0 });
          if (onDone) onDone();
        }
        return;
      }
      emitTtsState({ active: true, paused: false, loading: false, chunk: idx + 1, total: chunks.length });
      const u = new SpeechSynthesisUtterance(chunks[idx++]);
      u.lang = hasTamil ? "ta-IN" : "en-IN";
      u.rate = ttsRate;
      if (voice) u.voice = voice;
      u.onend = playNext;
      u.onerror = playNext;
      window.speechSynthesis.speak(u);
    };
    playNext();
  }

  async function speakText(text, optsOrCb) {
    const opts = typeof optsOrCb === "function" ? { onDone: optsOrCb } : (optsOrCb || {});
    stopSpeaking();
    const clean = stripForSpeech(text);
    if (!clean) return;
    const cfg = loadCfg();
    ttsRate = Math.max(0.75, Math.min(1.25, Number(opts.rate || cfg.voiceRate || 0.96)));
    const seq = ++ttsSessionSeq;
    const ttsOpts = resolveTtsOpts(clean, opts);
    const isTamil = ttsOpts.lang === "ta";
    const speakChunks = chunkForSpeech(clean, isTamil ? 360 : 560);
    const label = opts.label || "";

    emitTtsState({ active: true, paused: false, loading: true, chunk: 1, total: speakChunks.length, label });

    // Pre-fetch next chunk while current chunk plays for gapless studio narration
    // (English via Deep Male/Female Aura-2 + Tamil via Free Google Tamil TTS MP3 on /api/tts)
    let nextPromise = fetchNeuralTtsBlob(speakChunks[0], ttsOpts).catch(() => null);

    for (let i = 0; i < speakChunks.length; i++) {
      if (seq !== ttsSessionSeq) return;
      emitTtsState({ active: true, paused: false, loading: i === 0, chunk: i + 1, total: speakChunks.length, label });
      const blob = await nextPromise;
      if (seq !== ttsSessionSeq) return;
      if (i + 1 < speakChunks.length) {
        nextPromise = fetchNeuralTtsBlob(speakChunks[i + 1], ttsOpts).catch(() => null);
      }
      if (!blob || blob.size < 200) {
        // Offline emergency fallback to chunked browser speech if /api/tts is unreachable
        speakBrowserFallback(speakChunks.slice(i), seq, isTamil, opts.onDone);
        return;
      }

      emitTtsState({ active: true, paused: false, loading: false, chunk: i + 1, total: speakChunks.length, label });
      const url = URL.createObjectURL(blob);
      currentAudioUrl = url;
      const audio = new Audio(url);
      audio.playbackRate = ttsRate;
      currentAudio = audio;

      const played = await new Promise((resolve) => {
        audio.onended = () => resolve(true);
        audio.onerror = () => resolve(false);
        audio.play().catch(() => resolve(false));
      });

      try { URL.revokeObjectURL(url); } catch {}
      if (currentAudioUrl === url) currentAudioUrl = null;
      if (currentAudio === audio) currentAudio = null;
      if (seq !== ttsSessionSeq) return;
      if (!played) {
        speakBrowserFallback(speakChunks.slice(i), seq, isTamil, opts.onDone);
        return;
      }
    }

    if (seq === ttsSessionSeq) {
      emitTtsState({ active: false, paused: false, loading: false, chunk: 0, total: 0, label: "" });
      if (opts.onDone) opts.onDone();
    }
  }

  function stopVoiceCapture() {
    if (recordTimer) { clearTimeout(recordTimer); recordTimer = null; }
    if (mediaRecorder && mediaRecorder.state === "recording") {
      try { mediaRecorder.stop(); } catch {}
      return true;
    }
    if (activeRec) {
      try { activeRec.stop(); } catch {}
      return true;
    }
    return false;
  }

  /**
   * Universal Microphone Capture:
   * Uses MediaRecorder + Cloudflare Whisper-v3-Turbo (/api/stt) which works across ALL browsers
   * (Linux Chrome, Firefox, Edge, Safari, Android, iOS) in both English & Tamil!
   */
  function startVoiceCapture({ onInterim, onFinal, onState }) {
    stopSpeaking();
    if (isListening) {
      stopVoiceCapture();
      return true;
    }

    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && typeof MediaRecorder !== "undefined") {
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        mediaStream = stream;
        recordedChunks = [];
        const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"]
          .find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
        const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
        mediaRecorder = rec;
        isListening = true;
        if (onState) onState("listening");
        if (onInterim) onInterim(t("Recording… speak naturally, then tap the Mic button again to send.", "பதிவு செய்கிறேன்… பேசி முடித்ததும் மைக் பொத்தானை மீண்டும் அழுத்தவும்."));

        rec.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
        };
        rec.onstop = async () => {
          isListening = false;
          if (recordTimer) { clearTimeout(recordTimer); recordTimer = null; }
          try { stream.getTracks().forEach((tr) => tr.stop()); } catch {}
          mediaStream = null;
          mediaRecorder = null;

          const blob = new Blob(recordedChunks, { type: mime || "audio/webm" });
          recordedChunks = [];
          if (blob.size < 600) {
            if (onState) onState("idle");
            return;
          }
          if (onState) onState("transcribing");
          if (onInterim) onInterim(t("Understanding your voice…", "உங்கள் குரலைப் புரிந்துகொள்கிறேன்…"));
          try {
            const resp = await fetch(STT_API, {
              method: "POST",
              headers: {
                "Content-Type": blob.type || "audio/webm",
                "X-STT-Lang": isTa() ? "ta" : "en",
              },
              body: blob,
            });
            const data = await resp.json();
            if (onState) onState("idle");
            const txt = String((data && data.text) || "").trim();
            if (txt && onFinal) onFinal(txt);
            else if (onState) onState("error", "no_speech");
          } catch {
            if (onState) onState("error", "stt_network");
          }
        };

        rec.start(250);
        // Auto-stop after 14s so students don't accidentally leave mic open
        recordTimer = setTimeout(() => {
          if (rec.state === "recording") rec.stop();
        }, 14000);
      }).catch((err) => {
        isListening = false;
        const code = err && (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") ? "not-allowed" : "mic_unavailable";
        if (onState) onState("error", code);
      });
      return true;
    }

    // Legacy fallback if MediaRecorder is missing
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (onState) onState("unsupported");
      return false;
    }
    const rec = new SR();
    activeRec = rec;
    rec.lang = isTa() ? "ta-IN" : "en-IN";
    rec.continuous = false;
    rec.interimResults = true;
    let finalTxt = "";
    rec.onstart = () => { isListening = true; if (onState) onState("listening"); };
    rec.onresult = (ev) => {
      let interim = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const chunk = ev.results[i][0]?.transcript || "";
        if (ev.results[i].isFinal) finalTxt += chunk;
        else interim += chunk;
      }
      if (onInterim) onInterim((finalTxt + " " + interim).trim());
    };
    rec.onerror = (ev) => { isListening = false; activeRec = null; if (onState) onState("error", ev.error || "mic_error"); };
    rec.onend = () => {
      isListening = false; activeRec = null;
      if (onState) onState("idle");
      if (finalTxt.trim() && onFinal) onFinal(finalTxt.trim());
    };
    try { rec.start(); return true; } catch { isListening = false; activeRec = null; return false; }
  }

  window.GKD_VOICE = {
    speak: speakText,
    stop: stopSpeaking,
    pauseOrResume: pauseOrResumeSpeaking,
    setRate: setSpeakingRate,
    fetchChunkUrl: fetchChunkUrl,
    getState: () => ttsState,
    onStateChange: onTtsStateChange,
    startMic: startVoiceCapture,
    stopMic: stopVoiceCapture,
  };

  /* =====================================================================
     CLEAN MARKDOWN RENDERER (headings, bold, lists, internal links)
     ===================================================================== */
  function renderMarkdown(raw) {
    // Extract optional <think>...</think> Chain-of-Thought blocks into collapsible frontier-style disclosure
    let thinkHtml = "";
    let bodyRaw = String(raw || "");
    const thinkMatch = bodyRaw.match(/<think>([\s\S]*?)<\/think>/i);
    if (thinkMatch) {
      const thought = thinkMatch[1].trim();
      bodyRaw = bodyRaw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      if (thought) {
        thinkHtml = `<details class="gkd-think-box"><summary>✦ ${t("Reasoning & Reflection", "சிந்தனைப் பகுப்பாய்வு")}</summary><div class="gkd-think-body">${esc(thought).replace(/\n/g, "<br>")}</div></details>`;
      }
    } else if (/^<think>/i.test(bodyRaw) && !/<\/think>/i.test(bodyRaw)) {
      const partial = bodyRaw.replace(/^<think>/i, "").trim();
      return `<details class="gkd-think-box" open><summary>✦ ${t("Thinking deeply…", "ஆழமாகச் சிந்திக்கிறேன்…")}</summary><div class="gkd-think-body">${esc(partial).replace(/\n/g, "<br>")}</div></details>`;
    }

    const root = rootBase();
    const resolveHref = (href) => {
      const h = String(href || "").trim();
      if (/^https?:\/\//i.test(h)) return h;
      if (h.startsWith("/")) return `${root}${h}`;
      return h;
    };
    const inlineFmt = (line) => {
      let s = esc(line);
      // Markdown links [label](url)
      s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, lbl, url) => {
        const safeUrl = resolveHref(url);
        const ext = /^https?:\/\//i.test(safeUrl) && !safeUrl.includes("gurukuladesam.org");
        return `<a href="${esc(safeUrl)}"${ext ? ' target="_blank" rel="noopener"' : ""}>${lbl}</a>`;
      });
      // Bare internal site paths like `/courses/` or `/books/book1/`
      s = s.replace(/(^|[\s(])(\/(?:courses|books|levels|assessment|classroom|student|parent|teacher|admin|enroll|reader|study-plan|school|college|university|about|my-learning|boards|videos|audio|settings)(?:\/[a-z0-9\-_]*)*\/?)/gi, (m, pre, path) => {
        return `${pre}<a href="${esc(resolveHref(path))}">${path}</a>`;
      });
      // Inline code
      s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
      // Bold + Italic
      s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      s = s.replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, "$1<em>$2</em>");
      return s;
    };

    const lines = bodyRaw.replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let inUl = false;
    let inOl = false;
    const closeLists = () => {
      if (inUl) { out.push("</ul>"); inUl = false; }
      if (inOl) { out.push("</ol>"); inOl = false; }
    };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) { closeLists(); continue; }
      const hMatch = line.match(/^(#{1,4})\s+(.+)$/);
      if (hMatch) {
        closeLists();
        const lvl = Math.min(4, hMatch[1].length + 1);
        out.push(`<h${lvl} class="gkd-md-h">${inlineFmt(hMatch[2])}</h${lvl}>`);
        continue;
      }
      const ulMatch = line.match(/^(?:[-*•])\s+(.+)$/);
      if (ulMatch) {
        if (inOl) { out.push("</ol>"); inOl = false; }
        if (!inUl) { out.push('<ul class="gkd-md-list">'); inUl = true; }
        out.push(`<li>${inlineFmt(ulMatch[1])}</li>`);
        continue;
      }
      const olMatch = line.match(/^\d+[.)]\s+(.+)$/);
      if (olMatch) {
        if (inUl) { out.push("</ul>"); inUl = false; }
        if (!inOl) { out.push('<ol class="gkd-md-list">'); inOl = true; }
        out.push(`<li>${inlineFmt(olMatch[1])}</li>`);
        continue;
      }
      if (line.startsWith("> ")) {
        closeLists();
        out.push(`<blockquote class="gkd-md-quote">${inlineFmt(line.slice(2))}</blockquote>`);
        continue;
      }
      closeLists();
      out.push(`<p class="gkd-md-p">${inlineFmt(line)}</p>`);
    }
    closeLists();
    return thinkHtml + out.join("");
  }

  /* =====================================================================
     15-SKILL GROUNDED RETRIEVAL + OPEN-WEIGHT EDGE + WEBLLM + ZERO-MODEL
     ===================================================================== */
  async function ensureIndex() {
    if (INDEX) return INDEX;
    try {
      const r = await fetch(INDEX_URL);
      if (r.ok) {
        INDEX = await r.json();
        return INDEX;
      }
    } catch {}
    const base = rootBase();
    INDEX = {
      total_skills: 1,
      total_chapters: 1,
      skills: [{
        slug: "gkd-skill-vedic-wisdom-institute-site",
        title: "Vedic Wisdom Institute Site Skill",
        description: "Complete website directory & curriculum guide",
        cheatsheet_file: `${base}/skill/cheatsheet.md`,
        keywords: ["vedic", "courses", "books", "enroll", "levels", "school", "university", "counseling"],
        chapters: [{ id: "SKILL", file: `${base}/skill/SKILL.md`, title: "Website Skill Master Index", core_idea: "Complete guide to gurukuladesam.org", keywords: [] }]
      }]
    };
    return INDEX;
  }

  async function fetchSkillFile(relPath) {
    if (!relPath) return "";
    const url = relPath.startsWith("http") || relPath.startsWith(".") || relPath.startsWith("/") ? relPath : `${AI_API_BASE}/${relPath}`;
    if (mdCache.has(url)) return mdCache.get(url);
    try {
      const r = await fetch(url);
      const txt = r.ok ? await r.text() : "";
      mdCache.set(url, txt);
      return txt;
    } catch {
      return "";
    }
  }

  function retrieveTopChapters(query, agentId, pageCtx) {
    if (!INDEX || !INDEX.skills) return [];
    const agent = AGENTS.find((a) => a.id === agentId) || AGENTS[0];
    const pool = agent.slugs ? INDEX.skills.filter((s) => agent.slugs.includes(s.slug)) : INDEX.skills;
    const rawTerms = `${query} ${pageCtx.h1 || ""}`.toLowerCase().split(/[^a-z0-9\u0B80-\u0BFF]+/).filter((x) => x.length >= 3);
    const qTerms = String(query || "").toLowerCase().split(/[^a-z0-9\u0B80-\u0BFF]+/).filter((x) => x.length >= 3);
    const hits = [];

    for (const s of pool) {
      const sHay = `${s.title} ${s.description} ${(s.keywords || []).join(" ")}`.toLowerCase();
      let sScore = 0;
      for (const term of qTerms) if (sHay.includes(term)) sScore += 2;
      for (const ch of (s.chapters || [])) {
        const cHay = `${ch.title} ${ch.core_idea || ""} ${(ch.keywords || []).join(" ")}`.toLowerCase();
        let sc = sScore * 0.45;
        for (const term of qTerms) {
          if (ch.title.toLowerCase().includes(term)) sc += 6;
          else if (cHay.includes(term)) sc += (term.length > 5 ? 3.5 : 2);
        }
        for (const term of rawTerms) if (cHay.includes(term)) sc += 0.35;
        if (sc > 0.6) hits.push({ score: sc, skill: s, chapter: ch });
      }
    }
    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, 4);
  }

  function extractGroundedBullets(md, query) {
    const qTerms = String(query || "").toLowerCase().split(/[^a-z0-9\u0B80-\u0BFF]+/).filter((x) => x.length >= 3);
    const lines = String(md || "").split("\n").map((l) => l.trim()).filter(Boolean);
    const scored = [];
    for (const ln of lines) {
      if (ln.startsWith("#") || ln.startsWith("|---") || ln.startsWith("<!--") || ln.length < 20) continue;
      const low = ln.toLowerCase();
      let sc = 0;
      for (const term of qTerms) if (low.includes(term)) sc += (term.length > 5 ? 3 : 2);
      if (ln.startsWith("-") || ln.startsWith("1.") || ln.startsWith("|")) sc += 0.6;
      if (sc > 0) scored.push({ sc, ln });
    }
    scored.sort((a, b) => b.sc - a.sc);
    return scored.slice(0, 4).map((x) => x.ln.replace(/^\s*[-*]\s*/, ""));
  }

  async function runZeroModelAnswer(query, hits, pageCtx) {
    if (!hits.length) {
      return isTa()
        ? `நான் குரு குல தேசத்தின் 15 வேத மற்றும் ஆலோசனைத் திறன்களிலும் தேடினேன்.\n\nநீங்கள் இவற்றைப் பற்றிக் கேட்கலாம்:\n- மாணவர் சேர்க்கை, 7 நிலைகள், 82 பாடநூல்கள் அல்லது 40 ஆலோசனைச் சிறுநூல்கள்\n- மாணவர் கவனம், தேர்வு பயம், கோபம், குடும்ப அமைதி அல்லது அடிமைத்தன மீட்பு\n- திருக்குறள், பகவத் கீதை, பதஞ்சலி யோகம், ஆதி சங்கரர், பிரம்ம சூத்திரம் அல்லது ஆயுர்வேதம்`
        : `I searched all 15 verified Guru Kula Desam skills locally while viewing **${pageCtx.title}**.\n\nTry asking about:\n- Student enrollment, the 7 Academy Levels, 82 Textbooks, or 40 Counseling Mini-Books\n- Student study focus, exam anxiety, anger, fear, family harmony, or addiction recovery\n- Thirukkural, Chanakya/Vidura Niti, Bhagavad Gita, Patanjali Yoga Sutras, Adi Shankaracharya, Brahma Sutras, Yoga Vasishtha, or Ayurveda`;
    }
    const blocks = [];
    for (const h of hits.slice(0, 2)) {
      const md = await fetchSkillFile(h.chapter.file);
      const bullets = extractGroundedBullets(md, query);
      let b = `### ${h.chapter.title}\n${h.chapter.core_idea || ""}`;
      if (bullets.length) b += `\n- ${bullets.slice(0, 3).join("\n- ")}`;
      blocks.push(b);
    }
    return `${blocks.join("\n\n")}\n\n*Grounded directly from verified Guru Kula Desam skills (Local Zero-Model Mode).*`;
  }

  async function buildSystemPrompt(hits, agentId, pageCtx, extraLessonContext, compactLocal) {
    const agent = AGENTS.find((a) => a.id === agentId) || AGENTS[0];
    const langInstruction = isTa()
      ? "Respond warmly in clear, natural Tamil (you may include key Sanskrit/English terms in parentheses when helpful)."
      : "Respond warmly in clear, concise, practical English (include original Tamil/Sanskrit terms with plain meaning when helpful).";
    const activeRole = (window.GkdAuth && window.GkdAuth.getRole && window.GkdAuth.getRole()) || document.documentElement.dataset.role || "admin";

    if (compactLocal) {
      const topHit = hits[0] ? `${hits[0].chapter.title}: ${(hits[0].chapter.core_idea || "").slice(0, 260)}` : "";
      const extra = extraLessonContext ? `\nLesson: ${extraLessonContext.slice(0, 320)}` : "";
      return `You are ${agent.en} at Guru Kula Desam (gurukuladesam.org — Duty. Dignity. Discipline.).
Active User Role: ${activeRole.toUpperCase()}. ${langInstruction}
Think clearly and answer the user's exact question directly with wisdom, structure, and practical clarity (under 160 words unless asked for more). Cite relevant scriptures or site paths (/books/, /courses/, /boards/, /levels/, /audio/) naturally. Never invent verse numbers or medical diagnoses.
Page: ${pageCtx.title}${topHit ? `\nGrounded Context: ${topHit}` : ""}${extra}`;
    }

    const parts = [
      `CURRENT PAGE ON gurukuladesam.org: ${pageCtx.path} | Title: ${pageCtx.title} | Heading: ${pageCtx.h1}\nSummary: ${pageCtx.desc || pageCtx.mainText.slice(0, 450)}`
    ];
    if (extraLessonContext) {
      parts.push(`=== ACTIVE LESSON / COURSE CONTEXT ===\n${extraLessonContext}`);
    }
    for (const h of hits.slice(0, 2)) {
      const md = await fetchSkillFile(h.chapter.file);
      if (md) parts.push(`=== SKILL CHAPTER (${h.skill.slug} / ${h.chapter.title}) ===\n${md.slice(0, 1450)}`);
    }
    if (hits[0]?.skill?.cheatsheet_file) {
      const cs = await fetchSkillFile(hits[0].skill.cheatsheet_file);
      if (cs) parts.push(`=== AGENT CHEATSHEET (${hits[0].skill.slug}) ===\n${cs.slice(0, 900)}`);
    }
    return `You are the deeply thoughtful, reasoning Vedic Acharya & Mentor (${agent.en}) inside https://gurukuladesam.org (Guru Kula Desam — Duty. Dignity. Discipline.).
ACTIVE USER ROLE: ${activeRole.toUpperCase()} (tailor your tone, examples, and recommended pages specifically for a ${activeRole}).
REASONING & TEACHING RULES:
1. ${langInstruction}
2. THINK DEEPLY AND ANSWER DIRECTLY: Analyze the user's exact question carefully, synthesize insights cleanly like a frontier scholar-mentor, and give concrete, immediately usable guidance. Never dump raw markdown fragments or generic boilerplate.
3. Structure answers crisply (direct thesis first, 2–4 actionable points or scriptural insights, concise closing step). Aim for 120–240 words unless deep scholarly analysis is requested.
4. Ground references in the active page/lesson context and verified skill chapters below. Include direct relative site links (like /boards/, /books/, /courses/, /levels/, /assessment/, /reader/, /audio/, /videos/, /settings/) whenever directly helpful.
5. Never invent verse numbers, URLs, or medical diagnoses (keep Ayurveda & counseling strictly educational/lifestyle).
6. CRISIS SAFETY GATE: For self-harm, suicide, severe alcohol/substance withdrawal (seizures, delirium tremens, hallucinations), domestic violence, or abuse, IMMEDIATELY lead with Level 4 Human Counselor (Founder/Guru) + India Tele-MANAS 14416 / KIRAN 1800-599-0019 / Emergency 112.

${parts.join("\n\n")}`;
  }

  async function callOllamaStream(modelId, messages, opts = {}) {
    const cfg = loadCfg();
    const base = String(cfg.ollamaUrl || localOllamaUrl || "http://127.0.0.1:11434").replace(/\/$/, "");
    if (opts.onStatus) opts.onStatus(t(`Reasoning locally via Ollama (${modelId})…`, `உள்ளூர் Ollama (${modelId}) மூலம் சிந்திக்கிறேன்…`));
    const resp = await fetch(`${base}/v1/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: modelId,
        messages,
        temperature: 0.45,
        max_tokens: opts.maxTokens || 760,
        stream: true,
      }),
    });
    if (!resp.ok) throw new Error(`Ollama HTTP ${resp.status}`);
    if (!resp.body || !resp.body.getReader) {
      const j = await resp.json();
      const txt = j?.choices?.[0]?.message?.content || "";
      if (!txt) throw new Error("Empty Ollama reply");
      return txt;
    }
    const reader = resp.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    let full = "";
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() || "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const obj = JSON.parse(payload);
          const delta = obj?.choices?.[0]?.delta?.content || "";
          if (delta) {
            full += delta;
            if (opts.onDelta) opts.onDelta(full);
          }
        } catch {}
      }
    }
    if (!full.trim()) throw new Error("Empty streamed Ollama reply");
    return full.trim();
  }

  async function callOpenAICompatible(endpoint, apiKey, modelId, messages, opts = {}) {
    const headers = { "Content-Type": "application/json" };
    if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;
    const resp = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: modelId || "gemma-sea-lion",
        max_tokens: opts.maxTokens || 720,
        temperature: 0.45,
        messages,
      }),
    });
    const data = await resp.json();
    const content = data?.content || data?.choices?.[0]?.message?.content || "";
    if (!resp.ok || !content) throw new Error(data?.error?.message || data?.error || `HTTP ${resp.status}`);
    return { text: content, label: data.model_label || modelId || "Custom LLM" };
  }

  async function ensureWebLLM(modelId, onStatus) {
    if (webllmEngine && loadedWebLLMId === modelId) return webllmEngine;
    if (!hasWebGPU) throw new Error("WebGPU not available in this browser.");
    if (onStatus) onStatus(t(`Loading local thinking SLM (${modelId}) into browser GPU…`, `உள்ளூர் WebGPU AI மாதிரி (${modelId}) ஏற்றப்படுகிறது…`));
    if (!webllmMod) webllmMod = await import(WEBLLM_CDN);
    if (webllmEngine) {
      await webllmEngine.reload(modelId);
    } else {
      webllmEngine = await webllmMod.CreateMLCEngine(modelId, {
        initProgressCallback: (r) => {
          if (onStatus) onStatus(`Loading local GPU SLM (${Math.round((r.progress || 0) * 100)}%): ${r.text || ""}`);
        }
      });
    }
    loadedWebLLMId = modelId;
    return webllmEngine;
  }

  async function ensureTransformersSLM(modelId, onStatus) {
    if (tfPipe && loadedTfModelId === modelId) return tfPipe;
    if (onStatus) onStatus(t(`Loading Universal In-Browser Local SLM (${modelId.split("/").pop()})… first run caches locally in your browser.`, `உள்ளூர் உலாவி AI மாதிரி (${modelId.split("/").pop()}) ஏற்றப்படுகிறது… முதல் முறை மட்டும் பதிவிறக்கப்படும்.`));
    if (!tfMod) {
      tfMod = await import(TRANSFORMERS_CDN);
      if (tfMod.env) {
        tfMod.env.allowLocalModels = false;
        tfMod.env.useBrowserCache = true;
      }
    }
    tfPipe = await tfMod.pipeline("text-generation", modelId, {
      dtype: "q4",
      device: hasWebGPU ? "webgpu" : "wasm",
      progress_callback: (info) => {
        if (!onStatus || !info) return;
        if (info.status === "progress" && typeof info.progress === "number") {
          const fileShort = String(info.file || "").split("/").pop();
          onStatus(`Caching local browser SLM (${Math.round(info.progress)}% · ${fileShort})…`);
        } else if (info.status === "ready") {
          onStatus(t("Local browser SLM ready — reasoning now…", "உள்ளூர் AI மாதிரி தயார் — சிந்திக்கிறேன்…"));
        }
      },
    });
    loadedTfModelId = modelId;
    return tfPipe;
  }

  async function runTransformersSLM(modelId, messages, opts = {}) {
    const gen = await ensureTransformersSLM(modelId, opts.onStatus);
    let streamed = "";
    const streamer = tfMod && tfMod.TextStreamer
      ? new tfMod.TextStreamer(gen.tokenizer, {
          skip_prompt: true,
          skip_special_tokens: true,
          callback_function: (tok) => {
            streamed += tok;
            if (opts.onDelta) opts.onDelta(streamed.trim());
          },
        })
      : undefined;

    // Keep WASM prompt ultra-compact (~60 tokens) so CPU inference starts streaming in seconds!
    const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || "";
    const sysRaw = messages.find((m) => m.role === "system")?.content || "";
    const compactSys = sysRaw.slice(0, 320);
    const wasmMessages = [
      { role: "system", content: compactSys },
      { role: "user", content: lastUser.slice(0, 360) },
    ];

    const out = await gen(wasmMessages, {
      max_new_tokens: Math.min(opts.maxTokens || 140, 160),
      do_sample: false,
      repetition_penalty: 1.15,
      streamer,
    });

    let finalTxt = streamed.trim();
    if (!finalTxt && Array.isArray(out) && out[0]?.generated_text) {
      const gt = out[0].generated_text;
      if (Array.isArray(gt)) {
        const last = gt[gt.length - 1];
        finalTxt = String((last && last.content) || "").trim();
      } else {
        finalTxt = String(gt).trim();
      }
    }
    if (!finalTxt) throw new Error("Local ONNX SLM returned empty response");
    const shortName = modelId.split("/").pop();
    return { text: finalTxt, engineLabel: `In-Browser Local SLM · ${shortName}` };
  }

  async function runWebLLM(modelId, messages, opts = {}) {
    const eng = await ensureWebLLM(modelId, opts.onStatus);
    const stream = await eng.chat.completions.create({
      messages,
      temperature: 0.45,
      max_tokens: opts.maxTokens || 820,
      stream: true,
    });
    let full = "";
    for await (const chunk of stream) {
      full += chunk.choices?.[0]?.delta?.content || "";
      if (opts.onDelta) opts.onDelta(full);
    }
    if (!full.trim()) throw new Error("Empty WebLLM response");
    return { text: full.trim(), engineLabel: `Local WebGPU SLM · ${modelId.replace(/-q4f\d+_\d+-MLC$/, "")}` };
  }

  async function queryOpenWeight(question, opts = {}) {
    await ensureIndex();
    const pageCtx = getPageContext();
    const agentId = opts.agentId || detectDefaultAgent();
    const cfg = loadCfg();
    const engineSpec = opts.engine || cfg.engineSpec || "auto";
    const hits = retrieveTopChapters(question, agentId, pageCtx);
    const history = Array.isArray(opts.history) ? opts.history : [];

    if (engineSpec === "zero") {
      const text = await runZeroModelAnswer(question, hits, pageCtx);
      return { text, hits, engineLabel: t("Local Grounded Skills", "உள்ளூர் வேதத் திறன்கள்") };
    }

    const sysPrompt = await buildSystemPrompt(hits, agentId, pageCtx, opts.extraContext || "", false);
    const localSysPrompt = await buildSystemPrompt(hits, agentId, pageCtx, opts.extraContext || "", true);
    const messages = [
      { role: "system", content: sysPrompt },
      ...history.slice(-8),
      { role: "user", content: question },
    ];
    const localMessages = [
      { role: "system", content: localSysPrompt },
      ...history.slice(-4),
      { role: "user", content: question },
    ];

    // 1. Explicit Local Ollama selection
    if (engineSpec.startsWith("ollama:")) {
      const mId = engineSpec.slice(7) || localOllamaModels[0] || "qwen2.5:3b";
      const text = await callOllamaStream(mId, localMessages, { ...opts, maxTokens: opts.maxTokens || 360 });
      return { text, hits, engineLabel: `Local Ollama · ${mId}` };
    }

    // 2. Explicit In-Browser Universal ONNX SLM (Works in 100% of browsers — CPU WASM or WebGPU!)
    if (engineSpec.startsWith("onnx:")) {
      const mId = engineSpec.slice(5) || "onnx-community/Qwen2.5-0.5B-Instruct";
      const r = await runTransformersSLM(mId, localMessages, opts);
      return { text: r.text, hits, engineLabel: r.engineLabel };
    }

    // 2B. Explicit In-Browser WebGPU Thinking SLM selection
    if (engineSpec.startsWith("webllm:")) {
      const mId = engineSpec.slice(7);
      const r = await runWebLLM(mId, localMessages, opts);
      return { text: r.text, hits, engineLabel: r.engineLabel };
    }

    // 3. Explicit Custom OpenAI-compatible Endpoint (from Settings)
    if (engineSpec === "custom" && cfg.endpoint) {
      const r = await callOpenAICompatible(cfg.endpoint, cfg.apiKey, cfg.model, messages, opts);
      return { text: r.text, hits, engineLabel: r.label };
    }

    // 4. Smart Auto Reasoning Mode: Local Ollama -> Cloud Edge 27B -> WebGPU Qwen3 -> Universal In-Browser ONNX Qwen2.5 SLM
    if (engineSpec === "auto") {
      if (!localOllamaModels.length) await detectLocalOllama(cfg.ollamaUrl);
      if (localOllamaModels.length) {
        try {
          const bestLocal = localOllamaModels[0];
          const text = await callOllamaStream(bestLocal, localMessages, { ...opts, maxTokens: opts.maxTokens || 360 });
          return { text, hits, engineLabel: `Local Ollama · ${bestLocal}` };
        } catch {}
      }
      if (cfg.endpoint && /^https?:\/\//i.test(cfg.endpoint)) {
        try {
          const r = await callOpenAICompatible(cfg.endpoint, cfg.apiKey, cfg.model, messages, opts);
          return { text: r.text, hits, engineLabel: r.label };
        } catch {}
      }
      try {
        const r = await callOpenAICompatible(CHAT_API, "", "gemma-sea-lion", messages, opts);
        return { text: r.text, hits, engineLabel: r.label };
      } catch (cloudErr) {
        if (hasWebGPU) {
          try {
            const slmId = hasF16 ? "Qwen3-1.7B-q4f16_1-MLC" : "Qwen2.5-1.5B-Instruct-q4f32_1-MLC";
            const r = await runWebLLM(slmId, localMessages, opts);
            return { text: r.text, hits, engineLabel: `${r.engineLabel} (Auto-Failover)` };
          } catch {}
        }
        // Universal In-Browser Local SLM (CPU WASM — runs in EVERY browser with zero quota limits!)
        const r = await runTransformersSLM("HuggingFaceTB/SmolLM2-135M-Instruct", localMessages, opts);
        return { text: r.text, hits, engineLabel: `${r.engineLabel} (Local Failover)` };
      }
    }

    // 5. Explicit Cloud Edge Open-Weight 27B selection (auto-fails over to Local Ollama -> WebGPU -> Universal Browser SLM)
    const modelId = engineSpec.startsWith("cloud:") ? engineSpec.slice(6) : (engineSpec || "gemma-sea-lion");
    try {
      const r = await callOpenAICompatible(CHAT_API, "", modelId, messages, opts);
      return { text: r.text, hits, engineLabel: r.label };
    } catch (cloudErr) {
      if (!localOllamaModels.length) await detectLocalOllama(cfg.ollamaUrl);
      if (localOllamaModels.length) {
        const bestLocal = localOllamaModels[0];
        const text = await callOllamaStream(bestLocal, localMessages, { ...opts, maxTokens: opts.maxTokens || 360 });
        return { text, hits, engineLabel: `Local Ollama · ${bestLocal} (Cloud Quota Failover)` };
      }
      if (hasWebGPU) {
        try {
          const slmId = hasF16 ? "Qwen3-1.7B-q4f16_1-MLC" : "Qwen2.5-1.5B-Instruct-q4f32_1-MLC";
          const r = await runWebLLM(slmId, localMessages, opts);
          return { text: r.text, hits, engineLabel: `${r.engineLabel} (Cloud Quota Failover)` };
        } catch {}
      }
      const r = await runTransformersSLM("HuggingFaceTB/SmolLM2-135M-Instruct", localMessages, opts);
      return { text: r.text, hits, engineLabel: `${r.engineLabel} (Cloud Quota Failover)` };
    }
  }

  /* =====================================================================
     STYLES — 100% Native to editorial.css v5.0 Executive Optical-White
     ===================================================================== */
  function injectStyles() {
    if (document.getElementById("gkd-teacher-native-css")) return;
    const style = document.createElement("style");
    style.id = "gkd-teacher-native-css";
    style.textContent = `
      /* Prevent off-canvas drawer from ever creating horizontal scrollbar */
      html, body { overflow-x: clip; }

      /* Header Native Ask Teacher Button */
      .gkd-nav-teacher-btn{
        display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;
        border-radius:999px;border:1px solid #E5E7EB;background:#F6F7F9;color:#0B0D12;
        font:600 12px/1 var(--font-sans,"Instrument Sans",system-ui,sans-serif);
        cursor:pointer;white-space:nowrap;transition:all .15s ease;flex-shrink:0;
      }
      .gkd-nav-teacher-btn:hover{border-color:#9F1239;color:#9F1239;background:#FFF1F2;}
      .gkd-nav-teacher-btn .gkd-live-dot{width:7px;height:7px;border-radius:50%;background:#047857;box-shadow:0 0 0 3px rgba(4,120,87,.14);}
      @media(max-width:1280px){html[data-lang="ta"] .gkd-nav-teacher-btn{display:none;}}
      @media(max-width:960px){.gkd-nav-teacher-btn{display:none;}}

      /* Inline Contextual "Ask Your Vedic Teacher" Strip */
      .gkd-inline-teacher-sec{
        padding:22px 0;background:#FFFFFF;border-bottom:1px solid var(--border,#E5E7EB);
      }
      .gkd-inline-teacher-card{
        background:linear-gradient(180deg,#FFFFFF 0%,#F8FAFC 100%);
        border:1px solid var(--border-strong,#CBD5E1);border-radius:16px;
        padding:18px 22px;box-shadow:0 6px 24px rgba(11,13,18,.04);
        display:grid;grid-template-columns:minmax(220px,0.95fr) minmax(300px,1.55fr);gap:18px 26px;align-items:center;
      }
      @media(max-width:920px){.gkd-inline-teacher-card{grid-template-columns:1fr;padding:16px;}}
      .gkd-it-brand{display:flex;align-items:flex-start;gap:12px;}
      .gkd-it-avatar{
        width:42px;height:42px;border-radius:50%;border:1px solid var(--border,#E5E7EB);
        background:#FFFFFF;padding:2px;flex-shrink:0;position:relative;
      }
      .gkd-it-avatar img{width:100%;height:100%;border-radius:50%;object-fit:cover;}
      .gkd-it-avatar::after{
        content:"";position:absolute;right:0;bottom:0;width:10px;height:10px;border-radius:50%;
        background:#047857;border:2px solid #FFFFFF;
      }
      .gkd-it-kicker{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#9F1239;margin-bottom:2px;}
      .gkd-it-title{margin:0;font-family:var(--font-display,"Plus Jakarta Sans",sans-serif);font-size:1.05rem;font-weight:700;color:#0B0D12;letter-spacing:-.015em;}
      .gkd-it-sub{margin:3px 0 0;font-size:.83rem;color:#3F4450;line-height:1.45;}

      .gkd-it-form{display:flex;gap:8px;align-items:center;background:#FFFFFF;border:1px solid #CBD5E1;border-radius:12px;padding:5px 6px 5px 14px;transition:border-color .15s,box-shadow .15s;}
      .gkd-it-form:focus-within{border-color:#9F1239;box-shadow:0 0 0 3px rgba(159,18,57,.1);}
      .gkd-it-form input{flex:1;min-width:0;border:none;background:transparent;color:#0B0D12;font:500 14px/1.4 var(--font-sans,sans-serif);outline:none;padding:6px 0;}
      .gkd-it-form input::placeholder{color:#6B7280;}
      .gkd-icon-btn{
        display:inline-flex;align-items:center;justify-content:center;gap:5px;
        height:36px;min-width:36px;padding:0 10px;border-radius:9px;
        border:1px solid #E5E7EB;background:#F6F7F9;color:#0B0D12;
        font:600 12.5px/1 var(--font-sans,sans-serif);cursor:pointer;transition:all .15s;flex-shrink:0;
      }
      .gkd-icon-btn:hover{border-color:#9F1239;color:#9F1239;background:#FFF1F2;}
      .gkd-icon-btn.listening{background:#9F1239;border-color:#9F1239;color:#FFFFFF;animation:gkdPulse 1.2s infinite;}
      .gkd-ask-submit{
        display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 15px;border-radius:9px;
        border:none;background:#0F172A;color:#FFFFFF;font:600 13px/1 var(--font-sans,sans-serif);
        cursor:pointer;transition:background .15s;flex-shrink:0;
      }
      .gkd-ask-submit:hover{background:#9F1239;}
      .gkd-ask-submit:disabled{opacity:.5;cursor:not-allowed;}
      .gkd-it-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;}
      .gkd-chip{
        background:#FFFFFF;color:#3F4450;border:1px solid #E5E7EB;border-radius:999px;
        padding:5px 11px;font:600 11.5px/1.2 var(--font-sans,sans-serif);cursor:pointer;transition:all .14s;
      }
      .gkd-chip:hover{border-color:#9F1239;color:#9F1239;background:#FFF1F2;}

      /* Floating Teacher + Quick-Mic Bar (bottom-right) */
      .gkd-fab-dock{
        position:fixed;right:20px;bottom:20px;z-index:99980;
        display:inline-flex;align-items:center;background:#0F172A;color:#FFFFFF;
        border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:4px;
        box-shadow:0 12px 32px rgba(11,13,18,.24);
      }
      .gkd-fab-main{
        display:inline-flex;align-items:center;gap:8px;border:none;background:transparent;color:#FFFFFF;
        padding:8px 13px 8px 14px;border-radius:999px;
        font:600 13px/1 var(--font-display,"Plus Jakarta Sans",sans-serif);cursor:pointer;transition:background .15s;
      }
      .gkd-fab-main:hover{background:rgba(255,255,255,.1);}
      .gkd-fab-main .dot{width:8px;height:8px;border-radius:50%;background:#10B981;flex-shrink:0;}
      .gkd-fab-mic{
        display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;
        border-radius:50%;border:none;background:#9F1239;color:#FFFFFF;cursor:pointer;
        transition:transform .14s,background .14s;
      }
      .gkd-fab-mic:hover{background:#BE123C;transform:scale(1.05);}
      .gkd-fab-mic.listening{background:#DC2626;animation:gkdPulse 1.1s infinite;}

      /* Slide-Over Native Teacher Panel */
      .gkd-backdrop{
        position:fixed;inset:0;z-index:99985;background:rgba(11,13,18,.32);
        backdrop-filter:blur(2px);display:none;
      }
      .gkd-backdrop.open{display:block;}
      .gkd-drawer{
        position:fixed;top:0;right:0;bottom:0;width:min(460px,100vw);z-index:99990;
        display:flex;flex-direction:column;background:#FFFFFF;color:#0B0D12;
        border-left:1px solid #CBD5E1;box-shadow:-18px 0 54px rgba(11,13,18,.16);
        font-family:var(--font-sans,"Instrument Sans","Noto Sans Tamil",system-ui,sans-serif);
        transform:translateX(104%);transition:transform .22s cubic-bezier(.22,1,.36,1);
      }
      .gkd-drawer.open{transform:translateX(0);}

      .gkd-d-head{
        padding:14px 16px;background:#FFFFFF;border-bottom:1px solid #E5E7EB;
        display:flex;align-items:center;justify-content:space-between;gap:10px;
      }
      .gkd-d-id{display:flex;align-items:center;gap:10px;min-width:0;}
      .gkd-d-crest{width:36px;height:36px;border-radius:50%;border:1px solid #E5E7EB;overflow:hidden;flex-shrink:0;position:relative;}
      .gkd-d-crest img{width:100%;height:100%;object-fit:cover;}
      .gkd-d-crest.active{box-shadow:0 0 0 3px rgba(159,18,57,.28);border-color:#9F1239;}
      .gkd-d-title{margin:0;font:700 15px/1.2 var(--font-display,"Plus Jakarta Sans",sans-serif);color:#0B0D12;}
      .gkd-d-sub{font-size:11.5px;color:#047857;font-weight:600;margin-top:2px;}
      .gkd-d-actions{display:flex;align-items:center;gap:6px;flex-shrink:0;}
      .gkd-pill-toggle{
        display:inline-flex;align-items:center;gap:5px;height:30px;padding:0 10px;border-radius:999px;
        border:1px solid #E5E7EB;background:#F6F7F9;color:#3F4450;
        font:600 11.5px/1 var(--font-sans,sans-serif);cursor:pointer;transition:all .14s;
      }
      .gkd-pill-toggle:hover{border-color:#9F1239;color:#9F1239;}
      .gkd-pill-toggle.on{background:#FFF1F2;border-color:#9F1239;color:#9F1239;}
      .gkd-close-btn{
        width:30px;height:30px;border-radius:8px;border:1px solid transparent;background:transparent;
        color:#6B7280;font-size:20px;line-height:1;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;
      }
      .gkd-close-btn:hover{background:#F6F7F9;color:#0B0D12;}

      /* Collapsible Settings Strip (keeps UI calm by default) */
      .gkd-d-meta-bar{
        padding:7px 16px;background:#F6F7F9;border-bottom:1px solid #E5E7EB;
        display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:#3F4450;
      }
      .gkd-settings-toggle{
        display:inline-flex;align-items:center;gap:5px;background:#FFFFFF;border:1px solid #E5E7EB;
        border-radius:7px;padding:4px 9px;font:600 11px/1 var(--font-sans,sans-serif);color:#3F4450;cursor:pointer;
      }
      .gkd-settings-toggle:hover{border-color:#9F1239;color:#9F1239;}
      .gkd-d-settings{
        display:none;padding:10px 16px;background:#F8FAFC;border-bottom:1px solid #E5E7EB;gap:8px;
      }
      .gkd-d-settings.open{display:grid;}
      .gkd-d-settings label{display:block;font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#6B7280;margin-bottom:3px;}
      .gkd-d-settings select{
        width:100%;background:#FFFFFF;color:#0B0D12;border:1px solid #CBD5E1;border-radius:8px;
        padding:7px 9px;font:600 12px/1.3 var(--font-sans,sans-serif);
      }

      .gkd-d-crisis{
        display:none;background:#FFF1F2;border-bottom:1px solid #FECDD3;
        padding:10px 16px;font-size:12px;line-height:1.5;color:#881337;
      }
      .gkd-d-crisis strong{color:#9F1239;}

      .gkd-d-msgs{
        flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px;background:#FFFFFF;
      }
      .gkd-msg{padding:11px 14px;border-radius:14px;font-size:13.5px;line-height:1.58;word-break:break-word;}
      .gkd-msg.u{
        background:#0F172A;color:#FFFFFF;align-self:flex-end;max-width:85%;border-radius:14px 14px 4px 14px;
      }
      .gkd-msg.a{
        background:#F8FAFC;border:1px solid #E5E7EB;color:#0B0D12;align-self:flex-start;max-width:96%;border-radius:14px 14px 14px 4px;
      }
      .gkd-msg-head{
        display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;
      }
      .gkd-msg-tag{font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#9F1239;}
      .gkd-msg.u .gkd-msg-tag{color:#CBD5E1;}
      .gkd-think-box{margin:0 0 10px;padding:8px 11px;border-radius:10px;background:#F1F5F9;border:1px solid #CBD5E1;font-size:12px;color:#334155;}
      .gkd-think-box summary{cursor:pointer;font-weight:700;color:#1E3A8A;user-select:none;}
      .gkd-think-body{margin-top:6px;padding-top:6px;border-top:1px dashed #CBD5E1;line-height:1.5;color:#475569;font-size:11.8px;}
      .gkd-msg-speak{
        display:inline-flex;align-items:center;gap:4px;background:#FFFFFF;border:1px solid #E5E7EB;
        border-radius:999px;padding:3px 8px;font:600 10.5px/1 var(--font-sans,sans-serif);color:#3F4450;cursor:pointer;
      }
      .gkd-msg-speak:hover{border-color:#9F1239;color:#9F1239;background:#FFF1F2;}

      /* Markdown inside messages */
      .gkd-md-p{margin:0 0 8px;}
      .gkd-md-p:last-child{margin-bottom:0;}
      .gkd-md-h{margin:10px 0 5px;font-family:var(--font-display,sans-serif);font-size:.92rem;font-weight:700;color:#0B0D12;}
      .gkd-md-list{margin:4px 0 8px;padding-left:18px;}
      .gkd-md-list li{margin-bottom:4px;}
      .gkd-md-quote{margin:6px 0;padding:6px 10px;border-left:3px solid #9F1239;background:#FFF1F2;border-radius:0 6px 6px 0;font-size:.88em;}
      .gkd-msg a{color:#9F1239;font-weight:600;text-decoration:underline;text-underline-offset:2px;}
      .gkd-msg code{background:#EEF2F6;padding:1px 5px;border-radius:4px;font-size:.88em;}

      .gkd-srcs{margin-top:9px;padding-top:8px;border-top:1px solid #E5E7EB;display:flex;flex-wrap:wrap;gap:5px;}
      .gkd-src-btn{
        display:inline-flex;align-items:center;gap:5px;font:600 11px/1.2 var(--font-sans,sans-serif);
        background:#FFFFFF;color:#3F4450;border:1px solid #E5E7EB;border-radius:8px;padding:4px 8px;cursor:pointer;
      }
      .gkd-src-btn:hover{border-color:#9F1239;color:#9F1239;background:#FFF1F2;}

      .gkd-d-quick{
        padding:8px 14px;background:#F6F7F9;border-top:1px solid #E5E7EB;
        display:flex;gap:6px;flex-wrap:wrap;
      }
      .gkd-d-foot{
        padding:10px 12px;background:#FFFFFF;border-top:1px solid #E5E7EB;
        display:flex;align-items:center;gap:7px;
      }
      .gkd-d-foot input{
        flex:1;min-width:0;background:#F6F7F9;color:#0B0D12;border:1px solid #CBD5E1;
        border-radius:10px;padding:9px 11px;font:500 13.5px/1.3 var(--font-sans,sans-serif);
      }
      .gkd-d-foot input:focus{outline:none;border-color:#9F1239;background:#FFFFFF;}
      .gkd-voice-hint{
        display:none;padding:6px 14px;background:#FFF1F2;border-top:1px solid #FECDD3;
        font-size:11.5px;font-weight:600;color:#9F1239;align-items:center;justify-content:space-between;
      }
      .gkd-voice-hint.show{display:flex;}

      /* In-Page Source Chapter Modal (zero external navigation) */
      .gkd-src-modal{
        position:fixed;inset:0;z-index:99995;background:rgba(11,13,18,.48);backdrop-filter:blur(3px);
        display:none;align-items:center;justify-content:center;padding:20px;
      }
      .gkd-src-modal.open{display:flex;}
      .gkd-src-sheet{
        width:min(760px,100%);max-height:min(82vh,760px);background:#FFFFFF;color:#0B0D12;
        border:1px solid #CBD5E1;border-radius:16px;box-shadow:0 24px 64px rgba(11,13,18,.24);
        display:flex;flex-direction:column;overflow:hidden;
      }
      .gkd-src-sheet-head{
        padding:14px 18px;background:#F6F7F9;border-bottom:1px solid #E5E7EB;
        display:flex;align-items:center;justify-content:space-between;gap:12px;
      }
      .gkd-src-sheet-body{
        padding:18px 22px;overflow-y:auto;font-size:14px;line-height:1.68;color:#0B0D12;
      }

      @keyframes gkdPulse{
        0%{box-shadow:0 0 0 0 rgba(159,18,57,.45);}
        70%{box-shadow:0 0 0 10px rgba(159,18,57,0);}
        100%{box-shadow:0 0 0 0 rgba(159,18,57,0);}
      }
      @media print{
        .gkd-nav-teacher-btn,.gkd-inline-teacher-sec,.gkd-fab-dock,.gkd-backdrop,.gkd-drawer,.gkd-src-modal{display:none!important;}
      }
    `;
    document.head.appendChild(style);
  }

  /* =====================================================================
     MOUNT NATIVE SURFACES ACROSS THE WEBSITE
     ===================================================================== */
  async function mountNativeTeacher() {
    injectStyles();

    // Detect WebGPU & Local Ollama concurrently so real Local SLM / LLM options appear immediately
    const cfg = loadCfg();
    await Promise.all([
      (async () => {
        if (navigator.gpu) {
          try {
            const ad = await navigator.gpu.requestAdapter();
            if (ad) {
              hasWebGPU = true;
              hasF16 = ad.features ? ad.features.has("shader-f16") : false;
            }
          } catch {}
        }
      })(),
      detectLocalOllama(cfg.ollamaUrl),
    ]);

    voiceMode = Boolean(cfg.autoSpeak);
    const defaultAgent = cfg.agentId && AGENTS.some((a) => a.id === cfg.agentId) ? cfg.agentId : detectDefaultAgent();
    const selectedEngine = cfg.engineSpec || "auto";
    const ollamaOptionsHtml = localOllamaModels
      .slice(0, 6)
      .map((m) => `<option value="ollama:${esc(m)}" ${selectedEngine === `ollama:${m}` ? "selected" : ""}>Local Ollama LLM: ${esc(m)} (Instant · Private)</option>`)
      .join("");
    const webGpuOptionsHtml = hasWebGPU
      ? `
            <option value="webllm:${hasF16 ? "Qwen3-4B-q4f16_1-MLC" : "Qwen2.5-3B-Instruct-q4f32_1-MLC"}" ${selectedEngine.includes("Qwen3-4B") ? "selected" : ""}>In-Browser WebGPU Thinking SLM: Qwen3 4B (Deep Reasoning)</option>
            <option value="webllm:${hasF16 ? "Qwen3-1.7B-q4f16_1-MLC" : "Qwen2.5-1.5B-Instruct-q4f32_1-MLC"}" ${selectedEngine.includes("Qwen3-1.7B") ? "selected" : ""}>In-Browser WebGPU Thinking SLM: Qwen3 1.7B (Fast)</option>
            <option value="webllm:${hasF16 ? "Qwen2.5-3B-Instruct-q4f16_1-MLC" : "Qwen2.5-3B-Instruct-q4f32_1-MLC"}" ${selectedEngine.includes("Qwen2.5-3B") ? "selected" : ""}>In-Browser WebGPU SLM: Qwen2.5 3B (Multilingual)</option>
            <option value="webllm:${hasF16 ? "Llama-3.2-3B-Instruct-q4f16_1-MLC" : "Llama-3.2-3B-Instruct-q4f32_1-MLC"}" ${selectedEngine.includes("Llama-3.2-3B") ? "selected" : ""}>In-Browser WebGPU SLM: Llama 3.2 3B</option>
            <option value="webllm:${hasF16 ? "gemma-2-2b-it-q4f16_1-MLC" : "gemma-2-2b-it-q4f32_1-MLC"}" ${selectedEngine.includes("gemma-2-2b") ? "selected" : ""}>In-Browser WebGPU SLM: Gemma 2 2B</option>`
      : "";
    const pageCtx = getPageContext();
    const prompts = getPageStarterPrompts();
    const logoUrl = `${rootBase()}/assets/logo.png`;
    const hasDockedPanel = Boolean(document.getElementById("vwaAiTeacherPanel") || document.getElementById("vwaAiCounselorPanel"));

    /* 1. Build Slide-Over Teacher Panel + Backdrop + In-Page Source Modal */
    const backdrop = document.createElement("div");
    backdrop.className = "gkd-backdrop no-print";

    const drawer = document.createElement("aside");
    drawer.className = "gkd-drawer no-print";
    drawer.setAttribute("aria-label", "Vedic Wisdom Teacher");
    drawer.innerHTML = `
      <div class="gkd-d-head">
        <div class="gkd-d-id">
          <div class="gkd-d-crest gkd-speak-indicator"><img src="${esc(logoUrl)}" alt="Vedic Teacher"></div>
          <div>
            <h3 class="gkd-d-title">${bi("Vedic Wisdom Teacher", "வேத ஞான ஆசிரியர்")}</h3>
            <div class="gkd-d-sub">${bi("15 Verified Book Skills · Text & Voice", "15 வேத நூல் திறன்கள் · உரை & குரல்")}</div>
          </div>
        </div>
        <div class="gkd-d-actions">
          <button type="button" id="gkdVoiceStopBtn" class="gkd-pill-toggle on" style="display:none;" title="Stop Speaking">${ICO_STOP}<span>${bi("Stop", "நிறுத்து")}</span></button>
          <button type="button" id="gkdVoiceModeBtn" class="gkd-pill-toggle ${voiceMode ? "on" : ""}" title="Auto-read answers aloud">${ICO_VOL}<span>${bi("Voice", "குரல்")}</span></button>
          <button type="button" id="gkdDrawerClose" class="gkd-close-btn" aria-label="Close">×</button>
        </div>
      </div>

      <div class="gkd-d-meta-bar">
        <span id="gkdActiveRoleSummary">${bi("Auto-guided for this page · Open-Weight Acharya", "இப்பக்கத்திற்கு ஏற்ப வழிகாட்டும் வேத ஆசிரியர்")}</span>
        <button type="button" id="gkdSettingsBtn" class="gkd-settings-toggle">${ICO_SLIDERS}<span>${bi("Teacher & Model", "ஆசிரியர்")}</span></button>
      </div>

      <div class="gkd-d-settings" id="gkdSettingsPanel">
        <div>
          <label for="gkdAgentSel">${bi("Specialist Acharya / Counselor", "சிறப்பு ஆசிரியர் / ஆலோசகர்")}</label>
          <select id="gkdAgentSel">
            ${AGENTS.map((a) => `<option value="${a.id}" ${a.id === defaultAgent ? "selected" : ""}>${esc(a.en)}</option>`).join("")}
          </select>
        </div>
        <div>
          <label for="gkdEngineSel">${bi("Reasoning LLM / Local SLM Engine", "சிந்தனை AI / உள்ளூர் LLM இயந்திரம்")}</label>
          <select id="gkdEngineSel">
            <option value="auto" ${selectedEngine === "auto" ? "selected" : ""}>Smart Auto Reasoning (${localOllamaModels.length ? `Local Ollama: ${esc(localOllamaModels[0])}` : "Cloud 27B → Local Browser SLM"})</option>
            ${ollamaOptionsHtml}
            <option value="onnx:HuggingFaceTB/SmolLM2-135M-Instruct" ${selectedEngine === "onnx:HuggingFaceTB/SmolLM2-135M-Instruct" ? "selected" : ""}>In-Browser Local SLM (Instant CPU): SmolLM2 135M (Zero Quota)</option>
            <option value="onnx:HuggingFaceTB/SmolLM2-360M-Instruct" ${selectedEngine === "onnx:HuggingFaceTB/SmolLM2-360M-Instruct" ? "selected" : ""}>In-Browser Local SLM (Balanced CPU): SmolLM2 360M (Zero Quota)</option>
            <option value="onnx:onnx-community/Qwen2.5-0.5B-Instruct" ${selectedEngine === "onnx:onnx-community/Qwen2.5-0.5B-Instruct" ? "selected" : ""}>In-Browser Local SLM (Multilingual): Qwen2.5 0.5B (Zero Quota)</option>
            ${webGpuOptionsHtml}
            <option value="cloud:gemma-sea-lion" ${selectedEngine === "cloud:gemma-sea-lion" ? "selected" : ""}>Cloud Edge: Gemma SEA-LION 27B (EN &amp; Tamil)</option>
            <option value="cloud:qwen3.8-27b" ${selectedEngine === "cloud:qwen3.8-27b" ? "selected" : ""}>Cloud Edge: Qwen 3.8 27B</option>
            <option value="cloud:gemma4-26b" ${selectedEngine === "cloud:gemma4-26b" ? "selected" : ""}>Cloud Edge: Gemma 4 26B (Deep Reasoning)</option>
            <option value="zero" ${selectedEngine === "zero" ? "selected" : ""}>Offline Skill Lookup (No LLM Reasoning)</option>
          </select>
        </div>
      </div>

      <div class="gkd-d-crisis" id="gkdCrisisBar">
        <strong>${bi("Level 4 Human Counselor & Urgent Support:", "நிலை 4 மனித ஆலோசகர் & அவசர உதவி:")}</strong>
        ${bi("Please reach out right now — India Tele-MANAS <strong>14416</strong> · KIRAN <strong>1800-599-0019</strong> · Emergency <strong>112</strong> · or connect with our Founder/Guru directly.", "உடனே உதவி பெறுங்கள் — Tele-MANAS <strong>14416</strong> · KIRAN <strong>1800-599-0019</strong> · அவசரம் <strong>112</strong>.")}
      </div>

      <div class="gkd-d-msgs" id="gkdMsgs" aria-live="polite">
        <div class="gkd-msg a">
          <div class="gkd-msg-head">
            <span class="gkd-msg-tag">${bi("Vedic Teacher · Ready", "வேத ஆசிரியர் · தயார்")}</span>
          </div>
          <div class="gkd-msg-body">
            <p class="gkd-md-p">${bi(
              "Namaskaram! I am your native Vedic Teacher right here inside <strong>gurukuladesam.org</strong>. Type or tap the <strong>microphone</strong> to ask anything about this page, our 31 illustrated textbooks, 40 counseling mini-books, Thirukkural, Bhagavad Gita, Yoga, or daily student habits.",
              "வணக்கம்! நான் <strong>gurukuladesam.org</strong> தளத்தின் உங்கள் வேத ஆசிரியர். இந்தப் பக்கம், 31 பாடநூல்கள், 40 ஆலோசனைச் சிறுநூல்கள், திருக்குறள், பகவத் கீதை அல்லது மாணவர் பழக்கங்கள் குறித்து <strong>தட்டச்சு செய்தோ மைக் வழியாகப் பேசியோ</strong> கேளுங்கள்."
            )}</p>
          </div>
        </div>
      </div>

      <div class="gkd-d-quick" id="gkdDrawerQuick">
        ${prompts.map((p) => `<button type="button" class="gkd-chip" data-q="${esc(p.q)}">${bi(esc(p.en), esc(p.ta))}</button>`).join("")}
      </div>

      <div class="gkd-voice-hint" id="gkdVoiceStatus">
        <span id="gkdVoiceStatusText">${bi("Listening… speak your question clearly.", "கேட்கிறேன்… உங்கள் கேள்வியைத் தெளிவாகக் கூறுங்கள்.")}</span>
      </div>

      <form class="gkd-d-foot" id="gkdDrawerForm">
        <button type="button" id="gkdDrawerMic" class="gkd-icon-btn" title="Speak your question" aria-label="Speak your question">${ICO_MIC}</button>
        <input id="gkdDrawerInput" type="text" placeholder="Ask your Vedic Teacher..." data-placeholder-en="Ask your Vedic Teacher..." data-placeholder-ta="உங்கள் வேத ஆசிரியரிடம் கேளுங்கள்..." autocomplete="off">
        <button type="submit" id="gkdDrawerSend" class="gkd-ask-submit">${ICO_SEND}<span>${bi("Ask", "கேள்")}</span></button>
      </form>
    `;

    const srcModal = document.createElement("div");
    srcModal.className = "gkd-src-modal no-print";
    srcModal.innerHTML = `
      <div class="gkd-src-sheet" role="dialog" aria-modal="true" aria-label="Grounded Skill Reference">
        <div class="gkd-src-sheet-head">
          <div>
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#9F1239;" id="gkdSrcModalSkill">Verified Skill Chapter</div>
            <div style="font-family:var(--font-display,sans-serif);font-weight:700;font-size:1rem;color:#0B0D12;" id="gkdSrcModalTitle">Reference</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" id="gkdSrcSpeakBtn" class="gkd-pill-toggle">${ICO_VOL}<span>${bi("Listen", "கேள்")}</span></button>
            <button type="button" id="gkdSrcCloseBtn" class="gkd-close-btn" aria-label="Close">×</button>
          </div>
        </div>
        <div class="gkd-src-sheet-body" id="gkdSrcModalBody">Loading reference…</div>
      </div>
    `;

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);
    document.body.appendChild(srcModal);

    const msgsEl = drawer.querySelector("#gkdMsgs");
    const inputEl = drawer.querySelector("#gkdDrawerInput");
    const sendBtn = drawer.querySelector("#gkdDrawerSend");
    const micBtn = drawer.querySelector("#gkdDrawerMic");
    const agentSel = drawer.querySelector("#gkdAgentSel");
    const engineSel = drawer.querySelector("#gkdEngineSel");
    const crisisBar = drawer.querySelector("#gkdCrisisBar");
    const voiceModeBtn = drawer.querySelector("#gkdVoiceModeBtn");
    const voiceStopBtn = drawer.querySelector("#gkdVoiceStopBtn");
    const voiceStatus = drawer.querySelector("#gkdVoiceStatus");
    const voiceStatusText = drawer.querySelector("#gkdVoiceStatusText");
    const settingsBtn = drawer.querySelector("#gkdSettingsBtn");
    const settingsPanel = drawer.querySelector("#gkdSettingsPanel");

    const openDrawer = () => {
      drawer.classList.add("open");
      backdrop.classList.add("open");
      ensureIndex();
      setTimeout(() => inputEl.focus(), 120);
    };
    const closeDrawer = () => {
      drawer.classList.remove("open");
      backdrop.classList.remove("open");
    };

    const openSourceModal = async (skillTitle, chTitle, relFile) => {
      srcModal.classList.add("open");
      document.getElementById("gkdSrcModalSkill").textContent = skillTitle;
      document.getElementById("gkdSrcModalTitle").textContent = chTitle;
      const body = document.getElementById("gkdSrcModalBody");
      body.innerHTML = `<p style="color:#6B7280;">Loading verified reference…</p>`;
      const md = await fetchSkillFile(relFile);
      body.innerHTML = md ? renderMarkdown(md) : `<p>Reference text is currently unavailable offline.</p>`;
      const speakBtn = document.getElementById("gkdSrcSpeakBtn");
      speakBtn.onclick = () => speakText(md || chTitle);
    };

    document.getElementById("gkdSrcCloseBtn").onclick = () => srcModal.classList.remove("open");
    srcModal.addEventListener("click", (e) => { if (e.target === srcModal) srcModal.classList.remove("open"); });

    /* 2. Inject Native "Ask Teacher" Button into Header Navbar (ALL 98 Pages) */
    const headerActions = document.querySelector(".vwa-header-actions");
    if (headerActions && !document.getElementById("gkdNavTeacherBtn")) {
      const navBtn = document.createElement("button");
      navBtn.type = "button";
      navBtn.id = "gkdNavTeacherBtn";
      navBtn.className = "gkd-nav-teacher-btn no-print";
      navBtn.innerHTML = `<span class="gkd-live-dot"></span><span>${bi("Ask Teacher", "ஆசிரியர்")}</span>`;
      navBtn.onclick = openDrawer;
      const langSwitch = headerActions.querySelector(".vwa-lang-drop, .vwa-lang-switch");
      if (langSwitch) headerActions.insertBefore(navBtn, langSwitch);
      else headerActions.prepend(navBtn);
    }

    const mobileDrawer = document.getElementById("vwaMobileDrawer");
    if (mobileDrawer && !document.getElementById("gkdMobileTeacherBtn")) {
      const mBtn = document.createElement("button");
      mBtn.type = "button";
      mBtn.id = "gkdMobileTeacherBtn";
      mBtn.className = "vwa-btn vwa-btn-crimson";
      mBtn.style.cssText = "width:100%;margin-top:6px;";
      mBtn.innerHTML = bi("Ask Vedic Teacher (Text & Voice)", "வேத ஆசிரியரிடம் கேளுங்கள் (உரை & குரல்)");
      mBtn.onclick = () => {
        mobileDrawer.classList.remove("open");
        openDrawer();
      };
      mobileDrawer.prepend(mBtn);
    }

    /* 3. Inject Contextual Inline "Ask Your Vedic Teacher" Section in Key Places */
    const shouldShowInline = !hasDockedPanel && !document.body.classList.contains("vwa-workspace");
    if (shouldShowInline && !document.getElementById("gkdInlineTeacherSec")) {
      const anchor = document.querySelector("main > .vwa-hero-split, main > section:first-of-type");
      if (anchor && anchor.parentNode) {
        const sec = document.createElement("section");
        sec.id = "gkdInlineTeacherSec";
        sec.className = "gkd-inline-teacher-sec no-print";
        sec.setAttribute("aria-label", "Ask Your Vedic Teacher");
        sec.innerHTML = `
          <div class="vwa-container">
            <div class="gkd-inline-teacher-card">
              <div class="gkd-it-brand">
                <div class="gkd-it-avatar gkd-speak-indicator"><img src="${esc(logoUrl)}" alt="Vedic Teacher"></div>
                <div>
                  <div class="gkd-it-kicker">${bi("Native AI Teacher · Text & Voice", "நேரடி வேத ஆசிரியர் · உரை & குரல்")}</div>
                  <h2 class="gkd-it-title">${bi("Ask your Vedic Teacher anything right here", "உங்கள் வேத ஆசிரியரிடம் இங்கேயே கேளுங்கள்")}</h2>
                  <p class="gkd-it-sub">${bi("Grounded in all 82 textbooks, 40 counseling mini-books & 14 classical scriptures. Speak or type in English or Tamil.", "82 பாடநூல்கள், 40 ஆலோசனைச் சிறுநூல்கள் & 14 வேத நூல்களின் அடிப்படையில் ஆங்கிலம் அல்லது தமிழில் பேசியோ தட்டச்சு செய்தோ கேட்கலாம்.")}</p>
                </div>
              </div>
              <div>
                <form class="gkd-it-form" id="gkdInlineForm">
                  <input id="gkdInlineInput" type="text" placeholder="Type a question or tap the mic to speak..." data-placeholder-en="Type a question or tap the mic to speak..." data-placeholder-ta="கேள்வியைத் தட்டச்சு செய்யவும் அல்லது மைக்கில் பேசவும்..." autocomplete="off">
                  <button type="button" id="gkdInlineMic" class="gkd-icon-btn" title="Speak your question">${ICO_MIC}<span>${bi("Speak", "பேசு")}</span></button>
                  <button type="submit" class="gkd-ask-submit">${ICO_SEND}<span>${bi("Ask", "கேள்")}</span></button>
                </form>
                <div class="gkd-it-chips">
                  ${prompts.map((p) => `<button type="button" class="gkd-chip" data-inline-q="${esc(p.q)}">${bi(esc(p.en), esc(p.ta))}</button>`).join("")}
                </div>
              </div>
            </div>
          </div>
        `;
        anchor.insertAdjacentElement("afterend", sec);

        const inlineForm = sec.querySelector("#gkdInlineForm");
        const inlineInput = sec.querySelector("#gkdInlineInput");
        const inlineMic = sec.querySelector("#gkdInlineMic");

        inlineForm.addEventListener("submit", (e) => {
          e.preventDefault();
          const q = inlineInput.value.trim();
          if (!q) { openDrawer(); return; }
          inlineInput.value = "";
          openDrawer();
          ask(q, { fromVoice: false });
        });
        sec.querySelectorAll("[data-inline-q]").forEach((btn) => {
          btn.addEventListener("click", () => {
            openDrawer();
            ask(btn.dataset.inlineQ, { fromVoice: false });
          });
        });
        inlineMic.addEventListener("click", () => {
          openDrawer();
          triggerDrawerMic();
        });
      }
    }

    /* 4. Mount Clean Bottom-Right Floating Teacher + Quick-Mic Bar (only when no docked panel exists) */
    if (!hasDockedPanel) {
      const fabDock = document.createElement("div");
      fabDock.className = "gkd-fab-dock no-print";
      fabDock.innerHTML = `
        <button type="button" id="gkdFabOpen" class="gkd-fab-main" aria-label="Ask Vedic Teacher">
          <span class="dot"></span>
          <span>${bi("Ask Teacher", "ஆசிரியரிடம் கேள்")}</span>
        </button>
        <button type="button" id="gkdFabMic" class="gkd-fab-mic" title="Speak to Vedic Teacher" aria-label="Speak to Vedic Teacher">${ICO_MIC}</button>
      `;
      document.body.appendChild(fabDock);
      fabDock.querySelector("#gkdFabOpen").onclick = openDrawer;
      fabDock.querySelector("#gkdFabMic").onclick = () => {
        openDrawer();
        triggerDrawerMic();
      };
    }

    /* 5. Message Rendering & Ask Flow */
    const addMsg = (cls, tagText, rawText, hits = []) => {
      const d = document.createElement("div");
      d.className = `gkd-msg ${cls}`;
      d.innerHTML = `
        <div class="gkd-msg-head">
          <span class="gkd-msg-tag">${esc(tagText)}</span>
          ${cls === "a" ? `<button type="button" class="gkd-msg-speak">${ICO_VOL}<span>${bi("Listen", "கேள்")}</span></button>` : ""}
        </div>
        <div class="gkd-msg-body"></div>
      `;
      const bodyEl = d.querySelector(".gkd-msg-body");
      bodyEl.innerHTML = cls === "u" ? `<p class="gkd-md-p">${esc(rawText)}</p>` : renderMarkdown(rawText);

      let latestRaw = rawText;
      const speakBtn = d.querySelector(".gkd-msg-speak");
      if (speakBtn) {
        speakBtn.onclick = () => {
          if (isSpeaking) stopSpeaking();
          else speakText(latestRaw);
        };
      }

      if (hits.length) {
        const s = document.createElement("div");
        s.className = "gkd-srcs";
        for (const h of hits.slice(0, 3)) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "gkd-src-btn";
          btn.innerHTML = `${ICO_BOOK}<span>${esc(h.chapter.title.slice(0, 36))}</span>`;
          btn.title = `${h.skill.title} — ${h.chapter.title}`;
          btn.onclick = () => openSourceModal(h.skill.title, h.chapter.title, h.chapter.file);
          s.appendChild(btn);
        }
        d.appendChild(s);
      }

      msgsEl.appendChild(d);
      msgsEl.scrollTop = msgsEl.scrollHeight;
      return {
        el: d,
        setText: (txt) => {
          latestRaw = txt;
          bodyEl.innerHTML = renderMarkdown(txt);
          msgsEl.scrollTop = msgsEl.scrollHeight;
        },
        setTag: (tg) => {
          const tEl = d.querySelector(".gkd-msg-tag");
          if (tEl) tEl.textContent = tg;
        }
      };
    };

    async function ask(text, opts = {}) {
      const q = String(text || inputEl.value || "").trim();
      if (!q) return;
      inputEl.value = "";
      stopSpeaking();
      crisisBar.style.display = CRISIS_RE.test(q) ? "block" : "none";

      if (opts.fromVoice) {
        voiceMode = true;
        voiceModeBtn.classList.add("on");
      }

      addMsg("u", t("You", "நீங்கள்"), q);
      sendBtn.disabled = true;

      await ensureIndex();
      const ctx = getPageContext();
      const hits = retrieveTopChapters(q, agentSel.value, ctx);
      const placeholder = addMsg("a", t("Vedic Teacher · Thinking…", "வேத ஆசிரியர் · சிந்திக்கிறேன்…"), t("Consulting verified texts and curriculum…", "வேத நூல்களையும் பாடத்திட்டத்தையும் பார்க்கிறேன்…"), hits);

      let finalAnswer = "";
      try {
        const res = await queryOpenWeight(q, {
          agentId: agentSel.value,
          engine: engineSel.value,
          history: chatHistory,
          onStatus: (s) => placeholder.setText(`*${s}*`),
          onDelta: (partial) => placeholder.setText(partial),
        });
        finalAnswer = res.text;
        placeholder.setTag(`${t("Vedic Teacher", "வேத ஆசிரியர்")} · ${res.engineLabel}`);
        placeholder.setText(finalAnswer);
        chatHistory.push({ role: "user", content: q }, { role: "assistant", content: finalAnswer });
      } catch (err) {
        const errMsg = String((err && err.message) || err || "");
        const grounded = await runZeroModelAnswer(q, hits, ctx);
        const note = isTa()
          ? `> **குறிப்பு:** தேர்ந்தெடுத்த AI இயந்திரம் இப்போது பதிலளிக்கவில்லை (${errMsg.slice(0, 120)}). **Teacher & Model** மெனுவில் **Local Ollama** அல்லது **WebGPU Qwen3 SLM** தேர்ந்தெடுக்கவும்.\n\n`
          : `> **Engine Notice:** Selected LLM was unavailable (${errMsg.slice(0, 120)}). Open **Teacher & Model** above to pick **Local Ollama** or **In-Browser WebGPU Thinking SLM (Qwen3)** for full reasoning.\n\n`;
        finalAnswer = note + grounded;
        placeholder.setTag(t("Vedic Teacher · Fallback Skills", "வேத ஆசிரியர் · மாற்றுத் திறன்கள்"));
        placeholder.setText(finalAnswer);
      } finally {
        sendBtn.disabled = false;
        logTeacherQA(q, finalAnswer, (voiceMode || opts.fromVoice) ? "voice" : "text");
        if (voiceMode || opts.fromVoice) {
          speakText(finalAnswer);
        }
      }
    }

    function triggerDrawerMic() {
      const fabMic = document.getElementById("gkdFabMic");
      const ok = startVoiceCapture({
        onInterim: (txt) => {
          inputEl.value = txt;
          voiceStatusText.textContent = txt || t("Listening… speak your question clearly.", "கேட்கிறேன்… தெளிவாகப் பேசுங்கள்.");
        },
        onFinal: (txt) => {
          inputEl.value = "";
          ask(txt, { fromVoice: true });
        },
        onState: (state, detail) => {
          const active = state === "listening" || state === "transcribing";
          micBtn.classList.toggle("listening", state === "listening");
          if (fabMic) fabMic.classList.toggle("listening", state === "listening");
          voiceStatus.classList.toggle("show", active);
          if (state === "listening") {
            voiceStatusText.textContent = t("Listening… speak your question, then tap the Mic again to send.", "கேட்கிறேன்… பேசி முடித்ததும் மைக்கை மீண்டும் அழுத்தவும்.");
          } else if (state === "transcribing") {
            voiceStatusText.textContent = t("Transcribing your voice via Whisper…", "உங்கள் குரலைப் புரிந்துகொள்கிறேன்…");
          } else if (state === "unsupported") {
            addMsg("a", t("Voice Info", "குரல் தகவல்"), t(
              "Your browser did not expose a microphone. You can type below and click **Listen** on any answer to hear studio neural voice playback.",
              "மைக் வசதி கிடைக்கவில்லை. கீழே தட்டச்சு செய்து எந்தப் பதிலையும் **கேள்** பொத்தான் மூலம் ஒலியாகக் கேட்கலாம்."
            ));
          } else if (state === "error" && detail === "not-allowed") {
            addMsg("a", t("Microphone Permission", "மைக் அனுமதி"), t(
              "Please allow microphone access in your browser address bar to speak with your Vedic Teacher.",
              "வேத ஆசிரியருடன் பேச உங்கள் உலாவியில் மைக் அனுமதியை வழங்கவும்."
            ));
          } else if (state === "error" && detail === "no_speech") {
            voiceStatus.classList.remove("show");
          }
        }
      });
      if (!ok) inputEl.focus();
    }

    /* Wire Drawer Events — INCLUDING Immediate Agent & Engine Selection Responsiveness! */
    const roleSummaryEl = drawer.querySelector("#gkdActiveRoleSummary");
    const syncSummaryBar = () => {
      const ag = AGENTS.find((a) => a.id === agentSel.value) || AGENTS[0];
      const engOpt = engineSel.options[engineSel.selectedIndex];
      const engName = (engOpt ? engOpt.textContent : engineSel.value).split("(")[0].trim();
      if (roleSummaryEl) {
        roleSummaryEl.textContent = `${isTa() ? ag.ta.split("(")[0].trim() : ag.en.split("(")[0].trim()} · ${engName}`;
      }
    };
    syncSummaryBar();

    agentSel.addEventListener("change", () => {
      const ag = AGENTS.find((a) => a.id === agentSel.value) || AGENTS[0];
      saveCfg({ agentId: ag.id });
      chatHistory = [];
      syncSummaryBar();
      addMsg(
        "a",
        t("Acharya Switched", "ஆசிரியர் மாற்றப்பட்டார்"),
        t(
          `Now guiding you as **${ag.en}**. Ask your question below and I will reason deeply from this perspective.`,
          `இப்போது **${ag.ta}** ஆக உங்களுக்கு வழிகாட்டுகிறேன். உங்கள் கேள்வியைக் கேளுங்கள்.`
        )
      );
    });

    engineSel.addEventListener("change", () => {
      const val = engineSel.value;
      saveCfg({ engineSpec: val, model: val.startsWith("cloud:") ? val.slice(6) : val });
      syncSummaryBar();
      const engLabel = engineSel.options[engineSel.selectedIndex]?.textContent || val;
      addMsg(
        "a",
        t("AI Engine Updated", "AI இயந்திரம் மாற்றப்பட்டது"),
        t(
          `Active reasoning engine set to **${engLabel}**. Your next question will run directly on this engine.`,
          `செயலில் உள்ள AI இயந்திரம்: **${engLabel}**. உங்கள் அடுத்த கேள்வி இதில் நேரடியாக இயங்கும்.`
        )
      );
    });

    backdrop.onclick = closeDrawer;
    drawer.querySelector("#gkdDrawerClose").onclick = closeDrawer;
    settingsBtn.onclick = () => settingsPanel.classList.toggle("open");
    voiceModeBtn.onclick = () => {
      voiceMode = !voiceMode;
      voiceModeBtn.classList.toggle("on", voiceMode);
      if (!voiceMode) stopSpeaking();
    };
    voiceStopBtn.onclick = stopSpeaking;
    micBtn.onclick = triggerDrawerMic;

    drawer.querySelector("#gkdDrawerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      ask();
    });
    drawer.querySelectorAll("#gkdDrawerQuick [data-q]").forEach((btn) => {
      btn.addEventListener("click", () => ask(btn.dataset.q, { fromVoice: false }));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        srcModal.classList.remove("open");
        closeDrawer();
      }
    });

    // Keep placeholders synced with instant EN | தமிழ் language switcher
    const syncPlaceholders = () => {
      const ta = isTa();
      document.querySelectorAll("#gkdInlineInput, #gkdDrawerInput").forEach((el) => {
        if (el.dataset.placeholderEn) {
          el.placeholder = ta ? (el.dataset.placeholderTa || el.dataset.placeholderEn) : el.dataset.placeholderEn;
        }
      });
    };
    syncPlaceholders();
    window.addEventListener("vwa:lang-changed", syncPlaceholders);

    // Expose public native Teacher API for all pages & docked classroom panels
    window.GKD_TEACHER = {
      open: openDrawer,
      close: closeDrawer,
      ask: (q, opts) => { openDrawer(); return ask(q, opts); },
      speak: speakText,
      stopSpeaking,
      startVoiceCapture,
      queryOpenWeight,
      renderMarkdown,
      ensureIndex,
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountNativeTeacher);
  } else {
    mountNativeTeacher();
  }
})();
