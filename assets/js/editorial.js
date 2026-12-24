/* Vedic Wisdom Academy — Lightweight Editorial Page Interactions (v4.1) */
(function () {
  "use strict";

  const PLAN_KEY = "vwa_custom_plans_v4";
  const ENROLL_KEY = "vwa_enrollments_v4";
  const LMS_KEY = "gkd_univ_lms_v2";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadPlanStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(PLAN_KEY) || "{}");
      if (raw && typeof raw === "object" && !raw.byStudent) {
        // Migrate legacy single-object plan cleanly
        const byStudent = {};
        if (raw.level) {
          byStudent["default"] = { [String(raw.level)]: raw };
        }
        return { byStudent };
      }
      return raw && raw.byStudent ? raw : { byStudent: {} };
    } catch {
      return { byStudent: {} };
    }
  }

  function savePlanStore(store) {
    try { localStorage.setItem(PLAN_KEY, JSON.stringify(store)); } catch {}
  }

  function getLmsStudents() {
    try {
      const lms = JSON.parse(localStorage.getItem(LMS_KEY) || "{}");
      const list = Array.isArray(lms.students) ? lms.students : [];
      if (list.length) return { students: list, activeId: lms.activeStudentId || list[0].id };
    } catch {}
    return {
      students: [{ id: "default", name: "Primary Learner (Default)" }],
      activeId: "default",
    };
  }

  /* 1. Mobile Navigation Drawer (with Escape & Desktop Resize cleanup) */
  function initMobileNav() {
    const btn = document.getElementById("vwaMenuBtn");
    const drawer = document.getElementById("vwaMobileDrawer");
    if (!btn || !drawer) return;
    const close = () => {
      drawer.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    };
    btn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 880) close(); });
  }

  /* 1B. Interactive "Which Level Fits Your Child?" Placement Finder (/levels/) */
  function initLevelFinder() {
    const box = document.getElementById("vwaLevelFinder");
    if (!box) return;
    const base = window.VWA_ROOT || "..";
    const out = document.getElementById("vwaFinderOut");
    const map = {
      "5-8": {
        lvl: 1,
        slug: "level-1-seeker",
        title: "Recommended: Level 1 — Vedic Wisdom Seeker (Brown • 6 Months • 1.5–2 hrs/wk)",
        desc: "Starts with warm illustrated stories, daily gratitude habits, respect for parents, and gentle Tamil/English vocabulary—zero exam stress.",
      },
      "9-12": {
        lvl: 2,
        slug: "level-2-disciple",
        title: "Recommended: Level 2 — Vedic Wisdom Disciple (Blue • 1 Year • 2 hrs/wk)",
        desc: "Ideal for pre-teens ready for Karma accountability, understanding natural impulses (Gunaviyal), and choosing fun electives like Andaviyal or Bhakthiyiyal.",
      },
      "13-17": {
        lvl: 3,
        slug: "level-3-apprentice",
        title: "Recommended: Level 3 — Apprentice (Green • 2 Yrs) or Level 4 — Practitioner (Gold • 3 Yrs)",
        desc: "Built for teens navigating digital distractions: Sanatana Dharma, Guru & Pathi Bhakti, ethical leadership (Poruliyal), and unshakeable discernment (Meiyiyal).",
      },
      "adult": {
        lvl: 5,
        slug: "level-5-master",
        title: "Recommended: Level 5 — Master (Indigo • 4 Yrs) or Self-Paced Start at Level 3",
        desc: "Adults seeking deep scriptural rigor can enter Principal Upanishads, Patanjali Iyamam–Niyamam Yoga, complete Itihasas, and Shastras directly.",
      },
    };
    const show = (key) => {
      const rec = map[key] || map["5-8"];
      box.querySelectorAll("[data-age-pick]").forEach((b) => b.classList.toggle("active", b.dataset.agePick === key));
      if (out) {
        out.innerHTML = `
          <div style="flex:1;min-width:240px;">
            <strong style="display:block;color:var(--ink);margin-bottom:4px;">${esc(rec.title)}</strong>
            <span style="font-size:0.88rem;color:var(--ink-2);">${esc(rec.desc)}</span>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a class="vwa-btn vwa-btn-primary vwa-btn-sm" href="${base}/levels/${rec.slug}/">Open Level ${rec.lvl} →</a>
            <a class="vwa-btn vwa-btn-outline vwa-btn-sm" href="${base}/study-plan/?level=${rec.lvl}">Customize Plan</a>
          </div>`;
      }
    };
    box.querySelectorAll("[data-age-pick]").forEach((btn) => btn.addEventListener("click", () => show(btn.dataset.agePick)));
    show("5-8");
  }

  /* 2. Click-to-Play Classroom Video Poster */
  function initVideoPosters() {
    document.querySelectorAll("[data-vwa-embed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const url = btn.dataset.vwaEmbed;
        const box = btn.closest(".vwa-video-frame");
        if (box && url) {
          box.innerHTML = `<iframe src="${esc(url)}" allow="autoplay; fullscreen" allowfullscreen title="Vedic Wisdom Academy Sample Classroom"></iframe>`;
        }
      });
    });
  }

  /* 3. Books Directory Two-Facet Combinable Filtering & Empty State (/books/) */
  function initBooksCatalog() {
    const grid = document.getElementById("vwaCatalogGrid");
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll(".vwa-book-card"));
    const pills = Array.from(document.querySelectorAll("[data-book-filter]"));
    const levelSel = document.getElementById("vwaCatalogLevel");
    const search = document.getElementById("vwaCatalogSearch");
    const countEl = document.getElementById("vwaCatalogCount");
    const emptyEl = document.getElementById("vwaCatalogEmpty");
    const resetBtn = document.getElementById("vwaCatalogResetBtn");

    let activeTier = "all";
    let activeLevel = "all";
    let query = "";

    function apply() {
      let shown = 0;
      cards.forEach((c) => {
        const tags = (c.dataset.filterTags || "").split(",");
        const text = (c.dataset.searchText || "").toLowerCase();
        const okTier = activeTier === "all" || tags.includes(activeTier);
        const okLevel = activeLevel === "all" || tags.includes(activeLevel);
        const okQuery = !query || text.includes(query);
        const ok = okTier && okLevel && okQuery;
        c.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
      if (countEl) countEl.textContent = `Showing ${shown} of ${cards.length} books`;
      if (emptyEl) emptyEl.style.display = shown === 0 ? "block" : "none";
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("filter")) {
      activeTier = params.get("filter");
      pills.forEach((p) => p.classList.toggle("active", p.dataset.bookFilter === activeTier));
    }
    if (params.get("level") && levelSel) {
      activeLevel = `level-${params.get("level")}`;
      levelSel.value = activeLevel;
    }

    pills.forEach((p) => {
      p.addEventListener("click", () => {
        activeTier = p.dataset.bookFilter;
        pills.forEach((x) => x.classList.toggle("active", x === p));
        apply();
      });
    });
    if (levelSel) {
      levelSel.addEventListener("change", () => {
        activeLevel = levelSel.value || "all";
        apply();
      });
    }
    if (search) {
      search.addEventListener("input", () => {
        query = search.value.trim().toLowerCase();
        apply();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        activeTier = "all";
        activeLevel = "all";
        query = "";
        pills.forEach((p) => p.classList.toggle("active", p.dataset.bookFilter === "all"));
        if (levelSel) levelSel.value = "all";
        if (search) search.value = "";
        apply();
      });
    }
    apply();
  }

  /* 3B. Dedicated Book Page Controls: Add/Remove from Study Plan + Expand/Collapse Syllabus */
  function initBookPageControls() {
    const toggleAllBtn = document.getElementById("vwaToggleSyllabusBtn");
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener("click", () => {
        const items = Array.from(document.querySelectorAll(".vwa-syllabus details.vwa-ch-acc"));
        const anyClosed = items.some((d) => !d.open);
        items.forEach((d) => { d.open = anyClosed; });
        toggleAllBtn.textContent = anyClosed ? "Collapse All Chapters" : "Expand All Chapters";
      });
    }

    const addBtn = document.getElementById("vwaBookPlanBtn");
    if (addBtn) {
      const key = String(addBtn.dataset.planBook || "");
      const lvl = String(addBtn.dataset.planLevel || "1");
      const { activeId } = getLmsStudents();

      const isSaved = () => {
        const st = loadPlanStore();
        const rec = st.byStudent[activeId] && st.byStudent[activeId][lvl];
        return Boolean(rec && Array.isArray(rec.electives) && rec.electives.map(String).includes(key));
      };
      const syncBtn = () => {
        if (isSaved()) {
          addBtn.textContent = "✓ Saved in My Study Plan";
          addBtn.style.borderColor = "var(--emerald)";
          addBtn.style.color = "var(--emerald)";
        } else {
          addBtn.textContent = "+ Add to My Study Plan";
          addBtn.style.borderColor = "";
          addBtn.style.color = "";
        }
      };
      addBtn.addEventListener("click", () => {
        const st = loadPlanStore();
        st.byStudent[activeId] = st.byStudent[activeId] || {};
        const rec = st.byStudent[activeId][lvl] || { level: Number(lvl), electives: [], updatedAt: "" };
        const set = new Set((rec.electives || []).map(String));
        if (set.has(key)) set.delete(key);
        else set.add(key);
        rec.electives = [...set];
        rec.updatedAt = new Date().toISOString();
        st.byStudent[activeId][lvl] = rec;
        savePlanStore(st);
        syncBtn();
      });
      syncBtn();
    }
  }

  /* 4. Multi-Child, Per-Level Custom Study Plan Builder with Adhikara Guardrails + Print/Share (/study-plan/) */
  async function initStudyPlanner() {
    const root = document.getElementById("vwaStudyPlanApp");
    if (!root) return;

    const base = window.VWA_ROOT || "..";
    let academy = null, catalog = null;
    try {
      const [aRes, cRes] = await Promise.all([
        fetch(`${base}/data/academy_levels.json?v=4.1`),
        fetch(`${base}/data/catalog.json?v=4.1`),
      ]);
      academy = await aRes.json();
      catalog = await cRes.json();
    } catch {
      root.innerHTML = `<div class="vwa-card">Unable to load curriculum data. Please refresh.</div>`;
      return;
    }

    const bookMap = {};
    (catalog.books || []).forEach((b) => { bookMap[String(b.key)] = b; });

    const lmsInfo = getLmsStudents();
    let currentStudentId = lmsInfo.activeId;
    const params = new URLSearchParams(window.location.search);
    let levelNum = Math.max(1, Math.min(7, Number(params.get("level") || 1)));
    const addBookParam = params.get("addBook");
    const sharedElecParam = params.get("elec");

    function getCurrentElectives(lvl) {
      const st = loadPlanStore();
      const rec = st.byStudent[currentStudentId] && st.byStudent[currentStudentId][String(lvl.level)];
      let list = rec && Array.isArray(rec.electives) ? rec.electives.map(String) : lvl.elective_books.slice(0, 2).map(String);
      if (sharedElecParam && Number(params.get("level") || 0) === lvl.level) {
        list = sharedElecParam.split(",").map((x) => x.trim()).filter(Boolean);
      }
      if (addBookParam && bookMap[String(addBookParam)] && !lvl.mandatory_books.map(String).includes(String(addBookParam))) {
        if (!list.includes(String(addBookParam))) list.push(String(addBookParam));
      }
      return list;
    }

    function render() {
      const lvl = academy.levels.find((l) => l.level === levelNum) || academy.levels[0];
      const mandatorySet = new Set(lvl.mandatory_books.map(String));
      const chosenSet = new Set(getCurrentElectives(lvl).filter((k) => !mandatorySet.has(k)));
      const recSet = new Set(lvl.elective_books.map(String));

      const countTotals = (pickedKeys) => {
        const allKeys = [...mandatorySet, ...pickedKeys];
        const lessons = allKeys.reduce((acc, k) => acc + ((bookMap[k] && bookMap[k].lessons) || 0), 0);
        const stretch = pickedKeys.filter((k) => bookMap[k] && (bookMap[k].primary_level || 1) > lvl.level + 1);
        return { books: allKeys.length, lessons, stretch };
      };
      const totals = countTotals([...chosenSet]);
      const studentOpts = lmsInfo.students.map((s) =>
        `<option value="${esc(s.id)}" ${s.id === currentStudentId ? "selected" : ""}>${esc(s.name)}</option>`
      ).join("");

      const renderElectiveCheckbox = (k, isRec) => {
        const b = bookMap[String(k)];
        if (!b || mandatorySet.has(String(k))) return "";
        const checked = chosenSet.has(String(k));
        const bLvl = b.primary_level || 1;
        const isStretch = bLvl > lvl.level + 1;
        return `
          <label class="vwa-plan-item ${checked ? "checked" : ""}">
            <input type="checkbox" class="vwa-elec-input" value="${esc(k)}" ${checked ? "checked" : ""}>
            <div style="flex:1;">
              <div style="font-weight:700;font-size:0.93rem;">
                ${esc(b.title_ta)}
                <span class="vwa-tag" style="background:var(--bg-soft);color:var(--ink-2);">L${bLvl}</span>
                ${isRec ? `<span class="vwa-tag vwa-tag-rec">Recommended</span>` : ""}
                ${isStretch ? `<span class="vwa-tag vwa-tag-stretch">Advanced</span>` : ""}
              </div>
              <div style="font-size:0.81rem;color:var(--ink-2);margin-top:3px;">${esc((b.title_en || "").split("—")[0].trim())}</div>
              <div style="margin-top:6px;font-size:0.78rem;">
                <a href="${base}/books/${esc(b.slug || "")}/" style="color:var(--crimson);font-weight:600;text-decoration:none;">Syllabus →</a>
              </div>
            </div>
          </label>`;
      };

      const otherBooks = (catalog.books || [])
        .map((b) => String(b.key))
        .filter((k) => !mandatorySet.has(k) && !recSet.has(k));

      root.innerHTML = `
        <div class="vwa-card" style="margin-bottom:28px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:18px;flex-wrap:wrap;">
            <div>
              <div class="vwa-eyebrow" style="margin-bottom:6px;">Step 1 • Select Learner &amp; Level</div>
              <h2 class="vwa-h3" style="margin:0;">Level ${lvl.level}: ${esc(lvl.rank_en)} — ${esc(lvl.color_name)} (${esc(lvl.duration_en)})</h2>
              <p style="margin:6px 0 0;color:var(--ink-2);font-size:0.9rem;">${esc(lvl.age_band || "")} • ${esc(lvl.weekly_hours || "")} • ${esc(lvl.kali_path || "")}</p>
            </div>
            <div style="display:flex;gap:12px;flex-wrap:wrap;" class="no-print">
              <div style="min-width:190px;">
                <label for="vwaPlanStudentSel" style="display:block;font-size:0.74rem;font-weight:700;color:var(--ink-muted);margin-bottom:5px;text-transform:uppercase;letter-spacing:0.06em;">Learner Profile</label>
                <select id="vwaPlanStudentSel" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--border-strong);background:var(--bg);font-family:inherit;font-size:0.88rem;">${studentOpts}</select>
              </div>
              <div style="min-width:255px;">
                <label for="vwaPlanLevelSel" style="display:block;font-size:0.74rem;font-weight:700;color:var(--ink-muted);margin-bottom:5px;text-transform:uppercase;letter-spacing:0.06em;">Target Level (1–7)</label>
                <select id="vwaPlanLevelSel" style="width:100%;padding:10px 12px;border-radius:10px;border:1px solid var(--border-strong);background:var(--bg);font-family:inherit;font-size:0.88rem;">
                  ${academy.levels.map((l) => `<option value="${l.level}" ${l.level === lvl.level ? "selected" : ""}>Level ${l.level}: ${esc(l.rank_en)} (${esc(l.color_name)} • ${esc(l.duration_en)})</option>`).join("")}
                </select>
              </div>
            </div>
          </div>

          <div id="vwaPlanSummaryBar" style="margin-top:20px;padding:16px 20px;border-radius:12px;background:var(--bg);border:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
            <div style="font-size:0.93rem;">
              <strong>Custom Plan:</strong> ${lvl.mandatory_books.length} Mandatory Core + <span id="vwaElecCount">${chosenSet.size}</span> Electives = <strong id="vwaTotalBooks">${totals.books} Books</strong> (<span id="vwaTotalLessons">${totals.lessons}</span> lessons)
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;" class="no-print">
              <button type="button" id="vwaSaveCustomPlan" class="vwa-btn vwa-btn-primary vwa-btn-sm">Save Study Plan</button>
              <button type="button" id="vwaCopyPlanLink" class="vwa-btn vwa-btn-outline vwa-btn-sm">Copy Share Link</button>
              <button type="button" id="vwaPrintPlanBtn" class="vwa-btn vwa-btn-outline vwa-btn-sm">Print Plan</button>
            </div>
          </div>
          <div id="vwaAdhikaraWarn" style="${totals.stretch.length ? "" : "display:none;"}">
            <div class="vwa-adhikara-note">
              <strong>Adhikāra Guidance (Gentle Prerequisite Note):</strong> You selected ${totals.stretch.length} book(s) from a higher tier (Levels ${lvl.level + 2}+). Young learners are welcome to explore them with parent or Guru guidance, while focusing first on Level ${lvl.level} Mandatory Core texts.
            </div>
          </div>
          <div id="vwaPlanSavedToast" aria-live="polite"></div>
        </div>

        <div style="margin-bottom:36px;">
          <div class="vwa-eyebrow" style="margin-bottom:6px;">Step 2 • Mandatory Core (Included Automatically)</div>
          <h3 class="vwa-h3">Essential Books for Level ${lvl.level}</h3>
          <div class="vwa-plan-grid">
            ${lvl.mandatory_books.map((k) => {
              const b = bookMap[String(k)];
              if (!b) return "";
              return `
                <div class="vwa-plan-item mandatory">
                  <input type="checkbox" checked disabled>
                  <div>
                    <div style="font-weight:700;font-size:0.94rem;">${esc(b.title_ta)} <span class="vwa-tag vwa-tag-core">Core</span></div>
                    <div style="font-size:0.81rem;color:var(--ink-2);margin-top:3px;">${esc((b.title_en || "").split("—")[0].trim())}</div>
                    <div style="margin-top:6px;font-size:0.79rem;">
                      <a href="${base}/books/${esc(b.slug || "")}/" style="color:var(--crimson);font-weight:600;text-decoration:none;">Syllabus →</a>
                    </div>
                  </div>
                </div>`;
            }).join("")}
          </div>
        </div>

        <div style="margin-bottom:28px;">
          <div class="vwa-eyebrow" style="margin-bottom:6px;">Step 3 • Recommended Electives for Level ${lvl.level}</div>
          <h3 class="vwa-h3">Curated Electives Matching This Stage</h3>
          <div class="vwa-plan-grid">
            ${lvl.elective_books.map((k) => renderElectiveCheckbox(k, true)).join("")}
          </div>
        </div>

        <details class="vwa-ch-acc no-print">
          <summary>
            <div>
              <span class="vwa-ch-num">Optional • Full Open Library (${otherBooks.length} Additional Books)</span>
              <div class="vwa-ch-title">Explore Additional Books from Other Levels (Parent-Guided)</div>
            </div>
            <span style="font-size:0.82rem;color:var(--ink-muted);">Expand ▾</span>
          </summary>
          <div class="vwa-ch-body">
            <p class="vwa-ch-intro">Every book in Vedic Wisdom Academy is open to browse. Higher-level monographs are tagged with their primary level so families maintain proper progression (Adhikāra).</p>
            <div class="vwa-plan-grid">
              ${otherBooks.map((k) => renderElectiveCheckbox(k, false)).join("")}
            </div>
          </div>
        </details>
      `;

      const persistCurrent = () => {
        const picked = Array.from(root.querySelectorAll(".vwa-elec-input:checked")).map((i) => i.value);
        const st = loadPlanStore();
        st.byStudent[currentStudentId] = st.byStudent[currentStudentId] || {};
        st.byStudent[currentStudentId][String(lvl.level)] = {
          level: lvl.level,
          rank: lvl.rank_en,
          color: lvl.color_name,
          mandatory: lvl.mandatory_books,
          electives: picked,
          updatedAt: new Date().toISOString(),
        };
        savePlanStore(st);
        return picked;
      };

      document.getElementById("vwaPlanLevelSel").addEventListener("change", (e) => {
        persistCurrent();
        levelNum = Number(e.target.value || 1);
        render();
      });
      document.getElementById("vwaPlanStudentSel").addEventListener("change", (e) => {
        persistCurrent();
        currentStudentId = e.target.value || "default";
        render();
      });

      const updateSummary = () => {
        const picked = Array.from(root.querySelectorAll(".vwa-elec-input:checked")).map((i) => i.value);
        const t = countTotals(picked);
        document.getElementById("vwaElecCount").textContent = picked.length;
        document.getElementById("vwaTotalBooks").textContent = `${t.books} Books`;
        document.getElementById("vwaTotalLessons").textContent = t.lessons;
        const warn = document.getElementById("vwaAdhikaraWarn");
        if (warn) warn.style.display = t.stretch.length ? "" : "none";
      };

      root.querySelectorAll(".vwa-elec-input").forEach((inp) => {
        inp.addEventListener("change", () => {
          inp.closest("label").classList.toggle("checked", inp.checked);
          updateSummary();
        });
      });

      document.getElementById("vwaSaveCustomPlan").addEventListener("click", () => {
        const picked = persistCurrent();
        document.getElementById("vwaPlanSavedToast").innerHTML =
          `<div class="vwa-toast">✓ Saved Study Plan for Level ${lvl.level} (${esc(lvl.rank_en)}): ${lvl.mandatory_books.length} Mandatory Core + ${picked.length} Electives. <a href="${base}/enroll/?level=${lvl.level}" style="color:var(--crimson);margin-left:8px;">Open Free Enrollment →</a></div>`;
      });

      document.getElementById("vwaPrintPlanBtn").addEventListener("click", () => window.print());

      document.getElementById("vwaCopyPlanLink").addEventListener("click", () => {
        const picked = persistCurrent();
        const url = `${window.location.origin}${window.location.pathname}?level=${lvl.level}&elec=${encodeURIComponent(picked.join(","))}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(() => {});
        }
        document.getElementById("vwaPlanSavedToast").innerHTML =
          `<div class="vwa-toast">🔗 Shareable Study Plan link copied! <code style="font-size:0.8em;word-break:break-all;">${esc(url)}</code></div>`;
      });
    }

    render();
  }

  /* 5. Open Free Enrollment Form (/enroll/) — Syncs into Student LMS + Clear Next Steps */
  function initEnrollmentForm() {
    const form = document.getElementById("vwaFreeEnrollForm");
    if (!form) return;
    const base = window.VWA_ROOT || "..";
    const params = new URLSearchParams(window.location.search);
    const lvlSel = document.getElementById("vwaEnrLevel");
    if (lvlSel && params.get("level")) lvlSel.value = params.get("level");
    const levelSlugs = {
      "1": "level-1-seeker", "2": "level-2-disciple", "3": "level-3-apprentice",
      "4": "level-4-practitioner", "5": "level-5-master", "6": "level-6-scholar", "7": "level-7-fellow",
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("vwaEnrName").value || "").trim();
      const email = (document.getElementById("vwaEnrEmail").value || "").trim();
      const level = (document.getElementById("vwaEnrLevel").value || "1");
      const lang = (document.getElementById("vwaEnrLang").value || "Tamil");
      const tz = (document.getElementById("vwaEnrTz").value || "Americas");
      const lvlText = lvlSel && lvlSel.options[lvlSel.selectedIndex] ? lvlSel.options[lvlSel.selectedIndex].text : `Level ${level}`;

      try {
        const list = JSON.parse(localStorage.getItem(ENROLL_KEY) || "[]");
        list.push({ name, email, level, lang, tz, enrolledAt: new Date().toISOString() });
        localStorage.setItem(ENROLL_KEY, JSON.stringify(list));
      } catch {}

      try {
        const lms = JSON.parse(localStorage.getItem(LMS_KEY) || '{"students":[]}');
        if (!Array.isArray(lms.students)) lms.students = [];
        const newId = "VWA-" + new Date().getFullYear() + "-" + String(1001 + lms.students.length);
        lms.students.push({
          id: newId,
          name: name || "Seeker",
          grade: lvlText,
          completed: {},
          assessments: [],
          notes: {},
          createdAt: new Date().toISOString().slice(0, 10),
        });
        lms.activeStudentId = newId;
        localStorage.setItem(LMS_KEY, JSON.stringify(lms));
      } catch {}

      const slug = levelSlugs[String(level)] || "level-1-seeker";
      const mailSubj = encodeURIComponent(`Vedic Wisdom Academy — Free Live Q&A Circle Request (${name || "Family"})`);
      const mailBody = encodeURIComponent(
        `Namaskaram Guru Kula Desam Team,\n\nPlease include our family in the Weekly Live Interactive Q&A Circle:\n- Student Name: ${name}\n- Starting Level: ${lvlText}\n- Language Track: ${lang}\n- Preferred Timezone: ${tz}\n- Parent Email: ${email || "(replied from this address)"}\n`
      );
      const toast = document.getElementById("vwaEnrollResult");
      if (toast) {
        toast.innerHTML = `
          <div class="vwa-toast" role="status">
            <div style="margin-bottom:10px;">
              🙏 Welcome, <strong>${esc(name || "Seeker")}</strong>! Your local learner profile is now active at <strong>Level ${esc(level)}</strong> (${esc(lang)} • ${esc(tz)}). You can add another sibling above anytime, or begin studying right now:
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:10px;">
              <a class="vwa-btn vwa-btn-primary vwa-btn-sm" href="${base}/levels/${slug}/">Open Level ${esc(level)} →</a>
              <a class="vwa-btn vwa-btn-outline vwa-btn-sm" href="${base}/study-plan/?level=${esc(level)}">Customize Study Plan</a>
              <a class="vwa-btn vwa-btn-outline vwa-btn-sm" href="${base}/my-learning/">Go to My Learning</a>
              <a class="vwa-btn vwa-btn-outline vwa-btn-sm" href="mailto:gurukuladesam@gmail.com?subject=${mailSubj}&body=${mailBody}">✉ Email Live Q&amp;A Request</a>
            </div>
          </div>`;
      }
      document.getElementById("vwaEnrName").value = "";
    });
  }

  /* 6. Classroom 1-on-1 Mentor Request Form (/classroom/) */
  function initMentorRequestForm() {
    const form = document.getElementById("vwaMentorReqForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("vwaMName").value || "").trim();
      const guide = (document.getElementById("vwaMGuide").value || "Teacher Lotus");
      const tz = (document.getElementById("vwaMTz").value || "Americas");
      const topic = (document.getElementById("vwaMTopic").value || "").trim();
      const subj = encodeURIComponent(`1-on-1 Mentor Guidance Request — ${name} (${guide})`);
      const body = encodeURIComponent(
        `Namaskaram,\n\nWe would like to request a 1-on-1 Guidance session:\n- Student / Parent: ${name}\n- Guide Requested: ${guide}\n- Timezone: ${tz}\n- Topic / Question: ${topic || "General habit & study guidance"}\n`
      );
      const out = document.getElementById("vwaMentorResult");
      if (out) {
        out.innerHTML = `<div class="vwa-toast" role="status">🙏 Request prepared for <strong>${esc(name)}</strong> with <strong>${esc(guide)}</strong> (${esc(tz)}). <a class="vwa-btn vwa-btn-primary vwa-btn-sm" style="margin-left:8px;" href="mailto:gurukuladesam@gmail.com?subject=${subj}&body=${body}">✉ Send 1-on-1 Request Email</a></div>`;
      }
    });
  }

  /* 7. Reader Font-Size (A- / A / A+) & Zen Focus Mode Controls (/reader/) */
  function initReaderErgonomics() {
    if (!document.body.classList.contains("vwa-workspace")) return;
    const SCALE_KEY = "vwa_reader_scale";
    let scale = Number(localStorage.getItem(SCALE_KEY) || "1") || 1;
    const applyScale = () => {
      scale = Math.max(0.85, Math.min(1.45, Math.round(scale * 100) / 100));
      document.body.style.setProperty("--vwa-reader-scale", String(scale));
      try { localStorage.setItem(SCALE_KEY, String(scale)); } catch {}
    };
    applyScale();
    const bind = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener("click", fn); };
    bind("vwaFontDec", () => { scale -= 0.1; applyScale(); });
    bind("vwaFontReset", () => { scale = 1.0; applyScale(); });
    bind("vwaFontInc", () => { scale += 0.1; applyScale(); });
    bind("vwaZenToggle", () => {
      const on = document.body.classList.toggle("vwa-zen");
      const btn = document.getElementById("vwaZenToggle");
      if (btn) btn.textContent = on ? "✕ Exit Focus Mode" : "🧘 Focus Mode";
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    initLevelFinder();
    initVideoPosters();
    initBooksCatalog();
    initBookPageControls();
    initStudyPlanner();
    initEnrollmentForm();
    initMentorRequestForm();
    initReaderErgonomics();
  });
})();
