/**
 * Guru Kula Desam / Vedic Wisdom Institute — Universal Page-Aware AI Assistant
 * Loaded automatically on ALL 98 pages of https://gurukuladesam.org via editorial.js.
 *
 * ZERO FRONTIER MODELS (no OpenAI, no Claude, no paid Gemini API):
 *   1. Zero-Model Skill Engine ($0, instant, deterministic, works on 100% of phones with NO LLM)
 *   2. Open-Weight Edge AI (https://ai.gurukuladesam.org/api/chat -> Qwen 3.8 27B / Gemma SEA-LION 27B / Gemma 4 26B)
 *   3. Local In-Browser WebLLM (WebGPU -> Qwen 3.5 2B / Gemma 4 E2B, 100% private, 0 server calls)
 *
 * Grounded in 15 verified book-to-skill Agent Skills (14 Vedic/Counseling Book Skills + 1 Complete Website Skill).
 */
(() => {
  if (window.__GKD_AI_ASSISTANT_MOUNTED__) return;
  window.__GKD_AI_ASSISTANT_MOUNTED__ = true;

  const AI_HUB = "https://ai.gurukuladesam.org";
  const INDEX_URL = `${AI_HUB}/data/skills-index.json`;
  const CHAT_API = `${AI_HUB}/api/chat`;
  const WEBLLM_CDN = "https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm";
  const CRISIS_RE = /\b(suicid\w*|kill myself|end my life|self[- ]?harm\w*|overdos\w*|delirium tremens|seizures?|hallucinat\w*|domestic violence|child abuse|hang myself)\b/i;

  const AGENTS = [
    { id: "auto", label: "Auto-Router (Site + All 14 Book Skills)", slugs: null },
    { id: "site", label: "Site Concierge (All 98 Pages, Books & Courses)", slugs: ["gkd-skill-vedic-wisdom-institute-site"] },
    { id: "l1", label: "Counselor L1: Student Life Coach", slugs: ["gkd-counselor-l1-student-life-coach", "gkd-skill-thirukkural", "gkd-skill-chanakya-vidura-niti", "gkd-skill-vedic-wisdom-institute-site"] },
    { id: "l2", label: "Counselor L2: Vedic Life & Family Counselor", slugs: ["gkd-counselor-l2-life-counseling", "gkd-skill-thirukkural", "gkd-skill-yoga-vasishtha", "gkd-skill-itihasa-dharma-ramayana-mahabharata", "gkd-skill-vedic-wisdom-institute-site"] },
    { id: "l3", label: "Counselor L3: Addiction Recovery (Vedic + Clinical)", slugs: ["gkd-counselor-l3-addiction-recovery", "gkd-skill-ayurveda-sattvavajaya-dinacharya", "gkd-skill-yoga-vasishtha", "gkd-skill-vedic-wisdom-institute-site"] },
    { id: "v1", label: "Vedic Mentor 1: Sanatana Dharma & Karma Yoga", slugs: ["gkd-vedic-l1-sanatana-foundations", "gkd-skill-thirukkural", "gkd-skill-itihasa-dharma-ramayana-mahabharata", "gkd-skill-ayurveda-sattvavajaya-dinacharya"] },
    { id: "v2", label: "Vedic Mentor 2: Gita, Yoga Sutras & Upanishads", slugs: ["gkd-vedic-l2-gita-yoga-upanishads", "gkd-skill-chanakya-vidura-niti", "gkd-skill-yoga-vasishtha"] },
    { id: "v3", label: "Vedic Mentor 3: Advaita, Shankara & Brahma Sutras", slugs: ["gkd-vedic-l3-vedanta-brahma-sutras", "gkd-skill-adi-shankaracharya", "gkd-skill-brahma-sutras", "gkd-skill-ashtavakra-avadhuta-gita"] },
  ];

  let INDEX = null;
  let webllmMod = null;
  let webllmEngine = null;
  let loadedWebLLMId = null;
  let hasWebGPU = false;
  let hasF16 = true;
  let chatHistory = [];
  const mdCache = new Map();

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
    const title = (document.title || "").trim();
    const h1 = (document.querySelector("h1")?.textContent || "").replace(/\s+/g, " ").trim().slice(0, 160);
    const desc = (document.querySelector('meta[name="description"]')?.content || "").trim().slice(0, 240);
    const mainText = (document.querySelector("main, article, .vwa-hero, body")?.textContent || "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 900);
    return { path: location.pathname || "/", title, h1, desc, mainText };
  }

  function injectStyles() {
    if (document.getElementById("gkd-ai-assistant-css")) return;
    const style = document.createElement("style");
    style.id = "gkd-ai-assistant-css";
    style.textContent = `
      .gkd-ai-fab{position:fixed;right:20px;bottom:20px;z-index:99990;display:flex;align-items:center;gap:8px;
        background:linear-gradient(135deg,#2b164d,#53237d);color:#f9d876;border:1.5px solid rgba(245,196,81,.55);
        border-radius:999px;padding:11px 16px;font:700 13.5px/1 system-ui,-apple-system,sans-serif;cursor:pointer;
        box-shadow:0 10px 28px rgba(15,8,30,.42);transition:transform .16s,box-shadow .16s}
      .gkd-ai-fab:hover{transform:translateY(-2px);box-shadow:0 14px 34px rgba(15,8,30,.55)}
      .gkd-ai-drawer{position:fixed;right:20px;bottom:76px;width:min(420px,calc(100vw - 24px));height:min(620px,calc(100vh - 104px));
        z-index:99991;display:none;flex-direction:column;background:#140d24;color:#f4effa;
        border:1px solid rgba(245,196,81,.35);border-radius:16px;box-shadow:0 20px 55px rgba(0,0,0,.6);overflow:hidden;
        font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
      .gkd-ai-drawer.open{display:flex}
      .gkd-ai-head{padding:12px 14px;background:linear-gradient(135deg,#23133d,#160d28);border-bottom:1px solid rgba(245,196,81,.22);
        display:flex;justify-content:space-between;align-items:center;gap:8px}
      .gkd-ai-head h3{margin:0;font-size:14px;color:#f5c451}
      .gkd-ai-head small{display:block;font-size:11px;color:#b8acd0}
      .gkd-ai-close{background:transparent;border:none;color:#d7cee8;font-size:20px;cursor:pointer;padding:2px 6px}
      .gkd-ai-controls{padding:8px 12px;background:#1b1230;border-bottom:1px solid rgba(245,196,81,.16);display:grid;gap:6px}
      .gkd-ai-controls select{width:100%;background:#110a1f;color:#f4effa;border:1px solid rgba(245,196,81,.25);
        border-radius:8px;padding:6px 8px;font-size:12px}
      .gkd-ai-crisis{display:none;background:rgba(224,82,99,.18);border-bottom:1px solid #e05263;padding:8px 12px;font-size:11.5px;color:#ffd0d6}
      .gkd-ai-crisis strong{color:#ff8a98}
      .gkd-ai-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:9px;background:#0f091c}
      .gkd-ai-msg{padding:9px 11px;border-radius:11px;font-size:13px;line-height:1.5;white-space:pre-wrap;word-break:break-word}
      .gkd-ai-msg.u{background:#2c1d4c;border:1px solid rgba(245,196,81,.28);align-self:flex-end;max-width:88%}
      .gkd-ai-msg.a{background:#1b1230;border:1px solid rgba(255,255,255,.08);align-self:flex-start;max-width:96%}
      .gkd-ai-msg .tag{font-size:10.5px;color:#f5c451;font-weight:700;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px}
      .gkd-ai-msg a{color:#f5c451;text-decoration:underline}
      .gkd-ai-srcs{margin-top:6px;padding-top:5px;border-top:1px dashed rgba(255,255,255,.12);display:flex;flex-wrap:wrap;gap:4px}
      .gkd-ai-pill{font-size:10.5px;background:rgba(245,196,81,.14);color:#f5c451;border:1px solid rgba(245,196,81,.25);
        border-radius:999px;padding:2px 7px;text-decoration:none}
      .gkd-ai-quick{padding:6px 12px;background:#160e28;display:flex;gap:5px;flex-wrap:wrap;border-top:1px solid rgba(255,255,255,.06)}
      .gkd-ai-qbtn{background:#23163d;color:#e6ddf7;border:1px solid rgba(245,196,81,.2);border-radius:999px;padding:4px 9px;font-size:11px;cursor:pointer}
      .gkd-ai-qbtn:hover{border-color:#f5c451;color:#f5c451}
      .gkd-ai-foot{padding:9px 10px;background:#18102a;border-top:1px solid rgba(245,196,81,.2);display:flex;gap:6px}
      .gkd-ai-foot input{flex:1;background:#10091e;color:#fff;border:1px solid rgba(245,196,81,.28);border-radius:9px;padding:8px 10px;font-size:13px}
      .gkd-ai-foot button{background:#f5c451;color:#1b102c;border:none;border-radius:9px;padding:8px 13px;font-weight:700;font-size:13px;cursor:pointer}
      .gkd-ai-foot button:disabled{opacity:.5;cursor:not-allowed}
      @media print{.gkd-ai-fab,.gkd-ai-drawer{display:none!important}}
    `;
    document.head.appendChild(style);
  }

  async function ensureIndex() {
    if (INDEX) return INDEX;
    try {
      const r = await fetch(INDEX_URL);
      if (r.ok) {
        INDEX = await r.json();
        return INDEX;
      }
    } catch { /* fallback below */ }
    // Local same-origin fallback using /skill/SKILL.md
    const base = (window.VWA_ROOT || ".").replace(/\/$/, "");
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
    const url = relPath.startsWith("http") || relPath.startsWith(".") || relPath.startsWith("/") ? relPath : `${AI_HUB}/${relPath}`;
    if (mdCache.has(url)) return mdCache.get(url);
    const r = await fetch(url);
    const txt = r.ok ? await r.text() : "";
    mdCache.set(url, txt);
    return txt;
  }

  function retrieveTopChapters(query, agentId, pageCtx) {
    if (!INDEX || !INDEX.skills) return [];
    const agent = AGENTS.find(a => a.id === agentId) || AGENTS[0];
    const pool = agent.slugs ? INDEX.skills.filter(s => agent.slugs.includes(s.slug)) : INDEX.skills;
    const rawTerms = `${query} ${pageCtx.h1}`.toLowerCase().split(/[^a-z0-9\u0B80-\u0BFF]+/).filter(t => t.length >= 3);
    const qTerms = query.toLowerCase().split(/[^a-z0-9\u0B80-\u0BFF]+/).filter(t => t.length >= 3);
    const hits = [];

    for (const s of pool) {
      const sHay = `${s.title} ${s.description} ${(s.keywords || []).join(" ")}`.toLowerCase();
      let sScore = 0;
      for (const t of qTerms) if (sHay.includes(t)) sScore += 2;
      for (const ch of (s.chapters || [])) {
        const cHay = `${ch.title} ${ch.core_idea || ""} ${(ch.keywords || []).join(" ")}`.toLowerCase();
        let sc = sScore * 0.45;
        for (const t of qTerms) {
          if (ch.title.toLowerCase().includes(t)) sc += 6;
          else if (cHay.includes(t)) sc += (t.length > 5 ? 3.5 : 2);
        }
        for (const t of rawTerms) if (cHay.includes(t)) sc += 0.35;
        if (sc > 0.6) hits.push({ score: sc, skill: s, chapter: ch });
      }
    }
    hits.sort((a, b) => b.score - a.score);
    return hits.slice(0, 4);
  }

  function extractGroundedBullets(md, query) {
    const qTerms = query.toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length >= 3);
    const lines = md.split("\n").map(l => l.trim()).filter(Boolean);
    const scored = [];
    for (const ln of lines) {
      if (ln.startsWith("#") || ln.startsWith("|---") || ln.startsWith("<!--")) continue;
      if (ln.length < 20) continue;
      const low = ln.toLowerCase();
      let sc = 0;
      for (const t of qTerms) if (low.includes(t)) sc += (t.length > 5 ? 3 : 2);
      if (ln.startsWith("-") || ln.startsWith("1.") || ln.startsWith("|")) sc += 0.6;
      if (sc > 0) scored.push({ sc, ln });
    }
    scored.sort((a, b) => b.sc - a.sc);
    return scored.slice(0, 4).map(x => x.ln.replace(/\*\*/g, ""));
  }

  async function runZeroModelAnswer(query, hits, pageCtx) {
    if (!hits.length) {
      return `I searched all 15 Guru Kula Desam skills locally (zero AI model needed) while viewing "${pageCtx.title}".\n\nTry asking about:\n• Enrollment, Academy Levels, School/University books, or any of the 40 counseling courses\n• Student focus, exam anxiety, anger, fear, marriage, parenting, or addiction recovery\n• Thirukkural, Chanakya/Vidura Niti, Bhagavad Gita, Patanjali Yoga Sutras, Adi Shankaracharya, Brahma Sutras, Ashtavakra Gita, Yoga Vasishtha, or Ayurveda.`;
    }
    const blocks = [];
    for (const h of hits.slice(0, 2)) {
      const md = await fetchSkillFile(h.chapter.file);
      const bullets = extractGroundedBullets(md, query);
      let b = `• ${h.chapter.title} [${h.skill.slug}]\n  ${h.chapter.core_idea || ""}`;
      if (bullets.length) b += `\n  Key grounded points:\n  - ${bullets.slice(0, 3).join("\n  - ")}`;
      blocks.push(b);
    }
    return `Grounded directly from Guru Kula Desam's verified skills (Zero-Model Local Mode):\n\n${blocks.join("\n\n")}\n\nFor deeper conversational guidance, switch the Engine dropdown above to Open-Weight Qwen/Gemma or In-Browser WebLLM.`;
  }

  async function buildSystemPrompt(hits, agentId, pageCtx) {
    const agent = AGENTS.find(a => a.id === agentId) || AGENTS[0];
    const parts = [
      `CURRENT PAGE ON gurukuladesam.org: ${pageCtx.path} | Title: ${pageCtx.title} | H1: ${pageCtx.h1}\nPage Summary: ${pageCtx.desc || pageCtx.mainText.slice(0, 450)}`
    ];
    for (const h of hits.slice(0, 2)) {
      const md = await fetchSkillFile(h.chapter.file);
      parts.push(`=== SKILL CHAPTER (${h.skill.slug} / ${h.chapter.title}) ===\n${md.slice(0, 2600)}`);
    }
    if (hits[0]?.skill?.cheatsheet_file) {
      const cs = await fetchSkillFile(hits[0].skill.cheatsheet_file);
      parts.push(`=== AGENT CHEATSHEET (${hits[0].skill.slug}) ===\n${cs.slice(0, 1600)}`);
    }
    return `You are the Guru Kula Desam AI Assistant (${agent.label}) embedded on https://gurukuladesam.org.
RULES:
1. Answer warmly, concisely, and accurately using ONLY the current page context and the grounded skill chapters below. Include exact site links (like /enroll/, /courses/..., /books/..., /levels/...) whenever relevant.
2. Never invent verse numbers, URLs, or medical diagnoses.
3. For crisis, self-harm, severe withdrawal, or abuse, immediately escalate to Level 4 Human Counselor (Founder/Guru) + India Tele-MANAS 14416 / KIRAN 1800-599-0019 / Emergency 112.

${parts.join("\n\n")}`;
  }

  async function ensureWebLLM(modelId, statusEl) {
    if (webllmEngine && loadedWebLLMId === modelId) return webllmEngine;
    if (!hasWebGPU) throw new Error("WebGPU not available in this browser. Use Zero-Model Skills or Open-Weight Edge AI.");
    statusEl.textContent = `Downloading/loading ${modelId} locally in your browser...`;
    if (!webllmMod) webllmMod = await import(WEBLLM_CDN);
    if (webllmEngine) {
      await webllmEngine.reload(modelId);
    } else {
      webllmEngine = await webllmMod.CreateMLCEngine(modelId, {
        initProgressCallback: (r) => {
          statusEl.textContent = `WebLLM (${Math.round((r.progress || 0) * 100)}%): ${r.text || ""}`;
        }
      });
    }
    loadedWebLLMId = modelId;
    return webllmEngine;
  }

  async function mountWidget() {
    injectStyles();
    if (navigator.gpu) {
      try {
        const ad = await navigator.gpu.requestAdapter();
        if (ad) {
          hasWebGPU = true;
          hasF16 = ad.features ? ad.features.has("shader-f16") : false;
        }
      } catch { /* no WebGPU */ }
    }

    const fab = document.createElement("button");
    fab.className = "gkd-ai-fab no-print";
    fab.type = "button";
    fab.setAttribute("aria-label", "Open Guru Kula Desam AI Assistant");
    fab.innerHTML = `<span>🪷</span><span>Ask Guru Kula AI</span>`;

    const drawer = document.createElement("section");
    drawer.className = "gkd-ai-drawer no-print";
    drawer.setAttribute("aria-label", "Guru Kula Desam 15-Skill AI Assistant");

    const defaultAgent = detectDefaultAgent();
    const pageCtx = getPageContext();

    drawer.innerHTML = `
      <div class="gkd-ai-head">
        <div>
          <h3>Guru Kula Desam AI Assistant</h3>
          <small>15 Grounded Skills · Local &amp; Open-Weight Only (No Frontier Models)</small>
        </div>
        <button class="gkd-ai-close" type="button" title="Close">×</button>
      </div>
      <div class="gkd-ai-controls">
        <select id="gkdAgentSel" aria-label="Select AI Agent">
          ${AGENTS.map(a => `<option value="${a.id}" ${a.id === defaultAgent ? "selected" : ""}>${a.label}</option>`).join("")}
        </select>
        <select id="gkdEngineSel" aria-label="Select Local or Open-Weight Engine">
          <option value="cloud:qwen3.8-27b">Open-Weight Edge: Qwen 3.8 27B ($0 · All Phones)</option>
          <option value="cloud:gemma-sea-lion">Open-Weight Edge: Gemma SEA-LION 27B (Indic/English)</option>
          <option value="zero">Zero-Model Instant Skills ($0 · No LLM · Offline)</option>
          ${hasWebGPU ? `<option value="webllm:${hasF16 ? "Qwen3.5-2B-q4f16_1-MLC" : "Qwen3.5-2B-q4f32_1-MLC"}">In-Browser Local WebGPU: Qwen 3.5 2B (100% Private)</option>
          <option value="webllm:${hasF16 ? "gemma-4-E2B-it-q4f16_1-MLC" : "gemma-4-E2B-it-q4f32_1-MLC"}">In-Browser Local WebGPU: Gemma 4 E2B (100% Private)</option>` : ""}
        </select>
      </div>
      <div class="gkd-ai-crisis" id="gkdCrisisBar">
        <strong>Level 4 Human Counselor &amp; Safety Escalation:</strong> Please contact live support immediately — <strong>India Tele-MANAS: 14416</strong> · <strong>KIRAN: 1800-599-0019</strong> · <strong>Emergency: 112</strong> · or connect with the Founder/Guru.
      </div>
      <div class="gkd-ai-msgs" id="gkdMsgs">
        <div class="gkd-ai-msg a">
          <div class="tag">Page-Aware Assistant · ${pageCtx.path}</div>
          Namaskaram! I can answer questions about this page, any of the 31 textbooks or 40 counseling courses on gurukuladesam.org, or guide you with our 14 Vedic &amp; Indian counseling book skills — using only local/open-weight skills (no frontier models).
        </div>
      </div>
      <div class="gkd-ai-quick">
        <button class="gkd-ai-qbtn" type="button" data-q="Explain this page and what I should do next">About this page</button>
        <button class="gkd-ai-qbtn" type="button" data-q="How do I enroll for free and choose my level?">Free enrollment</button>
        <button class="gkd-ai-qbtn" type="button" data-q="Which counseling course helps with stress or habits?">Counseling courses</button>
      </div>
      <div class="gkd-ai-foot">
        <input id="gkdInput" type="text" placeholder="Ask about this page, courses, books, or Vedic wisdom..." />
        <button id="gkdSend" type="button">Ask</button>
      </div>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(drawer);

    const msgsEl = drawer.querySelector("#gkdMsgs");
    const inputEl = drawer.querySelector("#gkdInput");
    const sendBtn = drawer.querySelector("#gkdSend");
    const agentSel = drawer.querySelector("#gkdAgentSel");
    const engineSel = drawer.querySelector("#gkdEngineSel");
    const crisisBar = drawer.querySelector("#gkdCrisisBar");

    const addMsg = (cls, tag, text, hits = []) => {
      const d = document.createElement("div");
      d.className = `gkd-ai-msg ${cls}`;
      d.innerHTML = `<div class="tag">${tag}</div><div class="txt"></div>`;
      d.querySelector(".txt").textContent = text;
      if (hits.length) {
        const s = document.createElement("div");
        s.className = "gkd-ai-srcs";
        for (const h of hits.slice(0, 3)) {
          const a = document.createElement("a");
          a.className = "gkd-ai-pill";
          a.target = "_blank";
          a.rel = "noopener";
          a.href = `${AI_HUB}/#${encodeURIComponent(h.skill.slug)}`;
          a.textContent = `${h.skill.slug} · ${h.chapter.id}`;
          s.appendChild(a);
        }
        d.appendChild(s);
      }
      msgsEl.appendChild(d);
      msgsEl.scrollTop = msgsEl.scrollHeight;
      return d;
    };

    async function ask(text) {
      const q = (text || inputEl.value).trim();
      if (!q) return;
      inputEl.value = "";
      crisisBar.style.display = CRISIS_RE.test(q) ? "block" : "none";
      addMsg("u", "You", q);

      sendBtn.disabled = true;
      await ensureIndex();
      const ctx = getPageContext();
      const hits = retrieveTopChapters(q, agentSel.value, ctx);
      const engineVal = engineSel.value;

      if (engineVal === "zero") {
        const ans = await runZeroModelAnswer(q, hits, ctx);
        addMsg("a", "Zero-Model Local Skills ($0)", ans, hits);
        sendBtn.disabled = false;
        return;
      }

      const [kind, modelId] = engineVal.split(":");
      const msgEl = addMsg("a", kind === "webllm" ? `Local WebGPU (${modelId})` : `Open-Weight Edge (${modelId})`, "Consulting grounded skills...", hits);
      const txtEl = msgEl.querySelector(".txt");

      try {
        const sysPrompt = await buildSystemPrompt(hits, agentSel.value, ctx);
        if (kind === "cloud") {
          const resp = await fetch(CHAT_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model: modelId,
              max_tokens: 700,
              messages: [
                { role: "system", content: sysPrompt },
                ...chatHistory.slice(-4),
                { role: "user", content: q }
              ]
            })
          });
          const data = await resp.json();
          if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);
          txtEl.textContent = data.content || "";
          chatHistory.push({ role: "user", content: q }, { role: "assistant", content: data.content || "" });
        } else if (kind === "webllm") {
          const eng = await ensureWebLLM(modelId, txtEl);
          const stream = await eng.chat.completions.create({
            messages: [
              { role: "system", content: sysPrompt },
              ...chatHistory.slice(-4),
              { role: "user", content: q }
            ],
            temperature: 0.45,
            max_tokens: 750,
            stream: true,
          });
          let full = "";
          txtEl.textContent = "";
          for await (const chunk of stream) {
            full += chunk.choices?.[0]?.delta?.content || "";
            txtEl.textContent = full;
            msgsEl.scrollTop = msgsEl.scrollHeight;
          }
          chatHistory.push({ role: "user", content: q }, { role: "assistant", content: full });
        }
      } catch (err) {
        // Automatic resilient fallback to Zero-Model Local Skills so visitors ALWAYS get a grounded answer!
        const fallback = await runZeroModelAnswer(q, hits, ctx);
        txtEl.textContent = `(Switched to Zero-Model Local Skills — ${err.message})\n\n${fallback}`;
      } finally {
        sendBtn.disabled = false;
      }
    }

    fab.onclick = () => {
      drawer.classList.toggle("open");
      if (drawer.classList.contains("open")) {
        ensureIndex();
        inputEl.focus();
      }
    };
    drawer.querySelector(".gkd-ai-close").onclick = () => drawer.classList.remove("open");
    sendBtn.onclick = () => ask();
    inputEl.addEventListener("keydown", e => { if (e.key === "Enter") ask(); });
    drawer.querySelectorAll(".gkd-ai-qbtn").forEach(b => b.onclick = () => ask(b.dataset.q));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountWidget);
  } else {
    mountWidget();
  }
})();
