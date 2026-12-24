/* Vedic Wisdom Academy — Lightweight Editorial Page Interactions (v4.0) */
(function () {
  "use strict";

  const PLAN_KEY = "vwa_custom_plans_v4";
  const ENROLL_KEY = "vwa_enrollments_v4";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* 1. Mobile Navigation Drawer */
  function initMobileNav() {
    const btn = document.getElementById("vwaMenuBtn");
    const drawer = document.getElementById("vwaMobileDrawer");
    if (!btn || !drawer) return;
    btn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      btn.setAttribute("aria-expanded", String(open));
    });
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

  /* 3. Books Directory Live Filtering & Search (/books/) */
  function initBooksCatalog() {
    const grid = document.getElementById("vwaCatalogGrid");
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll(".vwa-book-card"));
    const pills = Array.from(document.querySelectorAll("[data-book-filter]"));
    const search = document.getElementById("vwaCatalogSearch");
    const countEl = document.getElementById("vwaCatalogCount");

    let activeFilter = "all";
    let query = "";

    function apply() {
      let shown = 0;
      cards.forEach((c) => {
        const tiers = (c.dataset.filterTags || "").split(",");
        const text = (c.dataset.searchText || "").toLowerCase();
        const matchFilter = activeFilter === "all" || tiers.includes(activeFilter);
        const matchQuery = !query || text.includes(query);
        const ok = matchFilter && matchQuery;
        c.style.display = ok ? "" : "none";
        if (ok) shown++;
      });
      if (countEl) countEl.textContent = `Showing ${shown} of ${cards.length} books`;
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("filter")) {
      activeFilter = params.get("filter");
      pills.forEach((p) => p.classList.toggle("active", p.dataset.bookFilter === activeFilter));
    }

    pills.forEach((p) => {
      p.addEventListener("click", () => {
        activeFilter = p.dataset.bookFilter;
        pills.forEach((x) => x.classList.toggle("active", x === p));
        apply();
      });
    });
    if (search) {
      search.addEventListener("input", () => {
        query = search.value.trim().toLowerCase();
        apply();
      });
    }
    apply();
  }

  /* 4. Custom Study Plan Builder (/study-plan/) */
  async function initStudyPlanner() {
    const root = document.getElementById("vwaStudyPlanApp");
    if (!root) return;

    const base = window.VWA_ROOT || "..";
    let academy = null, catalog = null;
    try {
      const [aRes, cRes] = await Promise.all([
        fetch(`${base}/data/academy_levels.json?v=4.0`),
        fetch(`${base}/data/catalog.json?v=4.0`),
      ]);
      academy = await aRes.json();
      catalog = await cRes.json();
    } catch {
      root.innerHTML = `<div class="vwa-card">Unable to load curriculum data. Please refresh.</div>`;
      return;
    }

    const bookMap = {};
    (catalog.books || []).forEach((b) => { bookMap[String(b.key)] = b; });

    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(PLAN_KEY) || "{}"); } catch {}

    const params = new URLSearchParams(window.location.search);
    let levelNum = Number(params.get("level") || saved.level || 1);
    levelNum = Math.max(1, Math.min(7, levelNum));

    function render() {
      const lvl = academy.levels.find((l) => l.level === levelNum) || academy.levels[0];
      const mandatorySet = new Set(lvl.mandatory_books.map(String));
      const defaultElec = saved.level === lvl.level && Array.isArray(saved.electives)
        ? saved.electives
        : lvl.elective_books.slice(0, 2);
      const chosenSet = new Set(defaultElec.map(String));

      const countTotals = (pickedKeys) => {
        const allKeys = [...mandatorySet, ...pickedKeys];
        const lessons = allKeys.reduce((acc, k) => acc + ((bookMap[k] && bookMap[k].lessons) || 0), 0);
        return { books: allKeys.length, lessons };
      };
      const totals = countTotals([...chosenSet]);

      root.innerHTML = `
        <div class="vwa-card" style="margin-bottom:28px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:20px;flex-wrap:wrap;">
            <div>
              <div class="vwa-eyebrow" style="margin-bottom:6px;">Step 1 • Choose Target Level</div>
              <h2 class="vwa-h3" style="margin:0;">Level ${lvl.level}: ${esc(lvl.rank_en)} — ${esc(lvl.color_name)} (${esc(lvl.duration_en)})</h2>
              <p style="margin:6px 0 0;color:var(--ink-2);font-size:0.92rem;">${esc(lvl.meaning_en)}</p>
            </div>
            <div style="min-width:280px;">
              <label for="vwaPlanLevelSel" style="display:block;font-size:0.78rem;font-weight:700;color:var(--ink-muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.06em;">Switch Level (1–7)</label>
              <select id="vwaPlanLevelSel" style="width:100%;padding:11px 14px;border-radius:10px;border:1px solid var(--border-strong);background:var(--bg);font-family:inherit;font-size:0.92rem;">
                ${academy.levels.map((l) => `<option value="${l.level}" ${l.level === lvl.level ? "selected" : ""}>Level ${l.level}: ${esc(l.rank_en)} (${esc(l.color_name)} • ${esc(l.duration_en)})</option>`).join("")}
              </select>
            </div>
          </div>
          <div id="vwaPlanSummaryBar" style="margin-top:20px;padding:16px 20px;border-radius:12px;background:var(--bg);border:1px solid var(--border);display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;">
            <div style="font-size:0.93rem;">
              <strong>Your Custom Plan:</strong> ${lvl.mandatory_books.length} Mandatory Core + <span id="vwaElecCount">${chosenSet.size}</span> Electives = <strong id="vwaTotalBooks">${totals.books} Books</strong> (<span id="vwaTotalLessons">${totals.lessons}</span> lessons)
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" id="vwaSaveCustomPlan" class="vwa-btn vwa-btn-primary vwa-btn-sm">Save Custom Study Plan</button>
              <a href="${base}/enroll/?level=${lvl.level}" class="vwa-btn vwa-btn-outline vwa-btn-sm">Proceed to Free Enrollment</a>
            </div>
          </div>
          <div id="vwaPlanSavedToast"></div>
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
                    <div style="font-weight:700;font-size:0.95rem;">${esc(b.title_ta)} <span class="vwa-tag vwa-tag-core">Core</span></div>
                    <div style="font-size:0.82rem;color:var(--ink-2);margin-top:3px;">${esc(b.title_en || "")}</div>
                    <div style="margin-top:8px;font-size:0.8rem;">
                      <a href="${base}/books/${esc(b.slug || "")}/" style="color:var(--crimson);font-weight:600;text-decoration:none;">View Book Syllabus →</a>
                    </div>
                  </div>
                </div>`;
            }).join("")}
          </div>
        </div>

        <div>
          <div class="vwa-eyebrow" style="margin-bottom:6px;">Step 3 • Choose Your Family's Electives</div>
          <h3 class="vwa-h3">Recommended for Level ${lvl.level}, Plus Full 31-Book Open Library</h3>
          <p style="margin:0 0 14px;color:var(--ink-2);font-size:0.92rem;">Select any additional books based on your child's age, curiosity, and family priorities.</p>
          <div class="vwa-plan-grid">
            ${[
              ...lvl.elective_books.map((k) => ({ key: String(k), rec: true })),
              ...(catalog.books || []).map((b) => ({ key: String(b.key), rec: false })).filter((x) => !mandatorySet.has(x.key) && !lvl.elective_books.map(String).includes(x.key)),
            ].map((item) => {
              const b = bookMap[item.key];
              if (!b || mandatorySet.has(item.key)) return "";
              const checked = chosenSet.has(item.key);
              return `
                <label class="vwa-plan-item ${checked ? "checked" : ""}">
                  <input type="checkbox" class="vwa-elec-input" value="${esc(item.key)}" ${checked ? "checked" : ""}>
                  <div>
                    <div style="font-weight:700;font-size:0.94rem;">${esc(b.title_ta)} ${item.rec ? `<span class="vwa-tag vwa-tag-rec">Recommended</span>` : ""}</div>
                    <div style="font-size:0.81rem;color:var(--ink-2);margin-top:3px;">${esc(b.title_en || "")}</div>
                  </div>
                </label>`;
            }).join("")}
          </div>
        </div>
      `;

      document.getElementById("vwaPlanLevelSel").addEventListener("change", (e) => {
        levelNum = Number(e.target.value || 1);
        render();
      });

      const updateSummary = () => {
        const picked = Array.from(root.querySelectorAll(".vwa-elec-input:checked")).map((i) => i.value);
        const t = countTotals(picked);
        document.getElementById("vwaElecCount").textContent = picked.length;
        document.getElementById("vwaTotalBooks").textContent = `${t.books} Books`;
        document.getElementById("vwaTotalLessons").textContent = t.lessons;
      };

      root.querySelectorAll(".vwa-elec-input").forEach((inp) => {
        inp.addEventListener("change", () => {
          inp.closest("label").classList.toggle("checked", inp.checked);
          updateSummary();
        });
      });

      document.getElementById("vwaSaveCustomPlan").addEventListener("click", () => {
        const picked = Array.from(root.querySelectorAll(".vwa-elec-input:checked")).map((i) => i.value);
        saved = { level: lvl.level, rank: lvl.rank_en, color: lvl.color_name, mandatory: lvl.mandatory_books, electives: picked, updatedAt: new Date().toISOString() };
        try { localStorage.setItem(PLAN_KEY, JSON.stringify(saved)); } catch {}
        document.getElementById("vwaPlanSavedToast").innerHTML =
          `<div class="vwa-toast">Saved your Custom Study Plan for Level ${lvl.level} (${esc(lvl.rank_en)}): ${lvl.mandatory_books.length} Mandatory Core + ${picked.length} Electives.</div>`;
      });
    }

    render();
  }

  /* 5. Open Free Enrollment Form (/enroll/) */
  function initEnrollmentForm() {
    const form = document.getElementById("vwaFreeEnrollForm");
    if (!form) return;
    const params = new URLSearchParams(window.location.search);
    const lvlSel = document.getElementById("vwaEnrLevel");
    if (lvlSel && params.get("level")) lvlSel.value = params.get("level");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("vwaEnrName").value || "").trim();
      const email = (document.getElementById("vwaEnrEmail").value || "").trim();
      const level = (document.getElementById("vwaEnrLevel").value || "1");
      const lang = (document.getElementById("vwaEnrLang").value || "Tamil");
      const tz = (document.getElementById("vwaEnrTz").value || "Americas");
      try {
        const list = JSON.parse(localStorage.getItem(ENROLL_KEY) || "[]");
        list.push({ name, email, level, lang, tz, enrolledAt: new Date().toISOString() });
        localStorage.setItem(ENROLL_KEY, JSON.stringify(list));
      } catch {}
      const toast = document.getElementById("vwaEnrollResult");
      if (toast) {
        toast.innerHTML = `<div class="vwa-toast">Welcome, ${esc(name || "Seeker")}! You are enrolled freely at Level ${esc(level)} (${esc(lang)} • ${esc(tz)}). Start reading any of the 31 open books or customize your Study Plan immediately.</div>`;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initMobileNav();
    initVideoPosters();
    initBooksCatalog();
    initStudyPlanner();
    initEnrollmentForm();
  });
})();
