/* ==========================================================================
   Vedic Wisdom Institute — Interactive AI Teacher ("AI Acharya / Teacher Lotus")
   3 Seamless Modes: TEXT · VOICE (Mic + Speech Synthesis) · VISUAL (SVG Diagrams)
   100% Open-Weight & Local Grounded Skills (Qwen 3.8 27B / Gemma SEA-LION 27B /
   15 Verified Book Skills) — ZERO frontier models, ZERO API key required.
   ========================================================================== */
(function () {
  "use strict";

  const AI_CFG_KEY = "vwa_ai_config_v1";
  const AI_LOG_KEY = "vwa_ai_history_v1";
  const LMS_KEY = "gkd_univ_lms_v2";

  let activeMode = "text"; // "text" | "voice" | "visual"
  let recognition = null;
  let isListening = false;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getLang() {
    return document.documentElement.dataset.lang === "ta" ? "ta" : "en";
  }

  function getConfig() {
    try {
      return Object.assign(
        { endpoint: "", model: "gemma-sea-lion", voiceRate: 0.94, autoSpeak: false },
        JSON.parse(localStorage.getItem(AI_CFG_KEY) || "{}")
      );
    } catch {
      return { endpoint: "", model: "gemma-sea-lion", voiceRate: 0.94, autoSpeak: false };
    }
  }

  function getActiveStudentName() {
    try {
      const lms = JSON.parse(localStorage.getItem(LMS_KEY) || "{}");
      const stu = (lms.students || []).find((s) => s.id === lms.activeStudentId) || (lms.students || [])[0];
      return (stu && stu.name) || "Learner";
    } catch { return "Learner"; }
  }

  function logParentQA(question, answerSummary, bookTitle, lessonTitle) {
    try {
      const logs = JSON.parse(localStorage.getItem(AI_LOG_KEY) || "[]");
      logs.unshift({
        student: getActiveStudentName(),
        book: bookTitle || "Academy",
        lesson: lessonTitle || "",
        question: question.slice(0, 220),
        answer: answerSummary.slice(0, 320),
        mode: activeMode,
        at: new Date().toISOString(),
      });
      localStorage.setItem(AI_LOG_KEY, JSON.stringify(logs.slice(0, 60)));
    } catch {}
  }

  /* Extract live context from active Web Reader lesson */
  function getLessonContext() {
    const api = window.GKD_PORTAL_API;
    if (api && api.getCurrentContext) {
      return api.getCurrentContext();
    }
    return {
      bookTitleTa: document.title,
      bookTitleEn: document.title,
      chapterTitleTa: "",
      chapterTitleEn: "",
      heroImage: "",
      lesson: null,
    };
  }

  /* =====================================================================
     VISUAL MODE ENGINE — Dynamic SVG Diagrams & Storyboards
     ===================================================================== */
  function buildVisualDiagram(ctx, intent) {
    const les = ctx.lesson || {};
    const d3 = les.duty_3ds || {};
    const title = (getLang() === "ta" ? (les.title_ta || ctx.chapterTitleTa) : (les.title_en || les.title_ta || ctx.chapterTitleEn)) || "Vedic Wisdom Map";
    const kTake = (les.key_takeaway || les.story_moral || les.meaning || "Practice truth, calm focus, and respect daily.").slice(0, 96);
    const duty = (d3.kadamai || "Fulfill today's responsibility sincerely").slice(0, 48);
    const disc = (d3.kattuppadu || "Pause before reacting; guard your focus").slice(0, 48);
    const dign = (d3.kanniyam || "Never lie, mock, or harm others").slice(0, 48);

    if (intent === "3d" || (d3.kadamai && intent !== "flow")) {
      return `
        <div class="vwa-ai-visual-card">
          <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#4F46E5;margin-bottom:8px;">Visual 3D Dharma Blueprint</div>
          <svg viewBox="0 0 420 210" style="width:100%;height:auto;border-radius:10px;background:#F8FAFC;border:1px solid #E2E8F0;">
            <defs>
              <linearGradient id="gTri" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#EEF2FF"/><stop offset="100%" stop-color="#FFF1F2"/>
              </linearGradient>
            </defs>
            <polygon points="210,22 52,184 368,184" fill="url(#gTri)" stroke="#6366F1" stroke-width="2"/>
            <rect x="122" y="12" width="176" height="44" rx="8" fill="#FFFFFF" stroke="#0F766E" stroke-width="1.5"/>
            <text x="210" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#0F766E">01 · DUTY (கடமை)</text>
            <text x="210" y="46" text-anchor="middle" font-size="9.5" fill="#334155">${esc(duty.slice(0, 30))}</text>

            <rect x="12" y="150" width="176" height="46" rx="8" fill="#FFFFFF" stroke="#4338CA" stroke-width="1.5"/>
            <text x="100" y="169" text-anchor="middle" font-size="11" font-weight="700" fill="#4338CA">02 · DISCIPLINE (கட்டுப்பாடு)</text>
            <text x="100" y="185" text-anchor="middle" font-size="9.5" fill="#334155">${esc(disc.slice(0, 30))}</text>

            <rect x="232" y="150" width="176" height="46" rx="8" fill="#FFFFFF" stroke="#B45309" stroke-width="1.5"/>
            <text x="320" y="169" text-anchor="middle" font-size="11" font-weight="700" fill="#B45309">03 · DIGNITY (கண்ணியம்)</text>
            <text x="320" y="185" text-anchor="middle" font-size="9.5" fill="#334155">${esc(dign.slice(0, 30))}</text>

            <circle cx="210" cy="118" r="30" fill="#9F1239"/>
            <text x="210" y="115" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">LIVED</text>
            <text x="210" y="128" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FDE68A">DHARMA</text>
          </svg>
        </div>`;
    }

    // Default 4-Step Visual Learning Flowcard (Sravana -> Story -> Insight -> Action)
    const heroImgHtml = ctx.heroImage
      ? `<img src="${esc((window.VWA_ROOT || "..") + "/assets/chapters/" + ctx.heroImage.replace(/\.[^.]+$/, ".jpg"))}" alt="" style="width:100%;height:110px;object-fit:cover;border-radius:8px;margin-bottom:10px;">`
      : "";
    return `
      <div class="vwa-ai-visual-card">
        ${heroImgHtml}
        <div style="font-size:0.72rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#9F1239;margin-bottom:6px;">Visual Lesson Map · ${esc(title.slice(0, 42))}</div>
        <svg viewBox="0 0 420 135" style="width:100%;height:auto;border-radius:10px;background:#FFFFFF;border:1px solid #E2E8F0;">
          <rect x="10" y="18" width="88" height="96" rx="10" fill="#EEF2FF" stroke="#818CF8"/>
          <text x="54" y="42" text-anchor="middle" font-size="10" font-weight="700" fill="#3730A3">1. LISTEN</text>
          <text x="54" y="58" text-anchor="middle" font-size="9" fill="#475569">Sacred Verse</text>
          <text x="54" y="74" text-anchor="middle" font-size="9" fill="#475569">&amp; Sound</text>

          <path d="M100 66 L114 66" stroke="#94A3B8" stroke-width="2" marker-end="url(#arr)"/>
          <rect x="114" y="18" width="88" height="96" rx="10" fill="#FFFBEB" stroke="#F59E0B"/>
          <text x="158" y="42" text-anchor="middle" font-size="10" font-weight="700" fill="#92400E">2. STORY</text>
          <text x="158" y="58" text-anchor="middle" font-size="9" fill="#475569">Real-Life</text>
          <text x="158" y="74" text-anchor="middle" font-size="9" fill="#475569">Example</text>

          <path d="M204 66 L218 66" stroke="#94A3B8" stroke-width="2"/>
          <rect x="218" y="18" width="88" height="96" rx="10" fill="#ECFDF5" stroke="#10B981"/>
          <text x="262" y="42" text-anchor="middle" font-size="10" font-weight="700" fill="#065F46">3. INQUIRE</text>
          <text x="262" y="58" text-anchor="middle" font-size="9" fill="#475569">7-Question</text>
          <text x="262" y="74" text-anchor="middle" font-size="9" fill="#475569">Reflection</text>

          <path d="M308 66 L322 66" stroke="#94A3B8" stroke-width="2"/>
          <rect x="322" y="18" width="88" height="96" rx="10" fill="#FFF1F2" stroke="#E11D48"/>
          <text x="366" y="42" text-anchor="middle" font-size="10" font-weight="700" fill="#9F1239">4. LIVE IT</text>
          <text x="366" y="58" text-anchor="middle" font-size="9" fill="#475569">Daily Habit</text>
          <text x="366" y="74" text-anchor="middle" font-size="9" fill="#475569">&amp; Badge</text>
        </svg>
        <div style="margin-top:8px;font-size:0.8rem;color:#334155;background:#F8FAFC;padding:8px 10px;border-radius:8px;border-left:3px solid #9F1239;">
          <strong>Core Essence:</strong> ${esc(kTake)}
        </div>
      </div>`;
  }

  /* =====================================================================
     VOICE MODE ENGINE — SpeechSynthesis Read-Aloud & SpeechRecognition Mic
     ===================================================================== */
  function speakText(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const clean = String(text || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    if (!clean) return;
    const cfg = getConfig();
    const utter = new SpeechSynthesisUtterance(clean);
    const hasTamil = /[\u0B80-\u0BFF]/.test(clean);
    utter.lang = hasTamil ? "ta-IN" : "en-US";
    utter.rate = Number(cfg.voiceRate || 0.94);
    const voices = window.speechSynthesis.getVoices() || [];
    const match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(hasTamil ? "ta" : "en"));
    if (match) utter.voice = match;
    const wave = document.getElementById("vwaAiVoiceWave");
    if (wave) wave.classList.add("speaking");
    utter.onend = () => { if (wave) wave.classList.remove("speaking"); };
    utter.onerror = () => { if (wave) wave.classList.remove("speaking"); };
    window.speechSynthesis.speak(utter);
  }

  function stopSpeaking() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    const wave = document.getElementById("vwaAiVoiceWave");
    if (wave) wave.classList.remove("speaking");
  }

  /* =====================================================================
     OPEN-WEIGHT 15-SKILL TEACHER ENGINE + CONTEXTUAL LESSON FALLBACK
     ===================================================================== */
  async function generateAiReply(question, ctx) {
    const cfg = getConfig();
    const lang = getLang();
    const les = ctx.lesson || {};
    const qLower = question.toLowerCase();
    const wantsVisual = activeMode === "visual" || qLower.includes("visual") || qLower.includes("diagram") || qLower.includes("picture") || qLower.includes("draw");
    const visualHtml = wantsVisual ? buildVisualDiagram(ctx, (qLower.includes("duty") || qLower.includes("3d") || qLower.includes("கடமை")) ? "3d" : "flow") : "";

    // 1. Live Open-Weight 15-Skill Engine (Qwen 3.8 27B / Gemma SEA-LION 27B — zero frontier models, zero API key!)
    const lessonContext = [
      `Active Book: ${ctx.bookTitleEn || ""} (${ctx.bookTitleTa || ""})`,
      `Active Chapter: ${ctx.chapterTitleEn || ""} (${ctx.chapterTitleTa || ""})`,
      `Active Lesson: ${les.title_en || ""} (${les.title_ta || ""})`,
      les.verse_ta ? `Sacred Verse: ${les.verse_ta} | ${les.translit || ""}` : "",
      les.meaning ? `Meaning: ${les.meaning}` : "",
      les.story_moral ? `Story Moral: ${les.story_moral}` : "",
      les.key_takeaway ? `Key Takeaway: ${les.key_takeaway}` : "",
      les.duty_3ds ? `3D Dharma: ${JSON.stringify(les.duty_3ds)}` : "",
    ].filter(Boolean).join("\n");

    try {
      const openModel = (!cfg.model || cfg.model.startsWith("gemini")) ? "gemma-sea-lion" : cfg.model;
      if (window.GKD_TEACHER && window.GKD_TEACHER.queryOpenWeight) {
        const res = await window.GKD_TEACHER.queryOpenWeight(question, {
          agentId: "v1",
          engine: openModel === "zero" ? "zero" : `cloud:${openModel}`,
          extraContext: lessonContext,
          maxTokens: 520,
        });
        if (res && res.text) {
          return { text: res.text, visual: visualHtml };
        }
      } else {
        const apiUrl = (cfg.endpoint && /^https?:\/\//i.test(cfg.endpoint) && !cfg.endpoint.includes("googleapis.com"))
          ? cfg.endpoint
          : "https://ai.gurukuladesam.org/api/chat";
        const sys = `You are Teacher Lotus / AI Acharya at Vedic Wisdom Institute by Guru Kula Desam. Answer clearly, warmly, and concisely (max 150 words) in ${lang === "ta" ? "pure natural Tamil" : "clear, child-friendly English"}. Ground your answer strictly in Vedic/Tamil Dharmic wisdom and the active lesson context below.\n${lessonContext}`;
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
            return { text: data.content, visual: visualHtml };
          }
        }
      }
    } catch {}

    // 2. Built-in Zero-Config Contextual Curriculum Tutor (Works immediately with zero API key!)
    const lTitleEn = les.title_en || ctx.chapterTitleEn || "this lesson";
    const lTitleTa = les.title_ta || ctx.chapterTitleTa || "இந்தப் பாடம்";
    const d3 = les.duty_3ds || {};
    const qs = les.questions || {};
    const ans = les.question_answers || {};

    let text = "";
    let visual = "";

    if (qLower.includes("visual") || qLower.includes("diagram") || qLower.includes("picture") || qLower.includes("draw")) {
      visual = buildVisualDiagram(ctx, qLower.includes("3d") || qLower.includes("duty") ? "3d" : "flow");
      text = lang === "ta"
        ? `இதோ "${lTitleTa}" பாடத்தின் காட்சி வரைபடம்! முதலில் திருவாக்கைக் கேட்டு, கதையின் நீதியை உணர்ந்து, இன்று ஒரு சிறிய நல்லொழுக்கப் பழக்கமாகச் செயல்படுத்துங்கள்.`
        : `Here is your visual blueprint for "${lTitleEn}" (${lTitleTa}). Notice how Vedic study moves step by step: Listen to the sacred verse → Reflect on the story → Ask the 7 questions → Practice 1 small daily habit today.`;
    } else if (qLower.includes("3d") || qLower.includes("duty") || qLower.includes("discipline") || qLower.includes("dignity") || qLower.includes("கடமை")) {
      visual = buildVisualDiagram(ctx, "3d");
      text = lang === "ta"
        ? `இப்பாடத்தின் 3D அறப் பயிற்சி:\n• கடமை: ${d3.kadamai || "இன்றைய பொறுப்பை நேர்மையுடன் செய்தல்."}\n• கட்டுப்பாடு: ${d3.kattuppadu || "அவசரப்படாமல் மனதை அமைதியாக வைத்தல்."}\n• கண்ணியம்: ${d3.kanniyam || "பிறரைப் புண்படுத்தாமல் உண்மையுடன் நடத்தல்."}`
        : `Here is your 3D Dharma action guide for "${lTitleEn}":\n• Duty (Kadamai): ${d3.kadamai || "Complete your daily responsibility cheerfully without being reminded."}\n• Discipline (Kattuppadu): ${d3.kattuppadu || "Pause for 3 seconds before reacting or opening distractions."}\n• Dignity (Kanniyam): ${d3.kanniyam || "Speak truthfully and protect others' respect."}`;
    } else if (qLower.includes("quiz") || qLower.includes("test") || qLower.includes("question") || qLower.includes("வினா")) {
      const sampleQ = qs.why || qs.what || qs.how || "How can you practice the core virtue of this lesson before sunset today?";
      const sampleA = ans.why || ans.what || ans.how || les.key_takeaway || les.meaning || "";
      text = lang === "ta"
        ? `சிறிய சிந்தனை வினா (${lTitleTa}):\n"${sampleQ}"\n\nகுறிப்பு: ${sampleA || "பாடத்தின் நீதியை நினைத்துப் பாருங்கள்!"} — முழு 20 மதிப்பெண் இயல் தேர்வை எழுத மேலே உள்ள 'Quiz' பொத்தானை அழுத்துங்கள்.`
        : `Quick Self-Inquiry check on "${lTitleEn}":\nQuestion: ${sampleQ}\n\nHint to guide your thinking: ${sampleA || "Think about how this lesson's virtue helps both you and your family today."}\nReady for the full graded chapter test? Click 'Quiz' in the top bar!`;
    } else if (qLower.includes("english") || qLower.includes("translate") || qLower.includes("explain") || qLower.includes("simple") || qLower.includes("meaning")) {
      const translit = les.translit ? `\nSacred Verse Pronunciation: "${les.translit}"` : "";
      const moral = les.story_moral ? `\nCore Story Moral (Tamil): ${les.story_moral}` : "";
      const takeaway = les.key_takeaway ? `\nKey Takeaway: ${les.key_takeaway}` : "";
      text = lang === "ta"
        ? `"${lTitleTa}" எளிய விளக்கம்:\n${les.meaning || "இப்பாடம் அன்றாட வாழ்வில் அமைதி, நேர்மை மற்றும் மரியாதையை வளர்க்கக் கற்றுத் தருகிறது."}${moral}\n\nஇன்று நீங்கள் செய்ய வேண்டியது: ${les.activity || "இக்கதையின் நீதியைக் குடும்பத்தினருடன் பகிருங்கள்."}`
        : `Simple English Guide to "${lTitleEn}" (${lTitleTa}):\nThis lesson belongs to ${ctx.bookTitleEn || "Vedic Wisdom Institute"} — ${ctx.chapterTitleEn || ""}.${translit}\n\nWhat this teaches you in daily life: Focus on practicing the lesson's core virtue calmly at home—especially when facing distractions or impatience.${moral}${takeaway}\n\nTip: Switch to Visual Mode to see the 3D Duty-Discipline-Dignity diagram, or tap Voice Mode to listen aloud!`;
      if (activeMode === "visual") visual = buildVisualDiagram(ctx, "flow");
    } else if (qLower.includes("gaming") || qLower.includes("screen") || qLower.includes("distract") || qLower.includes("focus")) {
      visual = buildVisualDiagram(ctx, "3d");
      text = lang === "ta"
        ? `திரை மற்றும் விளையாட்டுக் கவனச் சிதறலை வெல்ல எளிய வேத வழி: 1) படிப்பதற்கு முன் 3 ஆழமான மூச்சு எடுத்துக் கைபேசியை வேறு அறையில் வையுங்கள். 2) 20 நிமிட ஒருமுக வாசிப்புக்குப் பின் 5 நிமிடம் ஓய்வு எடுங்கள். 3) 'விளையாட்டு & திரை அடிமைத்தனத்தை வெல்லுதல்' 21-நாள் பதக்கப் பாடத்தில் இணையுங்கள்!`
        : `To overcome gaming or screen distraction calmly: 1) Put devices in another room for one 20-minute focus sprint. 2) Notice the urge (Rajas/Tamas) for 10 seconds without obeying it immediately. 3) Reward yourself with outdoor play or a family game. You can also earn the 'Screen-Free Focus Crest' in our 20 Character Courses!`;
    } else {
      text = lang === "ta"
        ? `நல்ல கேள்வி! "${lTitleTa}" பாடத்தைப் பொறுத்தவரை: ${les.key_takeaway || les.meaning || "ஒவ்வொரு செயலையும் விழிப்புணர்வுடனும் அன்புடனும் செய்வதே உயர்ந்த அறம்."}\n\nஇதைக் காட்சி வரைபடமாகப் பார்க்க 'Visual' அல்லது குரலாகக் கேட்க 'Voice' முறையைத் தேர்ந்தெடுக்கவும்.`
        : `Great question about "${lTitleEn}"! Core guidance: ${les.key_takeaway || les.story_moral || les.meaning || "True Vedic wisdom is measured by how calmly, truthfully, and respectfully you act today."}\n\nTry clicking 'Explain in English', 'Visual 3D Map', or 'Quiz Me' below—or speak directly using Voice Mode!`;
      if (activeMode === "visual") visual = buildVisualDiagram(ctx, "flow");
    }

    return { text, visual };
  }

  /* =====================================================================
     RENDER & WIRE THE DOCKED AI TEACHER PANEL
     ===================================================================== */
  function mountAiTeacher() {
    const host = document.getElementById("vwaAiTeacherPanel");
    if (!host) return;

    const base = window.VWA_ROOT || "..";
    const lang = getLang();

    host.innerHTML = `
      <div class="vwa-ai-head">
        <div style="display:flex;align-items:center;gap:10px;">
          <div class="vwa-ai-avatar" id="vwaAiVoiceWave">
            <img src="${base}/assets/logo.png" alt="AI Acharya">
          </div>
          <div>
            <div style="font-family:var(--font-display);font-weight:700;font-size:0.94rem;color:var(--ink);">
              <span class="t-en">AI Teacher · Acharya Guide</span><span class="t-ta">AI ஆசிரியர் · வழிகாட்டி</span>
            </div>
            <div style="font-size:0.74rem;color:var(--emerald);font-weight:600;">
              <span class="t-en">Online · Text · Voice · Visual</span><span class="t-ta">இணைப்பில் · உரை · குரல் · காட்சி</span>
            </div>
          </div>
        </div>
        <button type="button" id="vwaAiStopVoice" class="vwa-slim-btn" style="font-size:0.72rem;padding:4px 8px;" title="Stop voice">Mute</button>
      </div>

      <div class="vwa-ai-modes" role="tablist" aria-label="AI Teacher Answer Mode">
        <button type="button" class="vwa-ai-mode-btn active" data-ai-mode="text"><span class="t-en">Text</span><span class="t-ta">உரை</span></button>
        <button type="button" class="vwa-ai-mode-btn" data-ai-mode="voice"><span class="t-en">Voice</span><span class="t-ta">குரல்</span></button>
        <button type="button" class="vwa-ai-mode-btn" data-ai-mode="visual"><span class="t-en">Visual</span><span class="t-ta">காட்சி</span></button>
      </div>

      <div class="vwa-ai-chips">
        <button type="button" class="vwa-ai-chip" data-ai-prompt="Explain this lesson simply in English"><span class="t-en">Explain in English</span><span class="t-ta">எளிய விளக்கம்</span></button>
        <button type="button" class="vwa-ai-chip" data-ai-prompt="Show a visual diagram of this lesson"><span class="t-en">Visual Diagram</span><span class="t-ta">காட்சி வரைபடம்</span></button>
        <button type="button" class="vwa-ai-chip" data-ai-prompt="Explain my 3D Duty Discipline Dignity"><span class="t-en">3D Dharma Map</span><span class="t-ta">3D அற வழிகாட்டி</span></button>
        <button type="button" class="vwa-ai-chip" data-ai-prompt="Quiz me on this lesson"><span class="t-en">Quiz Me</span><span class="t-ta">வினா கேள்</span></button>
      </div>

      <div class="vwa-ai-messages" id="vwaAiMessages" aria-live="polite">
        <div class="vwa-ai-msg bot">
          <div class="t-en">Namaskaram! I am your AI Teacher. While you read this chapter, ask me anything—I can explain in simple English or Tamil, draw a visual diagram, or speak aloud in Voice Mode.</div>
          <div class="t-ta">வணக்கம்! நான் உங்கள் AI ஆசிரியர். இந்த இயலைப் படிக்கும்போது எதை வேண்டுமானாலும் கேளுங்கள்—எளிய விளக்கம், காட்சி வரைபடம் அல்லது குரல் முறையில் உதவுவேன்.</div>
        </div>
      </div>

      <form class="vwa-ai-form" id="vwaAiForm">
        <button type="button" id="vwaAiMicBtn" class="vwa-slim-btn" title="Speak your question">Mic</button>
        <input id="vwaAiInput" type="text" placeholder="Ask AI Teacher anything..." data-placeholder-en="Ask AI Teacher anything..." data-placeholder-ta="AI ஆசிரியரிடம் கேளுங்கள்...">
        <button type="submit" class="vwa-btn vwa-btn-crimson vwa-btn-sm"><span class="t-en">Ask</span><span class="t-ta">கேள்</span></button>
      </form>
    `;

    const msgs = document.getElementById("vwaAiMessages");
    const input = document.getElementById("vwaAiInput");

    const appendMsg = (role, text, visualHtml) => {
      const div = document.createElement("div");
      div.className = `vwa-ai-msg ${role}`;
      const bodyHtml = (role === "bot" && window.GKD_TEACHER && window.GKD_TEACHER.renderMarkdown)
        ? window.GKD_TEACHER.renderMarkdown(text)
        : `<div style="white-space:pre-line;">${esc(text)}</div>`;
      div.innerHTML = `${bodyHtml}${visualHtml || ""}`;
      if (role === "bot") {
        const readBtn = document.createElement("button");
        readBtn.type = "button";
        readBtn.className = "vwa-ai-speak-mini";
        readBtn.textContent = getLang() === "ta" ? "ஒலி வடிவில் கேள்" : "Listen Aloud";
        readBtn.onclick = () => speakText(text);
        div.appendChild(readBtn);
      }
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
    };

    const handleAsk = async (q) => {
      const cleanQ = String(q || "").trim();
      if (!cleanQ) return;
      appendMsg("user", cleanQ, "");
      const ctx = getLessonContext();
      const res = await generateAiReply(cleanQ, ctx);
      appendMsg("bot", res.text, res.visual);
      logParentQA(cleanQ, res.text, ctx.bookTitleEn || ctx.bookTitleTa, (ctx.lesson && (ctx.lesson.title_en || ctx.lesson.title_ta)) || "");
      if (activeMode === "voice" || getConfig().autoSpeak) {
        speakText(res.text);
      }
    };

    host.querySelectorAll("[data-ai-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMode = btn.dataset.aiMode || "text";
        host.querySelectorAll("[data-ai-mode]").forEach((x) => x.classList.toggle("active", x === btn));
        if (activeMode === "visual") {
          handleAsk("Show a visual diagram of this lesson");
        } else if (activeMode === "voice") {
          const ctx = getLessonContext();
          const l = ctx.lesson || {};
          speakText(getLang() === "ta" ? `வணக்கம். இப்போது நாம் ${l.title_ta || "இப்பாடத்தைப்"} படிக்கிறோம். உங்கள் கேள்வியை மைக் பொத்தானை அழுத்திக் கேளுங்கள்.` : `Namaskaram! Voice mode is active for ${l.title_en || "this lesson"}. Tap the Mic button to ask your question aloud.`);
        }
      });
    });

    host.querySelectorAll("[data-ai-prompt]").forEach((btn) => {
      btn.addEventListener("click", () => handleAsk(btn.dataset.aiPrompt));
    });

    document.getElementById("vwaAiForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value;
      input.value = "";
      handleAsk(q);
    });

    document.getElementById("vwaAiStopVoice").addEventListener("click", stopSpeaking);

    // Web Speech API Microphone Input
    const micBtn = document.getElementById("vwaAiMicBtn");
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (micBtn) {
      if (!SR) {
        micBtn.title = "Voice input supported in Chrome/Edge/Safari";
        micBtn.addEventListener("click", () => appendMsg("bot", "Voice microphone works in Chrome, Edge, and Safari. You can type your question or click Listen Aloud on any answer.", ""));
      } else {
        micBtn.addEventListener("click", () => {
          if (isListening && recognition) { recognition.stop(); return; }
          recognition = new SR();
          recognition.lang = getLang() === "ta" ? "ta-IN" : "en-US";
          recognition.interimResults = false;
          recognition.onstart = () => { isListening = true; micBtn.classList.add("active"); micBtn.textContent = "Listening…"; };
          recognition.onend = () => { isListening = false; micBtn.classList.remove("active"); micBtn.textContent = "Mic"; };
          recognition.onresult = (ev) => {
            const transcript = ev.results && ev.results[0] && ev.results[0][0] ? ev.results[0][0].transcript : "";
            if (transcript) {
              activeMode = "voice";
              handleAsk(transcript);
            }
          };
          recognition.start();
        });
      }
    }

    // Expose global trigger so any "Explain in English (AI Teacher)" button inside a lesson opens & answers immediately!
    window.VWA_AI_TEACHER = {
      ask: (prompt, mode) => {
        if (mode) {
          activeMode = mode;
          host.querySelectorAll("[data-ai-mode]").forEach((x) => x.classList.toggle("active", x.dataset.aiMode === mode));
        }
        host.classList.remove("collapsed");
        const sh = document.getElementById("vwaStudioShell");
        if (sh) sh.classList.remove("ai-collapsed");
        handleAsk(prompt);
      },
      speak: speakText,
      stop: stopSpeaking,
    };
  }

  document.addEventListener("DOMContentLoaded", mountAiTeacher);
})();
