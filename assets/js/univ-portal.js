/* Guru Kula Desam Open School, College & University — Interactive 31-Book LMS & Reader */
(function () {
  "use strict";

  const BASE = window.GKD_PORTAL_BASE || ".";
  const PORTAL_MODE = window.GKD_PORTAL_MODE || "all"; // 'school' | 'college' | 'university' | 'all'
  const STORAGE_KEY = "gkd_univ_progress_v1";

  let CATALOG = null;
  let CERT_TRACKS = null;
  let BOOK_CACHE = {};
  let activeSubFilter = "all";
  let searchQuery = "";
  let shelfPage = 1;
  const CARDS_PER_PAGE = 6;

  // Reader state
  let curBookKey = null;
  let curBookData = null;
  let curChIdx = 0;
  let curLesIdx = 0;
  let curStep = 1;
  let curSchPage = 0;

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"studentName":"","completed":{}}');
    } catch {
      return { studentName: "", completed: {} };
    }
  }
  function saveProgress(p) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(p)); } catch {}
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function filteredBooks() {
    if (!CATALOG) return [];
    return CATALOG.books.filter((b) => {
      if (PORTAL_MODE === "school" && b.portal !== "school") return false;
      if (PORTAL_MODE === "college" && b.portal !== "college") return false;
      if (PORTAL_MODE === "university" && b.portal !== "university") return false;
      if (activeSubFilter !== "all" && b.tier !== activeSubFilter) return false;
      if (searchQuery) {
        const hay = `${b.title_ta} ${b.title_en} ${b.tier_ta} ${b.sources_line || ""} ${b.synopsis || ""}`.toLowerCase();
        if (!hay.includes(searchQuery.toLowerCase())) return false;
      }
      return true;
    });
  }

  function switchMainTab(tabId) {
    document.querySelectorAll(".gkd-u-tab").forEach((el) => {
      el.classList.toggle("active", el.dataset.tab === tabId);
    });
    document.querySelectorAll(".gkd-u-pane").forEach((el) => {
      el.classList.toggle("active", el.id === tabId);
    });
    if (tabId === "paneProgress") renderProgressPane();
    if (tabId === "paneCert") renderCertTracksPane();
  }

  function renderShelf() {
    const grid = document.getElementById("booksShelfGrid");
    const pager = document.getElementById("booksShelfPager");
    if (!grid) return;

    const list = filteredBooks();
    const totalPages = Math.max(1, Math.ceil(list.length / CARDS_PER_PAGE));
    if (shelfPage > totalPages) shelfPage = totalPages;
    const slice = list.slice((shelfPage - 1) * CARDS_PER_PAGE, shelfPage * CARDS_PER_PAGE);

    const prog = loadProgress();
    grid.innerHTML = slice.map((b) => {
      const tierCls = b.tier === "UG" ? "ug" : (b.tier === "PG" ? "pg" : (b.tier === "PhD" ? "phd" : ""));
      const doneCount = b.has_json
        ? Object.keys(prog.completed || {}).filter((k) => k.startsWith(`b${b.key}:`)).length
        : 0;
      const pct = b.lessons > 0 ? Math.round((doneCount / b.lessons) * 100) : 0;
      const covUrl = `${BASE}/assets/covers/${b.cover_thumb}`;
      return `
        <article class="gkd-book-card">
          <div class="gkd-book-top">
            <img class="gkd-book-cover" src="${esc(covUrl)}" alt="${esc(b.title_ta)}" loading="lazy">
            <div>
              <span class="gkd-book-badge ${tierCls}">${esc(b.tier_ta)}</span>
              <h3 class="gkd-book-title">${esc(b.title_ta)}</h3>
              <div class="gkd-book-en">${esc(b.title_en)}</div>
            </div>
          </div>
          <div class="gkd-book-meta">
            <span>📖 ${b.chapters} இயல்கள் • ${b.lessons} பாடங்கள்</span>
            ${b.pages_color ? `<span>📄 ${b.pages_color} பக்.</span>` : ""}
            ${b.has_json ? `<span>✅ ${pct}%</span>` : ""}
          </div>
          <div class="gkd-book-actions">
            ${b.has_json ? `<button class="gkd-btn gkd-btn-primary" data-open-book="${esc(b.key)}">வகுப்பறையில் படிக்க →</button>` : ""}
            ${b.pdf_color ? `<a class="gkd-btn gkd-btn-gold" href="${esc(b.pdf_color)}" target="_blank" rel="noopener">வண்ண PDF</a>` : ""}
            ${b.pdf_bw ? `<a class="gkd-btn" href="${esc(b.pdf_bw)}" target="_blank" rel="noopener">அச்சு B&W</a>` : ""}
          </div>
        </article>`;
    }).join("") || `<div class="gkd-card-block">பொருந்தும் நூல்கள் இல்லை.</div>`;

    grid.querySelectorAll("[data-open-book]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openBookInReader(btn.dataset.openBook, 0, 0);
      });
    });

    if (pager) {
      if (totalPages <= 1) {
        pager.innerHTML = "";
      } else {
        pager.innerHTML = `
          <button class="gkd-btn" ${shelfPage <= 1 ? "disabled" : ""} id="shelfPrev">← முந்தைய பக்கம்</button>
          <span style="font-size:0.82rem;color:#cbd5e1;">பக்கம் ${shelfPage} / ${totalPages} (${list.length} நூல்கள்)</span>
          <button class="gkd-btn" ${shelfPage >= totalPages ? "disabled" : ""} id="shelfNext">அடுத்த பக்கம் →</button>`;
        const prev = document.getElementById("shelfPrev");
        const next = document.getElementById("shelfNext");
        if (prev) prev.onclick = () => { shelfPage = Math.max(1, shelfPage - 1); renderShelf(); };
        if (next) next.onclick = () => { shelfPage = Math.min(totalPages, shelfPage + 1); renderShelf(); };
      }
    }
  }

  async function openBookInReader(bookKey, chIdx, lesIdx) {
    switchMainTab("paneReader");
    const box = document.getElementById("readerContent");
    if (box) box.innerHTML = `<div class="gkd-card-block">நூல் ஏற்றப்படுகிறது...</div>`;

    curBookKey = String(bookKey);
    curChIdx = chIdx || 0;
    curLesIdx = lesIdx || 0;
    curStep = 1;
    curSchPage = 0;

    if (!BOOK_CACHE[curBookKey]) {
      const resp = await fetch(`${BASE}/data/books/book${curBookKey}.json`);
      if (!resp.ok) {
        if (box) box.innerHTML = `<div class="gkd-card-block">நூலை ஏற்ற இயலவில்லை.</div>`;
        return;
      }
      BOOK_CACHE[curBookKey] = await resp.json();
    }
    curBookData = BOOK_CACHE[curBookKey];
    populateReaderSelectors();
    renderLesson();
  }

  function populateReaderSelectors() {
    const selBook = document.getElementById("selBook");
    const selCh = document.getElementById("selChapter");
    const selLes = document.getElementById("selLesson");
    if (!selBook || !selCh || !selLes || !CATALOG) return;

    const readable = CATALOG.books.filter((b) => b.has_json && (PORTAL_MODE === "all" || b.portal === PORTAL_MODE));
    selBook.innerHTML = readable.map((b) => `<option value="${esc(b.key)}" ${String(b.key) === curBookKey ? "selected" : ""}>${esc(b.tier_ta)} — ${esc(b.title_ta)}</option>`).join("");
    selBook.onchange = () => openBookInReader(selBook.value, 0, 0);

    if (!curBookData) return;
    selCh.innerHTML = curBookData.chapters.map((c, i) => `<option value="${i}" ${i === curChIdx ? "selected" : ""}>இயல் ${i + 1}: ${esc(c.title_ta)}</option>`).join("");
    selCh.onchange = () => { curChIdx = Number(selCh.value); curLesIdx = 0; curStep = 1; curSchPage = 0; populateReaderSelectors(); renderLesson(); };

    const lessons = (curBookData.chapters[curChIdx] || {}).lessons || [];
    selLes.innerHTML = lessons.map((l, i) => `<option value="${i}" ${i === curLesIdx ? "selected" : ""}>${esc(l.code)} — ${esc(l.title_ta)}</option>`).join("");
    selLes.onchange = () => { curLesIdx = Number(selLes.value); curStep = 1; curSchPage = 0; renderLesson(); };
  }

  function renderLesson() {
    const box = document.getElementById("readerContent");
    if (!box || !curBookData) return;
    const ch = curBookData.chapters[curChIdx];
    const les = ch && ch.lessons[curLesIdx];
    if (!les) return;

    const prog = loadProgress();
    const lesId = `b${curBookKey}:${les.code}`;
    const isDone = Boolean(prog.completed && prog.completed[lesId]);
    const catMeta = CATALOG.books.find((b) => String(b.key) === curBookKey) || {};

    const stepLabels = [
      [1, "1. திருவாக்கு & மூலபாடம்"],
      [2, "2. விரிவுரை & ஆழாய்வு"],
      [3, "3. சுய விசாரணை (7 வினாக்கள்)"],
      [4, "4. 3D அறவாழ்வு & பயிற்சி"],
      [5, "5. துணைக் கதை & PDF"],
    ];

    let stepHtml = "";
    if (curStep === 1) {
      const sts = les.sacred_text_study || {};
      const stTa = sts.stanzas_ta || les.verse_ta || "";
      const stEn = sts.stanzas_en || les.translit || "";
      stepHtml = `
        <div class="gkd-verse-box">
          <div style="font-size:0.78rem;color:#fde68a;font-weight:700;margin-bottom:6px;">${esc(sts.tradition_ta || les.source || "")}</div>
          <div class="gkd-verse-ta">${esc(stTa)}</div>
          ${stEn ? `<div class="gkd-verse-en">${esc(stEn)}</div>` : ""}
        </div>
        ${les.padavurai ? `<div class="gkd-card-block"><h4>பதவுரை</h4><div>${esc(les.padavurai)}</div></div>` : ""}
        ${(sts.word_by_word && sts.word_by_word.length) ? `<div class="gkd-card-block"><h4>சொல் விளக்கம்</h4><ul style="margin:0;padding-left:18px;">${sts.word_by_word.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>` : ""}
        <div class="gkd-card-block"><h4>திருவாக்கின் பொருள்</h4><div>${esc(les.meaning || "")}</div></div>`;
    } else if (curStep === 2) {
      const expo = (les.exposition_paragraphs || []).map((p) => `<p style="margin:0 0 10px;">${esc(p)}</p>`).join("");
      const sch = les.scholarly_reading || [];
      let schHtml = "";
      if (sch.length) {
        if (curSchPage >= sch.length) curSchPage = 0;
        const sec = sch[curSchPage];
        schHtml = `
          <div class="gkd-card-block">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
              <h4 style="margin:0;">${String(curSchPage + 1).padStart(2, "0")}. ${esc(sec.heading_ta || "ஆழமான வாசிப்பு")}</h4>
              <div style="display:flex;gap:6px;">
                <button class="gkd-btn" id="schPrev" ${curSchPage <= 0 ? "disabled" : ""}>← முந்தைய பகுதி</button>
                <span style="font-size:0.78rem;color:#cbd5e1;align-self:center;">${curSchPage + 1} / ${sch.length}</span>
                <button class="gkd-btn" id="schNext" ${curSchPage >= sch.length - 1 ? "disabled" : ""}>அடுத்த பகுதி →</button>
              </div>
            </div>
            ${(sec.paragraphs || []).map((p) => `<p style="margin:0 0 10px;">${esc(p)}</p>`).join("")}
            ${sec.callout_ta ? `<div style="border-left:3px solid #fbbf24;padding:8px 12px;background:rgba(251,191,36,0.10);border-radius:8px;font-weight:700;color:#fde68a;">✦ ${esc(sec.callout_ta)}</div>` : ""}
          </div>`;
      }
      stepHtml = `<div class="gkd-card-block"><h4>தத்துவ விளக்கம்</h4>${expo}</div>${schHtml}`;
    } else if (curStep === 3) {
      const qOrder = [["what", "01 • என்ன?"], ["how", "02 • எப்படி?"], ["who", "03 • யார்?"], ["when", "04 • எப்போது?"], ["where", "05 • எங்கே?"], ["why", "06 • ஏன்? ★"], ["while", "07 • எப்பொழுது?"]];
      const qs = les.questions || {};
      const ans = les.question_answers || {};
      stepHtml = `<div class="gkd-qa-grid">${qOrder.map(([k, lbl]) => `
        <div class="gkd-card-block" style="margin:0;">
          <h4>${lbl}</h4>
          <p style="margin:0 0 8px;font-weight:700;color:#fff;">${esc(qs[k] || "")}</p>
          <p style="margin:0;color:#cbd5e1;font-size:0.88rem;">${esc(ans[k] || "")}</p>
        </div>`).join("")}</div>`;
    } else if (curStep === 4) {
      const d3 = les.duty_3ds || {};
      stepHtml = `
        <div class="gkd-3d-grid" style="margin-bottom:12px;">
          <div class="gkd-card-block" style="margin:0;border-top:3px solid #2dd4bf;"><h4>01 • கடமை (Duty)</h4><div>${esc(d3.kadamai || "")}</div></div>
          <div class="gkd-card-block" style="margin:0;border-top:3px solid #818cf8;"><h4>02 • கட்டுப்பாடு (Discipline)</h4><div>${esc(d3.kattuppadu || "")}</div></div>
          <div class="gkd-card-block" style="margin:0;border-top:3px solid #fbbf24;"><h4>03 • கண்ணியம் (Integrity)</h4><div>${esc(d3.kanniyam || "")}</div></div>
        </div>
        ${les.activity ? `<div class="gkd-card-block"><h4>செயல்வடிவப் பயிற்சி / ஆய்வுப் பணி</h4><div>${esc(les.activity)}</div></div>` : ""}
        ${les.key_takeaway ? `<div class="gkd-card-block"><h4>★ மையக் கருத்து</h4><div style="color:#fde68a;font-weight:700;">${esc(les.key_takeaway)}</div></div>` : ""}`;
    } else {
      const stParas = (les.story_paragraphs || []).map((p) => `<p style="margin:0 0 10px;">${esc(p)}</p>`).join("");
      stepHtml = `
        <div class="gkd-card-block">
          <h4>${esc(les.story_title || "துணைக் கதை & மரபு வரலாறு")}</h4>
          ${les.story_source ? `<div style="font-size:0.78rem;color:#fde68a;margin-bottom:8px;">மூலம்: ${esc(les.story_source)}</div>` : ""}
          ${stParas || "<p>இப்பாடத்தின் முழு நூல் வடிவத்தை கீழே உள்ள PDF பதிவிறக்கத்தில் காணலாம்.</p>"}
          ${les.story_moral ? `<div style="margin-top:8px;color:#5eead4;font-weight:700;">★ நீதி: ${esc(les.story_moral)}</div>` : ""}
        </div>
        <div class="gkd-card-block" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <span style="font-weight:700;">இந்நூலின் முழு அச்சுப் பதிப்பு:</span>
          ${catMeta.pdf_color ? `<a class="gkd-btn gkd-btn-gold" href="${esc(catMeta.pdf_color)}" target="_blank" rel="noopener">வண்ண PDF பதிவிறக்கம்</a>` : ""}
          ${catMeta.pdf_bw ? `<a class="gkd-btn" href="${esc(catMeta.pdf_bw)}" target="_blank" rel="noopener">கருப்பு–வெள்ளை அச்சு PDF</a>` : ""}
        </div>`;
    }

    box.innerHTML = `
      <div class="gkd-lesson-shell">
        <div class="gkd-lesson-head">
          <div>
            <div style="font-size:0.78rem;color:#5eead4;font-weight:700;">${esc(curBookData.title_ta)} • இயல் ${curChIdx + 1}: ${esc(ch.title_ta)} • பாடம் ${esc(les.code)}</div>
            <h2>${esc(les.title_ta)}</h2>
            <div style="font-size:0.84rem;color:#94a3b8;">${esc(les.title_en || "")}</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="gkd-btn ${isDone ? "gkd-btn-gold" : "gkd-btn-primary"}" id="btnToggleDone">${isDone ? "✅ நிறைவு பெற்றது" : "☐ நிறைவு எனக் குறி"}</button>
            <button class="gkd-btn" id="btnPrevLes">← முந்தைய பாடம்</button>
            <button class="gkd-btn" id="btnNextLes">அடுத்த பாடம் →</button>
          </div>
        </div>
        <div class="gkd-step-tabs">
          ${stepLabels.map(([n, lbl]) => `<button class="gkd-step-btn ${curStep === n ? "active" : ""}" data-step="${n}">${lbl}</button>`).join("")}
        </div>
        <div>${stepHtml}</div>
      </div>`;

    box.querySelectorAll("[data-step]").forEach((b) => {
      b.onclick = () => { curStep = Number(b.dataset.step); renderLesson(); };
    });
    const sp = document.getElementById("schPrev");
    const sn = document.getElementById("schNext");
    if (sp) sp.onclick = () => { curSchPage = Math.max(0, curSchPage - 1); renderLesson(); };
    if (sn) sn.onclick = () => { curSchPage += 1; renderLesson(); };

    document.getElementById("btnToggleDone").onclick = () => {
      const p = loadProgress();
      if (!p.completed) p.completed = {};
      if (p.completed[lesId]) delete p.completed[lesId];
      else p.completed[lesId] = new Date().toISOString().slice(0, 10);
      saveProgress(p);
      renderLesson();
      renderShelf();
    };
    document.getElementById("btnPrevLes").onclick = () => stepLesson(-1);
    document.getElementById("btnNextLes").onclick = () => stepLesson(1);
  }

  function stepLesson(delta) {
    if (!curBookData) return;
    let c = curChIdx, l = curLesIdx + delta;
    if (l < 0) {
      if (c > 0) { c--; l = curBookData.chapters[c].lessons.length - 1; } else return;
    } else if (l >= curBookData.chapters[c].lessons.length) {
      if (c < curBookData.chapters.length - 1) { c++; l = 0; } else return;
    }
    curChIdx = c; curLesIdx = l; curStep = 1; curSchPage = 0;
    populateReaderSelectors();
    renderLesson();
  }

  function renderProgressPane() {
    const el = document.getElementById("progressPaneBody");
    if (!el || !CATALOG) return;
    const p = loadProgress();
    const completedKeys = Object.keys(p.completed || {});
    const scopeBooks = CATALOG.books.filter((b) => b.has_json && (PORTAL_MODE === "all" || b.portal === PORTAL_MODE));
    const totalScopeLessons = scopeBooks.reduce((s, b) => s + (b.lessons || 0), 0);
    const doneScope = scopeBooks.reduce((s, b) => s + completedKeys.filter((k) => k.startsWith(`b${b.key}:`)).length, 0);

    el.innerHTML = `
      <div class="gkd-card-block" style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
        <div>
          <h4 style="margin:0 0 6px;">மாணவர் / ஆய்வாளர் பதிவு (100% இலவசம்)</h4>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input id="inpStudentName" class="gkd-u-search" style="min-width:220px;" placeholder="உங்கள் பெயரை உள்ளிடுக..." value="${esc(p.studentName || "")}">
            <button class="gkd-btn gkd-btn-primary" id="btnSaveStudent">பெயரைச் சேமி</button>
            <button class="gkd-btn gkd-btn-gold" onclick="window.print()">சான்றிதழ் அச்சிடு</button>
          </div>
        </div>
        <div class="gkd-u-stat"><b>${doneScope} / ${totalScopeLessons}</b><span>நிறைவு பெற்ற பாடங்கள்</span></div>
      </div>
      <div class="gkd-card-block" style="text-align:center;border:1.5px solid rgba(251,191,36,0.45);padding:22px;">
        <div style="font-size:0.8rem;color:#5eead4;font-weight:700;">குரு குல தேசம் • திறந்த இணையக் கல்வி & பல்கலைக்கழகம்</div>
        <h3 style="margin:6px 0;color:#fde68a;font-size:1.35rem;">கல்வித் தேர்ச்சிச் சான்றிதழ் (Certificate of Study)</h3>
        <p style="margin:6px 0;color:#e2e8f0;"><b>${esc(p.studentName || "குருகுல மாணவர்")}</b> அவர்கள் இப்பாடப்பிரிவில் <b>${doneScope}</b> பாடங்களை நிறைவு செய்துள்ளார்.</p>
      </div>`;
    document.getElementById("btnSaveStudent").onclick = () => {
      const val = document.getElementById("inpStudentName").value.trim();
      const pr = loadProgress();
      pr.studentName = val;
      saveProgress(pr);
      renderProgressPane();
    };
  }

  function renderCertTracksPane() {
    const el = document.getElementById("certTracksBody");
    if (!el || !CERT_TRACKS) return;
    el.innerHTML = `
      <div class="gkd-card-block">
        <h4>${esc(CERT_TRACKS.title_ta)}</h4>
        <p style="margin:0 0 12px;color:#cbd5e1;font-size:0.88rem;">${esc(CERT_TRACKS.subtitle_ta)}</p>
        <div style="overflow-x:auto;">
          <table class="gkd-cert-table">
            <thead>
              <tr><th>பிரிவு (Tier)</th><th>பாடத் தலைப்பு (Subject)</th><th>நோக்கம் & வாழ்வாதாரத் திறன் (Scope)</th><th>நிலை (Status)</th></tr>
            </thead>
            <tbody>
              ${CERT_TRACKS.tracks.map((t) => `
                <tr>
                  <td><b>${esc(t.tier_ta)}</b></td>
                  <td><b style="color:#fde68a;">${esc(t.subject_ta)}</b><br><span style="font-size:0.76rem;color:#94a3b8;">${esc(t.subject_en)}</span></td>
                  <td>${esc(t.scope_ta)}</td>
                  <td><span class="gkd-status-pill">${esc(t.status_ta)}</span></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  async function init() {
    document.querySelectorAll(".gkd-u-tab").forEach((btn) => {
      btn.addEventListener("click", () => switchMainTab(btn.dataset.tab));
    });
    document.querySelectorAll(".gkd-u-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        document.querySelectorAll(".gkd-u-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        activeSubFilter = pill.dataset.filter || "all";
        shelfPage = 1;
        renderShelf();
      });
    });
    const search = document.getElementById("booksSearch");
    if (search) {
      search.addEventListener("input", () => {
        searchQuery = search.value.trim();
        shelfPage = 1;
        renderShelf();
      });
    }

    const [catResp, certResp] = await Promise.all([
      fetch(`${BASE}/data/catalog.json`),
      fetch(`${BASE}/data/certification_tracks.json`),
    ]);
    CATALOG = await catResp.json();
    CERT_TRACKS = await certResp.json();
    renderShelf();

    // Auto-load first readable book in reader selector
    const firstReadable = CATALOG.books.find((b) => b.has_json && (PORTAL_MODE === "all" || b.portal === PORTAL_MODE));
    if (firstReadable) {
      curBookKey = String(firstReadable.key);
      populateReaderSelectors();
      const params = new URLSearchParams(window.location.search);
      if (params.get("book")) {
        openBookInReader(params.get("book"), Number(params.get("ch") || 0), Number(params.get("les") || 0));
      }
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
