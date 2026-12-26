/* ==========================================================================
   Vedic Wisdom Institute — Interactive Google Stitch Design Preview Switcher
   Allows instant live switching across all 3 Google Stitch design systems
   on real gurukuladesam.org sample pages without touching production pages.
   ========================================================================== */
(function () {
  var THEMES = {
    opt1: {
      id: "opt1",
      label: "Option 1 · Luminous Sanctuary",
      short: "1 · Luminous Sanctuary",
      css: "./css/stitch-opt1-sanctuary.css",
      fonts: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap",
      dot: "#AE470E",
      desc: "Light Futuristic Editorial · Sunlit Sandstone & Temple Gold"
    },
    opt2: {
      id: "opt2",
      label: "Option 2 · Cosmic Observatory",
      short: "2 · Cosmic Observatory",
      css: "./css/stitch-opt2-observatory.css",
      fonts: "https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap",
      dot: "#E5A93C",
      desc: "Dark Futuristic Divine · Celestial Sanctum & Orbital Geometry"
    },
    opt3: {
      id: "opt3",
      label: "Option 3 · Neo-Vedic Academy",
      short: "3 · Neo-Vedic Academy",
      css: "./css/stitch-opt3-academy.css",
      fonts: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&display=swap",
      dot: "#D4A13E",
      desc: "Hybrid Architectural Bento · Ceremonial Dark Hero + Ivory Study Spaces"
    },
    current: {
      id: "current",
      label: "Current Live Site",
      short: "Current Site",
      css: null,
      fonts: null,
      dot: "#64748B",
      desc: "Original v7.0 Editorial Baseline"
    }
  };

  var PAGES = [
    { file: "index.html", label: "Home" },
    { file: "courses.html", label: "40 Courses" },
    { file: "levels.html", label: "7 Levels" },
    { file: "books.html", label: "65 Books" },
    { file: "student.html", label: "Student Hub" }
  ];

  function getActiveTheme() {
    var qs = new URLSearchParams(location.search).get("theme");
    if (qs && THEMES[qs]) return qs;
    try {
      var saved = localStorage.getItem("vwa_stitch_preview_theme");
      if (saved && THEMES[saved]) return saved;
    } catch (e) {}
    return "opt1";
  }

  function applyTheme(id) {
    var t = THEMES[id] || THEMES.opt1;
    try { localStorage.setItem("vwa_stitch_preview_theme", t.id); } catch (e) {}

    var link = document.getElementById("stitchThemeCss");
    if (!link) {
      link = document.createElement("link");
      link.id = "stitchThemeCss";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    if (t.css) {
      link.href = t.css + "?v=1";
      link.disabled = false;
    } else {
      link.disabled = true;
    }

    var fontLink = document.getElementById("stitchThemeFonts");
    if (t.fonts) {
      if (!fontLink) {
        fontLink = document.createElement("link");
        fontLink.id = "stitchThemeFonts";
        fontLink.rel = "stylesheet";
        document.head.appendChild(fontLink);
      }
      fontLink.href = t.fonts;
    }

    document.documentElement.dataset.stitchTheme = t.id;

    // Update URL query param cleanly without reload
    try {
      var url = new URL(location.href);
      url.searchParams.set("theme", t.id);
      history.replaceState(null, "", url.toString());
    } catch (e) {}

    document.querySelectorAll("[data-preview-theme]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-preview-theme") === t.id);
    });
    var descEl = document.getElementById("stitchDockDesc");
    if (descEl) descEl.textContent = t.desc;

    // Sync page switcher links with active theme
    document.querySelectorAll("[data-preview-page]").forEach(function (a) {
      var f = a.getAttribute("data-preview-page");
      a.href = "./" + f + "?theme=" + encodeURIComponent(t.id);
    });
  }

  // Apply immediately before paint
  var initialTheme = getActiveTheme();
  applyTheme(initialTheme);

  function mountDock() {
    var curFile = (location.pathname.split("/").pop() || "index.html");
    var style = document.createElement("style");
    style.textContent = [
      "#stitchPreviewDock{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99999;display:flex;flex-direction:column;gap:8px;max-width:calc(100vw - 24px);background:rgba(13,17,28,0.94);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:#F8FAFC;border:1px solid rgba(229,169,60,0.45);border-radius:18px;padding:10px 14px;box-shadow:0 20px 50px rgba(0,0,0,0.45);font-family:system-ui,-apple-system,sans-serif;font-size:12px;}",
      "#stitchPreviewDock.minimized .sd-body{display:none;}",
      ".sd-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:center;}",
      ".sd-tag{font-size:10px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#E5A93C;margin-right:4px;white-space:nowrap;}",
      ".sd-btn{border:1px solid rgba(255,255,255,0.16);background:rgba(255,255,255,0.06);color:#E2E8F0;padding:5px 11px;border-radius:999px;font-size:11.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none;transition:all 0.14s ease;white-space:nowrap;}",
      ".sd-btn:hover{border-color:#E5A93C;color:#FFFFFF;}",
      ".sd-btn.active{background:#E5A93C;color:#0A0C14;border-color:#E5A93C;font-weight:700;}",
      ".sd-dot{width:7px;height:7px;border-radius:50%;display:inline-block;}",
      ".sd-sep{width:1px;height:16px;background:rgba(255,255,255,0.16);margin:0 4px;}",
      ".sd-desc{font-size:11px;color:#94A3B8;text-align:center;}",
      "body.vwa-site{padding-bottom:96px;}"
    ].join("");
    document.head.appendChild(style);

    var dock = document.createElement("div");
    dock.id = "stitchPreviewDock";
    dock.className = "no-print";

    var themeBtns = Object.keys(THEMES).map(function (k) {
      var t = THEMES[k];
      return '<button type="button" class="sd-btn' + (k === initialTheme ? " active" : "") + '" data-preview-theme="' + k + '"><span class="sd-dot" style="background:' + t.dot + ';"></span>' + t.short + '</button>';
    }).join("");

    var pageBtns = PAGES.map(function (p) {
      var isAct = curFile === p.file || (curFile === "" && p.file === "index.html");
      return '<a class="sd-btn' + (isAct ? " active" : "") + '" data-preview-page="' + p.file + '" href="./' + p.file + '?theme=' + encodeURIComponent(initialTheme) + '">' + p.label + '</a>';
    }).join("");

    dock.innerHTML =
      '<div class="sd-row">' +
        '<span class="sd-tag">Google Stitch Preview</span>' +
        themeBtns +
        '<button type="button" class="sd-btn" id="sdToggleBtn" title="Minimize/Expand">▾</button>' +
      '</div>' +
      '<div class="sd-body">' +
        '<div class="sd-row" style="margin-top:2px;">' +
          '<span class="sd-tag" style="color:#94A3B8;">Sample Pages</span>' +
          pageBtns +
        '</div>' +
        '<div id="stitchDockDesc" class="sd-desc" style="margin-top:4px;">' + THEMES[initialTheme].desc + '</div>' +
      '</div>';

    document.body.appendChild(dock);

    dock.querySelectorAll("[data-preview-theme]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.getAttribute("data-preview-theme"));
      });
    });

    var toggleBtn = document.getElementById("sdToggleBtn");
    toggleBtn.addEventListener("click", function () {
      dock.classList.toggle("minimized");
      toggleBtn.textContent = dock.classList.contains("minimized") ? "▴" : "▾";
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountDock);
  } else {
    mountDock();
  }
})();
