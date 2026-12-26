/* ==========================================================================
   Guru Kula Desam — Vedic Wisdom Institute
   v8.0 Neo-Vedic Videos & Audio Sanctuary Engine (Google Drive + YouTube Dual Player)
   Powers:
     - /videos/ (#vwaVideosApp): Episode Series, Playlists, Full Episode Lists & Theater
     - /audio/  (#vwaAudioApp):  Devotional Songs, Chants, Podcasts & Drive Audio Vault
   ========================================================================== */
(function () {
  "use strict";

  const ROOT = (window.VWA_ROOT || "..").replace(/\/$/, "");
  const DATA_URL = `${ROOT}/data/media_vault.json?v=8.0`;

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

  function bi(en, ta) {
    return `<span class="t-en">${en}</span><span class="t-ta">${ta}</span>`;
  }

  function fmtDur(sec) {
    if (!sec || sec <= 0) return "";
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function fmtMins(mins) {
    if (!mins) return "";
    if (mins >= 60) {
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m ? `${h}h ${m}m` : `${h}h`;
    }
    return `${mins}m`;
  }

  function resolvePoster(p) {
    if (!p) return `${ROOT}/assets/logo.png`;
    if (p.startsWith("http")) return p;
    return `${ROOT}/${p.replace(/^\/+/, "")}`;
  }

  function channelBadge(key) {
    if (key === "gkd") return { en: "@guru-kula-desam", ta: "குரு குல தேசம்", color: "#B83814" };
    if (key === "karmicgenie") return { en: "@karmicgenie", ta: "கார்மிக் ஜீனி", color: "#6D28D9" };
    if (key === "influenzian") return { en: "@influenzian", ta: "இன்ஃப்ளூயன்சியன்", color: "#0F6E52" };
    return { en: "Google Drive", ta: "கூகுள் டிரைவ்", color: "#8A6214" };
  }

  /* ========================================================================
     1. VIDEOS PORTAL (/videos/)
     ======================================================================== */
  function initVideos(vault) {
    const mount = document.getElementById("vwaVideosApp");
    if (!mount) return;

    const playlists = (vault.playlists || []).filter((p) => p.in_videos);
    const driveVideoAlbums = vault.drive_video_albums || [];
    const statsEl = document.getElementById("vwaMediaHeroStats");
    if (statsEl && vault.stats) {
      statsEl.innerHTML = `
        <div><strong>${vault.stats.playlists}</strong>${bi("Series & Playlists", "தொடர்கள் & தொகுப்புகள்")}</div>
        <div><strong>${vault.stats.unique_videos.toLocaleString()}+</strong>${bi("Videos & Songs", "காணொளிகள் & பாடல்கள்")}</div>
        <div><strong>${vault.stats.channels}</strong>${bi("Official Channels", "அதிகாரப்பூர்வ அலைவரிசைகள்")}</div>
        <div><strong>${vault.stats.drive_master_videos + vault.stats.drive_master_audios}</strong>${bi("Google Drive Masters", "Google Drive காப்பகம்")}</div>
      `;
    }

    // Flatten all unique videos with playlist context for Full Directory view
    const allVideos = [];
    const seen = new Set();
    playlists.forEach((pl) => {
      (pl.items || []).forEach((it) => {
        if (seen.has(it.yt_id)) return;
        seen.add(it.yt_id);
        allVideos.push({
          ...it,
          channel: pl.channel,
          category: pl.category,
          cat_en: pl.cat_en,
          cat_ta: pl.cat_ta,
          playlist_id: pl.id,
          playlist_title: pl.title,
        });
      });
    });

    const state = {
      channel: "gkd", // Tamil flagship default
      category: "all",
      view: "series", // series | all
      query: "",
      page: 1,
      perPage: 24,
      activePlaylist: null,
      activeIndex: 0,
      playerMode: "auto", // auto | drive | youtube | yt_playlist
      epSearch: "",
    };

    // Deep link support (?list=...&v=...&ch=...)
    const qs = new URLSearchParams(location.search);
    if (qs.get("ch") && ["all", "gkd", "karmicgenie", "influenzian"].includes(qs.get("ch"))) {
      state.channel = qs.get("ch");
    }
    if (qs.get("list")) {
      const found = playlists.find((p) => p.id === qs.get("list"));
      if (found) {
        state.channel = found.channel;
        state.activePlaylist = found;
        const vidQ = qs.get("v");
        if (vidQ) {
          const idx = found.items.findIndex((i) => i.yt_id === vidQ);
          state.activeIndex = idx >= 0 ? idx : 0;
        }
      }
    }

    const CAT_PILLS = [
      { id: "all", en: "All Series", ta: "அனைத்துத் தொடர்கள்" },
      { id: "thala_varalaru", en: "Temple Histories", ta: "கோயில் தல வரலாறு" },
      { id: "tamil_series", en: "Tamil Purana & Dharma Series", ta: "தமிழ் புராணத் தொடர்கள்" },
      { id: "devotional_songs", en: "Devotional Songs", ta: "பக்திப் பாடல்கள்" },
      { id: "thirukkural", en: "Thirukkural", ta: "திருக்குறள்" },
      { id: "karmic_series", en: "Karmic Genie & Counseling", ta: "கார்மிக் ஜீனி & ஆலோசனை" },
      { id: "operating_manuals", en: "Life, Money & AI Guides", ta: "வாழ்வியல் & AI வழிகாட்டி" },
      { id: "meditation_audio", en: "Meditation & ASMR", ta: "தியானம் & அமைதி" },
      { id: "shorts", en: "Shorts", ta: "குறுங்காட்சிகள்" },
    ];

    function filteredPlaylists() {
      const q = state.query.trim().toLowerCase();
      return playlists.filter((pl) => {
        if (state.channel !== "all" && pl.channel !== state.channel) return false;
        if (state.category !== "all" && pl.category !== state.category) return false;
        if (!q) return true;
        if (pl.title.toLowerCase().includes(q)) return true;
        return (pl.items || []).some((it) => it.title.toLowerCase().includes(q));
      });
    }

    function filteredAllVideos() {
      const q = state.query.trim().toLowerCase();
      return allVideos.filter((v) => {
        if (state.channel !== "all" && v.channel !== state.channel) return false;
        if (state.category !== "all" && v.category !== state.category) return false;
        if (!q) return true;
        return (
          v.title.toLowerCase().includes(q) ||
          v.playlist_title.toLowerCase().includes(q)
        );
      });
    }

    function renderTheater() {
      const pl = state.activePlaylist;
      if (!pl) return "";
      const isDriveAlb = Boolean(pl.videos);
      const items = isDriveAlb ? (pl.videos || []) : (pl.items || []);
      const cur = items[state.activeIndex] || items[0];
      if (!cur) return "";

      const hasDrive = Boolean(cur.drive_preview);
      let mode = isDriveAlb ? "drive" : state.playerMode;
      if (mode === "auto") mode = hasDrive ? "drive" : "youtube";
      if (mode === "drive" && !hasDrive) mode = "youtube";

      let iframeSrc = "";
      if (mode === "drive") {
        iframeSrc = cur.drive_preview;
      } else if (mode === "yt_playlist") {
        iframeSrc = `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(pl.id)}&rel=0`;
      } else {
        iframeSrc = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(cur.yt_id)}?list=${encodeURIComponent(pl.id)}&rel=0&modestbranding=1`;
      }

      const epQ = state.epSearch.trim().toLowerCase();
      const visibleItems = items
        .map((it, idx) => ({ it, idx }))
        .filter(({ it }) => !epQ || it.title.toLowerCase().includes(epQ));

      const ch = isDriveAlb ? channelBadge("drive") : channelBadge(pl.channel);

      return `
        <div class="vwa-theater-box" id="vwaTheaterBox">
          <div class="vwa-theater-top">
            <div>
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                <span class="vwa-media-chip" style="background:${ch.color};color:#FFF;">${bi(ch.en, ch.ta)}</span>
                <span class="vwa-media-chip" style="background:rgba(212,161,62,0.16);color:#D4A13E;border:1px solid rgba(212,161,62,0.45);">${isDriveAlb ? esc(pl.folder || "Google Drive Master") : bi(pl.cat_en, pl.cat_ta)} · ${items.length} ${bi("Episodes", "அத்தியாயங்கள்")}</span>
              </div>
              <h2 class="vwa-theater-title">${esc(pl.title)}</h2>
            </div>
            <button type="button" class="vwa-btn vwa-btn-outline vwa-btn-sm" id="vwaCloseTheater" style="color:#FFF !important;border-color:rgba(212,161,62,0.5) !important;">✕ ${bi("Close Theater", "மூடுக")}</button>
          </div>

          <div class="vwa-theater-grid">
            <div class="vwa-theater-stage">
              <div class="vwa-theater-frame">
                <iframe src="${iframeSrc}" title="${esc(cur.title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>
              </div>
              <div class="vwa-theater-meta">
                <div>
                  <div class="vwa-theater-ep-num">${bi(`Episode ${state.activeIndex + 1} of ${items.length}`, `அத்தியாயம் ${state.activeIndex + 1} / ${items.length}`)}${cur.duration_s ? ` · ${fmtDur(cur.duration_s)}` : cur.size_mb ? ` · ${cur.size_mb} MB` : ""}</div>
                  <h3 class="vwa-theater-ep-title">${esc(cur.title)}</h3>
                </div>
                <div class="vwa-theater-controls">
                  <button type="button" class="vwa-btn vwa-btn-sm vwa-btn-outline" id="vwaPrevEp" ${state.activeIndex <= 0 ? "disabled" : ""} style="color:#FFF !important;border-color:#2B3A4D !important;">← ${bi("Prev", "முந்தைய")}</button>
                  <button type="button" class="vwa-btn vwa-btn-sm vwa-btn-crimson" id="vwaNextEp" ${state.activeIndex >= items.length - 1 ? "disabled" : ""}>${bi("Next", "அடுத்தது")} →</button>
                </div>
              </div>
              <div class="vwa-player-source-bar">
                <span style="font-size:0.75rem;color:#94A3B8;font-weight:600;">${bi("Playback Source:", "இயக்க மூலம்:")}</span>
                ${hasDrive ? `<button type="button" class="vwa-src-pill ${mode === "drive" ? "active" : ""}" data-player-mode="drive">Google Drive (${bi("Ad-Free", "விளம்பரமற்றது")})</button>` : ""}
                ${!isDriveAlb ? `<button type="button" class="vwa-src-pill ${mode === "youtube" ? "active" : ""}" data-player-mode="youtube">${bi("Fast Stream (Episode)", "வேக இயக்கம்")}</button>` : ""}
                ${!isDriveAlb ? `<button type="button" class="vwa-src-pill ${mode === "yt_playlist" ? "active" : ""}" data-player-mode="yt_playlist">${bi("Auto-Play Full Series", "தொடர் முழுதும் இயக்கு")}</button>` : ""}
                ${hasDrive ? `<a class="vwa-src-pill" href="${esc(cur.drive_preview)}" target="_blank" rel="noopener">Open in Drive ↗</a>` : `<a class="vwa-src-pill" href="${esc(pl.yt_playlist_url)}" target="_blank" rel="noopener">${bi("Watch on YouTube ↗", "YouTube-இல் காண்க ↗")}</a>`}
              </div>
            </div>

            <div class="vwa-episode-rail">
              <div class="vwa-rail-head">
                <strong>${bi(`Full Episode List (${items.length})`, `முழு அத்தியாயப் பட்டியல் (${items.length})`)}</strong>
                <input type="search" id="vwaEpFilter" class="vwa-rail-search" value="${esc(state.epSearch)}" placeholder="${isTa() ? "அத்தியாயம் தேடுக..." : "Filter episodes..."}">
              </div>
              <div class="vwa-rail-list">
                ${visibleItems
                  .map(
                    ({ it, idx }) => `
                  <button type="button" class="vwa-rail-item ${idx === state.activeIndex ? "active" : ""}" data-ep-idx="${idx}">
                    <span class="vwa-rail-num">${String(idx + 1).padStart(2, "0")}</span>
                    ${it.thumb ? `<img src="${esc(it.thumb)}" alt="" loading="lazy">` : ""}
                    <span class="vwa-rail-info">
                      <span class="vwa-rail-title">${esc(it.title)}</span>
                      <span class="vwa-rail-sub">
                        ${it.duration_s ? fmtDur(it.duration_s) : it.size_mb ? `${it.size_mb} MB` : ""}
                        ${it.drive_preview ? '<span class="vwa-drive-tag">Drive</span>' : ""}
                      </span>
                    </span>
                  </button>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function render() {
      const fPlaylists = filteredPlaylists();
      const fVideos = filteredAllVideos();
      const totalPages = Math.max(1, Math.ceil(fVideos.length / state.perPage));
      if (state.page > totalPages) state.page = 1;
      const pageSlice = fVideos.slice((state.page - 1) * state.perPage, state.page * state.perPage);

      const channelTabs = [
        { key: "gkd", en: "Guru Kula Desam (Tamil)", ta: "குரு குல தேசம் (தமிழ்)", count: playlists.filter((p) => p.channel === "gkd").length },
        { key: "karmicgenie", en: "Karmic Genie", ta: "கார்மிக் ஜீனி", count: playlists.filter((p) => p.channel === "karmicgenie").length },
        { key: "influenzian", en: "Influenzian", ta: "இன்ஃப்ளூயன்சியன்", count: playlists.filter((p) => p.channel === "influenzian").length },
        { key: "all", en: "All 3 Channels", ta: "அனைத்து 3 அலைவரிசைகள்", count: playlists.length },
      ];

      mount.innerHTML = `
        ${renderTheater()}

        <div class="vwa-media-toolbar">
          <div class="vwa-channel-tabs" role="tablist">
            ${channelTabs
              .map(
                (t) => `<button type="button" class="vwa-ch-tab ${state.channel === t.key ? "active" : ""}" data-ch-tab="${t.key}">
                  ${bi(t.en, t.ta)} <span class="vwa-ch-cnt">${t.count}</span>
                </button>`
              )
              .join("")}
          </div>
          <div class="vwa-view-toggle">
            <button type="button" class="vwa-pill ${state.view === "series" ? "active" : ""}" data-view-mode="series">${bi(`Series & Playlists (${fPlaylists.length})`, `தொடர்கள் & தொகுப்புகள் (${fPlaylists.length})`)}</button>
            <button type="button" class="vwa-pill ${state.view === "drive" ? "active" : ""}" data-view-mode="drive">${bi(`Google Drive Vault (${driveVideoAlbums.length})`, `Google Drive காப்பகம் (${driveVideoAlbums.length})`)}</button>
            <button type="button" class="vwa-pill ${state.view === "all" ? "active" : ""}" data-view-mode="all">${bi(`Full Video List (${fVideos.length})`, `முழு காணொளிப் பட்டியல் (${fVideos.length})`)}</button>
          </div>
        </div>

        <div class="vwa-filter-bar" style="margin-bottom:24px;">
          <div class="vwa-pills">
            ${CAT_PILLS.map((c) => {
              const cnt = playlists.filter((p) => (state.channel === "all" || p.channel === state.channel) && (c.id === "all" || p.category === c.id)).length;
              if (c.id !== "all" && cnt === 0) return "";
              return `<button type="button" class="vwa-pill ${state.category === c.id ? "active" : ""}" data-cat-pick="${c.id}">${bi(c.en, c.ta)} (${cnt})</button>`;
            }).join("")}
          </div>
          <input id="vwaMediaSearch" class="vwa-search" type="search" value="${esc(state.query)}" placeholder="${isTa() ? "தொடர், பாடல் அல்லது கோயில் தேடுக..." : "Search series, song, temple or topic..."}">
        </div>

        ${
          state.view === "drive"
            ? `<div class="vwa-series-grid">
                ${driveVideoAlbums
                  .filter((a) => !state.query.trim() || a.title.toLowerCase().includes(state.query.trim().toLowerCase()) || (a.videos || []).some((v) => v.title.toLowerCase().includes(state.query.trim().toLowerCase())))
                  .map((alb) => {
                    const isOpen = state.activePlaylist && state.activePlaylist.id === alb.id;
                    return `
                      <article class="vwa-series-card ${isOpen ? "active" : ""}" data-open-drive-vid="${esc(alb.id)}">
                        <div class="vwa-series-body" style="padding:22px;">
                          <div class="vwa-series-kicker"><span style="color:#0F6E52;font-weight:700;">Google Drive Host</span><span>${alb.count} ${bi("Videos", "காணொளிகள்")}</span></div>
                          <h3 class="vwa-series-title" style="margin-top:6px;">${esc(alb.title)}</h3>
                          <div class="vwa-series-preview-eps">
                            ${(alb.videos || []).slice(0, 3).map((v, i) => `<div class="vwa-mini-ep"><span>${i + 1}.</span> ${esc(v.title)}</div>`).join("")}
                          </div>
                          <div class="vwa-series-foot"><span class="vwa-open-arrow">${bi("Play Direct from Google Drive →", "Google Drive-இல் காண்க →")}</span></div>
                        </div>
                      </article>`;
                  })
                  .join("")}
              </div>`
            : state.view === "series"
            ? fPlaylists.length
              ? `<div class="vwa-series-grid">
                  ${fPlaylists
                    .map((pl) => {
                      const ch = channelBadge(pl.channel);
                      const isOpen = state.activePlaylist && state.activePlaylist.id === pl.id;
                      return `
                        <article class="vwa-series-card ${isOpen ? "active" : ""}" data-open-pl="${esc(pl.id)}">
                          <div class="vwa-series-poster">
                            <img src="${esc(resolvePoster(pl.poster))}" alt="${esc(pl.title)}" loading="lazy">
                            <span class="vwa-series-count">${pl.count} ${bi("Episodes", "அத்தியாயம்")}</span>
                            ${pl.total_minutes ? `<span class="vwa-series-dur">${fmtMins(pl.total_minutes)}</span>` : ""}
                          </div>
                          <div class="vwa-series-body">
                            <div class="vwa-series-kicker">
                              <span style="color:${ch.color};font-weight:700;">${bi(ch.en, ch.ta)}</span>
                              <span>${bi(pl.cat_en, pl.cat_ta)}</span>
                            </div>
                            <h3 class="vwa-series-title">${esc(pl.title)}</h3>
                            <div class="vwa-series-preview-eps">
                              ${(pl.items || [])
                                .slice(0, 3)
                                .map((it, idx) => `<div class="vwa-mini-ep"><span>${idx + 1}.</span> ${esc(it.title)}</div>`)
                                .join("")}
                            </div>
                            <div class="vwa-series-foot">
                              <span class="vwa-open-arrow">${bi("Watch Full Series & List →", "தொடர் & முழுப் பட்டியல் →")}</span>
                            </div>
                          </div>
                        </article>`;
                    })
                    .join("")}
                </div>`
              : `<div class="vwa-empty-state">${bi("No matching series found. Try clearing filters.", "பொருத்தமான தொடர்கள் இல்லை.")}</div>`
            : `
              <div style="font-size:0.84rem;color:var(--ink-muted);margin-bottom:16px;">
                ${bi(`Showing ${pageSlice.length} of ${fVideos.length} videos (Page ${state.page}/${totalPages})`, `${fVideos.length} காணொளிகளில் ${pageSlice.length} காட்டப்படுகிறது (பக்கம் ${state.page}/${totalPages})`)}
              </div>
              <div class="vwa-video-grid">
                ${pageSlice
                  .map((v) => {
                    const ch = channelBadge(v.channel);
                    return `
                      <article class="vwa-vid-card" data-play-pl="${esc(v.playlist_id)}" data-play-yt="${esc(v.yt_id)}">
                        <div class="vwa-vid-thumb">
                          <img src="${esc(v.thumb)}" alt="${esc(v.title)}" loading="lazy">
                          ${v.duration_s ? `<span class="vwa-vid-dur">${fmtDur(v.duration_s)}</span>` : ""}
                          ${v.drive_preview ? `<span class="vwa-vid-drive-badge">Google Drive</span>` : ""}
                          <span class="vwa-vid-play-ico">▶</span>
                        </div>
                        <div class="vwa-vid-body">
                          <div class="vwa-vid-kicker"><span style="color:${ch.color};">${bi(ch.en, ch.ta)}</span> · ${esc(v.playlist_title)}</div>
                          <h3 class="vwa-vid-title">${esc(v.title)}</h3>
                        </div>
                      </article>`;
                  })
                  .join("")}
              </div>
              ${
                totalPages > 1
                  ? `<div class="vwa-pager-bar">
                      <button type="button" class="vwa-btn vwa-btn-outline vwa-btn-sm" id="vwaVidPrev" ${state.page <= 1 ? "disabled" : ""}>← ${bi("Previous", "முந்தைய")}</button>
                      <span style="font-size:0.85rem;color:var(--ink-muted);">${bi(`Page ${state.page} of ${totalPages}`, `பக்கம் ${state.page} / ${totalPages}`)}</span>
                      <button type="button" class="vwa-btn vwa-btn-outline vwa-btn-sm" id="vwaVidNext" ${state.page >= totalPages ? "disabled" : ""}>${bi("Next", "அடுத்தது")} →</button>
                    </div>`
                  : ""
              }
            `
        }
      `;

      // Bind handlers
      mount.querySelectorAll("[data-ch-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.channel = btn.dataset.chTab;
          state.category = "all";
          state.page = 1;
          render();
        });
      });
      mount.querySelectorAll("[data-view-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.view = btn.dataset.viewMode;
          state.page = 1;
          render();
        });
      });
      mount.querySelectorAll("[data-cat-pick]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.category = btn.dataset.catPick;
          state.page = 1;
          render();
        });
      });
      const searchInput = document.getElementById("vwaMediaSearch");
      if (searchInput) {
        searchInput.addEventListener("input", () => {
          state.query = searchInput.value;
          state.page = 1;
          render();
          const el = document.getElementById("vwaMediaSearch");
          if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
        });
      }
      mount.querySelectorAll("[data-open-pl]").forEach((card) => {
        card.addEventListener("click", () => {
          const found = playlists.find((p) => p.id === card.dataset.openPl);
          if (found) {
            state.activePlaylist = found;
            state.activeIndex = 0;
            state.epSearch = "";
            state.playerMode = "auto";
            render();
            const tb = document.getElementById("vwaTheaterBox");
            if (tb) tb.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
      });
      mount.querySelectorAll("[data-open-drive-vid]").forEach((card) => {
        card.addEventListener("click", () => {
          const found = driveVideoAlbums.find((a) => a.id === card.dataset.openDriveVid);
          if (found) {
            state.activePlaylist = found;
            state.activeIndex = 0;
            state.epSearch = "";
            state.playerMode = "drive";
            render();
            const tb = document.getElementById("vwaTheaterBox");
            if (tb) tb.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
      });
      mount.querySelectorAll("[data-play-pl]").forEach((card) => {
        card.addEventListener("click", () => {
          const found = playlists.find((p) => p.id === card.dataset.playPl);
          if (found) {
            state.activePlaylist = found;
            const idx = found.items.findIndex((i) => i.yt_id === card.dataset.playYt);
            state.activeIndex = idx >= 0 ? idx : 0;
            state.epSearch = "";
            state.playerMode = "auto";
            render();
            const tb = document.getElementById("vwaTheaterBox");
            if (tb) tb.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
      });

      const closeBtn = document.getElementById("vwaCloseTheater");
      if (closeBtn) closeBtn.addEventListener("click", () => { state.activePlaylist = null; render(); });

      const prevEp = document.getElementById("vwaPrevEp");
      if (prevEp) prevEp.addEventListener("click", () => { if (state.activeIndex > 0) { state.activeIndex--; render(); } });

      const nextEp = document.getElementById("vwaNextEp");
      if (nextEp) nextEp.addEventListener("click", () => {
        const list = state.activePlaylist ? (state.activePlaylist.videos || state.activePlaylist.items || []) : [];
        if (state.activeIndex < list.length - 1) { state.activeIndex++; render(); }
      });

      mount.querySelectorAll("[data-player-mode]").forEach((btn) => {
        btn.addEventListener("click", () => { state.playerMode = btn.dataset.playerMode; render(); });
      });

      mount.querySelectorAll("[data-ep-idx]").forEach((btn) => {
        btn.addEventListener("click", () => { state.activeIndex = Number(btn.dataset.epIdx); render(); });
      });

      const epFilter = document.getElementById("vwaEpFilter");
      if (epFilter) {
        epFilter.addEventListener("input", () => {
          state.epSearch = epFilter.value;
          render();
          const el = document.getElementById("vwaEpFilter");
          if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
        });
      }

      const pPrev = document.getElementById("vwaVidPrev");
      if (pPrev) pPrev.addEventListener("click", () => { state.page--; render(); window.scrollTo({ top: 320, behavior: "smooth" }); });
      const pNext = document.getElementById("vwaVidNext");
      if (pNext) pNext.addEventListener("click", () => { state.page++; render(); window.scrollTo({ top: 320, behavior: "smooth" }); });
    }

    render();
    window.addEventListener("vwa:lang-changed", render);
  }

  /* ========================================================================
     2. AUDIO PORTAL (/audio/) — 100% PURE AUDIO ONLY (Google Drive Hosted, Zero Video)
     ======================================================================== */
  function initAudio(vault) {
    const mount = document.getElementById("vwaAudioApp");
    if (!mount) return;

    const driveAlbums = vault.drive_audio_albums || [];
    const ytPodcastLinks = (vault.playlists || []).filter((p) => p.in_audio);

    const allDriveTracks = [];
    driveAlbums.forEach((alb) => {
      (alb.tracks || []).forEach((t, idx) => {
        allDriveTracks.push({
          ...t,
          album_id: alb.id,
          album_en: alb.title_en || alb.title,
          album_ta: alb.title_ta || alb.title,
          track_idx: idx,
        });
      });
    });

    const statsEl = document.getElementById("vwaAudioHeroStats");
    if (statsEl) {
      statsEl.innerHTML = `
        <div><strong>${driveAlbums.length}</strong>${bi("Audio Collections", "ஆடியோ தொகுப்புகள்")}</div>
        <div><strong>${allDriveTracks.length.toLocaleString()}</strong>${bi("Pure Audio Tracks (Drive)", "நேரடி ஆடியோ பாடல்கள்")}</div>
        <div><strong>100% Audio</strong>${bi("Zero Video · Zero Ads", "ஒலி மட்டும் · விளம்பரமற்றது")}</div>
        <div><strong>Google Drive</strong>${bi("Direct Master Hosting", "நேரடி காப்பக இயக்கம்")}</div>
      `;
    }

    const state = {
      tab: "collections", // collections | tracks | ytm
      query: "",
      page: 1,
      perPage: 36,
      activeAlbum: driveAlbums[0] || null,
      activeTrackIndex: 0,
      isPlaying: false,
      trackSearch: "",
    };

    function renderAudioDeck() {
      if (!state.isPlaying || !state.activeAlbum) return "";
      const album = state.activeAlbum;
      const tracks = album.tracks || [];
      const cur = tracks[state.activeTrackIndex] || tracks[0];
      if (!cur) return "";

      return `
        <div class="vwa-audio-deck" id="vwaAudioDeck">
          <div class="vwa-audio-deck-head">
            <div style="display:flex;align-items:center;gap:14px;min-width:0;">
              <div class="vwa-drive-album-ico" style="width:52px;height:52px;font-size:1.2rem;flex-shrink:0;">♪</div>
              <div style="min-width:0;">
                <div class="vwa-audio-kicker">Google Drive Pure Audio · ${bi(album.title_en || album.title, album.title_ta || album.title)} (${state.activeTrackIndex + 1}/${tracks.length})</div>
                <div class="vwa-audio-now-title">${esc(cur.title)}</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <button type="button" class="vwa-btn vwa-btn-sm vwa-btn-outline" id="vwaAudPrev" ${state.activeTrackIndex <= 0 ? "disabled" : ""} style="color:#FFF !important;border-color:#2B3A4D !important;">⏮ ${bi("Prev", "முந்தைய")}</button>
              <button type="button" class="vwa-btn vwa-btn-sm vwa-btn-crimson" id="vwaAudNext" ${state.activeTrackIndex >= tracks.length - 1 ? "disabled" : ""}>${bi("Next", "அடுத்தது")} ⏭</button>
              <a class="vwa-src-pill" href="${esc(cur.drive_download || cur.drive_preview)}" target="_blank" rel="noopener">⬇ ${bi("Download", "பதிவிறக்கம்")} (${esc(cur.ext || "MP3")})</a>
              <button type="button" class="vwa-btn vwa-btn-sm vwa-btn-outline" id="vwaAudClose" style="color:#FFF !important;border-color:#2B3A4D !important;">✕</button>
            </div>
          </div>
          <div class="vwa-drive-audio-frame">
            <iframe src="${esc(cur.drive_preview)}" title="${esc(cur.title)}" allow="autoplay"></iframe>
          </div>
        </div>
      `;
    }

    function renderActiveCollectionPanel() {
      if (!state.activeAlbum || state.tab !== "collections") return "";
      const album = state.activeAlbum;
      const list = album.tracks || [];
      const q = state.trackSearch.trim().toLowerCase();
      const filtered = list
        .map((t, idx) => ({ t, idx }))
        .filter(({ t }) => !q || t.title.toLowerCase().includes(q) || (t.album || "").toLowerCase().includes(q));

      return `
        <div class="vwa-audio-detail-card" id="vwaAudioAlbumDetail">
          <div class="vwa-audio-detail-head">
            <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
              <div class="vwa-drive-album-ico">♪</div>
              <div>
                <div class="vwa-eyebrow" style="margin-bottom:4px;">${bi("Google Drive Pure Audio Collection · Audio Only", "Google Drive நேரடி ஆடியோ தொகுப்பு · ஒலி மட்டும்")}</div>
                <h2 class="vwa-h2" style="margin:0 0 4px;font-size:1.6rem !important;">${bi(esc(album.title_en || album.title), esc(album.title_ta || album.title))}</h2>
                <div style="font-size:0.84rem;color:var(--ink-muted);">${list.length} ${bi("Pure Audio Tracks", "ஆடியோ பாடல்கள்")}</div>
              </div>
            </div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <button type="button" class="vwa-btn vwa-btn-crimson vwa-btn-sm" id="vwaPlayAlbumNow">▶ ${bi("Play Track 1", "பாடல் 1 இயக்கு")}</button>
              <input type="search" id="vwaAlbumTrackFilter" class="vwa-search" style="min-width:220px;" value="${esc(state.trackSearch)}" placeholder="${isTa() ? "பாடல் அல்லது அதிகாரம் தேடுக..." : "Filter tracks..."}">
            </div>
          </div>

          <div class="vwa-track-table">
            ${filtered
              .slice(0, 150)
              .map(({ t, idx }) => {
                const isAct = state.isPlaying && state.activeAlbum && state.activeAlbum.id === album.id && state.activeTrackIndex === idx;
                return `
                  <div class="vwa-track-row ${isAct ? "active" : ""}" data-play-track="${idx}">
                    <span class="vwa-track-num">${isAct ? "♪" : String(idx + 1).padStart(2, "0")}</span>
                    <span class="vwa-track-title">
                      ${esc(t.title)}
                      ${t.album ? `<small style="display:block;color:var(--ink-muted);font-weight:500;">${esc(t.album)}</small>` : ""}
                    </span>
                    <span class="vwa-track-meta">
                      <span class="vwa-drive-tag">${esc(t.ext || "AUDIO")}</span>
                      ${t.size_mb ? `<span>${t.size_mb} MB</span>` : ""}
                    </span>
                    <button type="button" class="vwa-btn vwa-btn-outline vwa-btn-sm">▶ ${bi("Listen", "கேள்")}</button>
                  </div>`;
              })
              .join("")}
            ${filtered.length > 150 ? `<div style="text-align:center;padding:12px;font-size:0.82rem;color:var(--ink-muted);">${bi(`Showing first 150 of ${filtered.length} tracks — use filter above to find any song instantly.`, `${filtered.length} பாடல்களில் முதல் 150 காட்டப்படுகிறது — மேலே தேடி உடனே கேட்கலாம்.`)}</div>` : ""}
          </div>
        </div>
      `;
    }

    function render() {
      const q = state.query.trim().toLowerCase();
      const fTr = allDriveTracks.filter((t) => !q || t.title.toLowerCase().includes(q) || (t.album || "").toLowerCase().includes(q));
      const totalPages = Math.max(1, Math.ceil(fTr.length / state.perPage));
      if (state.page > totalPages) state.page = 1;
      const slice = fTr.slice((state.page - 1) * state.perPage, state.page * state.perPage);

      mount.innerHTML = `
        ${renderAudioDeck()}

        <div class="vwa-media-toolbar">
          <div class="vwa-channel-tabs">
            <button type="button" class="vwa-ch-tab ${state.tab === "collections" ? "active" : ""}" data-aud-tab="collections">${bi("Pure Audio Collections (Drive)", "நேரடி ஆடியோ தொகுப்புகள் (Drive)")} <span class="vwa-ch-cnt">${driveAlbums.length}</span></button>
            <button type="button" class="vwa-ch-tab ${state.tab === "tracks" ? "active" : ""}" data-aud-tab="tracks">${bi("All Audio Tracks", "அனைத்துப் பாடல்களும்")} <span class="vwa-ch-cnt">${fTr.length}</span></button>
            <button type="button" class="vwa-ch-tab ${state.tab === "ytm" ? "active" : ""}" data-aud-tab="ytm">${bi("YouTube Music Playlists ↗", "YouTube Music தொகுப்புகள் ↗")} <span class="vwa-ch-cnt">${ytPodcastLinks.length}</span></button>
          </div>
          <input id="vwaAudioSearch" class="vwa-search" type="search" value="${esc(state.query)}" placeholder="${isTa() ? "பாடல், திருக்குறள் அல்லது பதிகம் தேடுக..." : "Search song, Thirukkural or hymn..."}">
        </div>

        ${
          state.tab === "collections"
            ? `
              <div class="vwa-series-grid" style="margin-bottom:30px;">
                ${driveAlbums
                  .map((alb) => {
                    const isOpen = state.activeAlbum && state.activeAlbum.id === alb.id;
                    return `
                      <article class="vwa-series-card ${isOpen ? "active" : ""}" data-open-drive-alb="${esc(alb.id)}">
                        <div class="vwa-series-body" style="padding:22px;">
                          <div class="vwa-series-kicker">
                            <span style="color:#0F6E52;font-weight:700;">♪ Google Drive Audio</span>
                            <span>${alb.count} ${bi("Tracks", "பாடல்கள்")}</span>
                          </div>
                          <h3 class="vwa-series-title" style="margin-top:6px;">${bi(esc(alb.title_en || alb.title), esc(alb.title_ta || alb.title))}</h3>
                          <div class="vwa-series-preview-eps">
                            ${(alb.tracks || []).slice(0, 3).map((t, i) => `<div class="vwa-mini-ep"><span>${i + 1}.</span> ${esc(t.title)}</div>`).join("")}
                          </div>
                          <div class="vwa-series-foot"><span class="vwa-open-arrow">${bi("Open Full Audio List →", "முழுப் பாடல் பட்டியல் →")}</span></div>
                        </div>
                      </article>`;
                  })
                  .join("")}
              </div>
              ${renderActiveCollectionPanel()}
            `
            : state.tab === "tracks"
              ? `
                <div class="vwa-audio-detail-card">
                  <div class="vwa-track-table">
                    ${slice
                      .map(
                        (t, idx) => `
                      <div class="vwa-track-row" data-play-flat-alb="${esc(t.album_id)}" data-play-flat-idx="${t.track_idx}">
                        <span class="vwa-track-num">${String((state.page - 1) * state.perPage + idx + 1).padStart(3, "0")}</span>
                        <span class="vwa-track-title">
                          ${esc(t.title)}
                          <small style="display:block;color:var(--ink-muted);font-weight:500;">${bi(esc(t.album_en), esc(t.album_ta))}</small>
                        </span>
                        <span class="vwa-track-meta">
                          <span class="vwa-drive-tag">${esc(t.ext || "AUDIO")}</span>
                          ${t.size_mb ? `<span>${t.size_mb} MB</span>` : ""}
                        </span>
                        <button type="button" class="vwa-btn vwa-btn-outline vwa-btn-sm">▶ ${bi("Listen", "கேள்")}</button>
                      </div>`
                      )
                      .join("")}
                  </div>
                  ${
                    totalPages > 1
                      ? `<div class="vwa-pager-bar">
                          <button type="button" class="vwa-btn vwa-btn-outline vwa-btn-sm" id="vwaAudPagePrev" ${state.page <= 1 ? "disabled" : ""}>← ${bi("Previous", "முந்தைய")}</button>
                          <span style="font-size:0.85rem;color:var(--ink-muted);">${bi(`Page ${state.page} of ${totalPages}`, `பக்கம் ${state.page} / ${totalPages}`)}</span>
                          <button type="button" class="vwa-btn vwa-btn-outline vwa-btn-sm" id="vwaAudPageNext" ${state.page >= totalPages ? "disabled" : ""}>${bi("Next", "அடுத்தது")} →</button>
                        </div>`
                      : ""
                  }
                </div>
              `
              : `
                <div class="vwa-card" style="margin-bottom:20px;background:#FDF6E7 !important;border-color:#D4A13E !important;">
                  <strong>${bi("Listen on YouTube Music App (Audio-Only Mode)", "YouTube Music செயலியில் ஆடியோவாகக் கேட்க")}</strong>
                  <p style="margin:6px 0 0;font-size:0.88rem;color:var(--ink-2);">${bi("YouTube embeds always show video on websites, so our on-site Audio collections above stream pure audio directly from Google Drive. Tap any official playlist below to open directly in YouTube Music for mobile background audio.", "வலைத்தளத்தில் YouTube காணொளியாகவே இயங்கும் என்பதால் மேலே உள்ள ஆடியோ தொகுப்புகள் Google Drive-இலிருந்து நேரடி ஒலியாக மட்டும் இயங்குகின்றன. கீழே உள்ள தொகுப்புகளைத் தொட்டால் YouTube Music-இல் நேரடியாக ஆடியோவாகக் கேட்கலாம்.")}</p>
                </div>
                <div class="vwa-series-grid">
                  ${ytPodcastLinks
                    .filter((p) => !q || p.title.toLowerCase().includes(q))
                    .map((pl) => {
                      const ch = channelBadge(pl.channel);
                      const ytmUrl = `https://music.youtube.com/playlist?list=${encodeURIComponent(pl.id)}`;
                      return `
                        <a class="vwa-series-card" href="${ytmUrl}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit;">
                          <div class="vwa-series-body" style="padding:20px;">
                            <div class="vwa-series-kicker"><span style="color:${ch.color};font-weight:700;">${bi(ch.en, ch.ta)}</span><span>♪ ${pl.count} ${bi("Tracks", "பாடல்கள்")}</span></div>
                            <h3 class="vwa-series-title" style="margin-top:6px;">${esc(pl.title)}</h3>
                            <div class="vwa-series-foot"><span class="vwa-open-arrow">${bi("Open in YouTube Music ↗", "YouTube Music-இல் கேள் ↗")}</span></div>
                          </div>
                        </a>`;
                    })
                    .join("")}
                </div>
              `
        }
      `;

      // Bind handlers
      mount.querySelectorAll("[data-aud-tab]").forEach((b) => {
        b.addEventListener("click", () => {
          state.tab = b.dataset.audTab;
          state.page = 1;
          render();
        });
      });

      const sEl = document.getElementById("vwaAudioSearch");
      if (sEl) {
        sEl.addEventListener("input", () => {
          state.query = sEl.value;
          state.page = 1;
          render();
          const el = document.getElementById("vwaAudioSearch");
          if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
        });
      }

      mount.querySelectorAll("[data-open-drive-alb]").forEach((card) => {
        card.addEventListener("click", () => {
          const found = driveAlbums.find((a) => a.id === card.dataset.openDriveAlb);
          if (found) {
            state.activeAlbum = found;
            state.activeTrackIndex = 0;
            state.trackSearch = "";
            render();
            const d = document.getElementById("vwaAudioAlbumDetail");
            if (d) d.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
      });

      const playNow = document.getElementById("vwaPlayAlbumNow");
      if (playNow) {
        playNow.addEventListener("click", () => {
          state.isPlaying = true;
          state.activeTrackIndex = 0;
          render();
          const dk = document.getElementById("vwaAudioDeck");
          if (dk) dk.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }

      mount.querySelectorAll("[data-play-track]").forEach((row) => {
        row.addEventListener("click", () => {
          state.activeTrackIndex = Number(row.dataset.playTrack);
          state.isPlaying = true;
          render();
          const dk = document.getElementById("vwaAudioDeck");
          if (dk) dk.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      });

      mount.querySelectorAll("[data-play-flat-alb]").forEach((row) => {
        row.addEventListener("click", () => {
          const found = driveAlbums.find((a) => a.id === row.dataset.playFlatAlb);
          if (found) {
            state.activeAlbum = found;
            state.activeTrackIndex = Number(row.dataset.playFlatIdx) || 0;
            state.isPlaying = true;
            render();
            const dk = document.getElementById("vwaAudioDeck");
            if (dk) dk.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        });
      });

      const tf = document.getElementById("vwaAlbumTrackFilter");
      if (tf) {
        tf.addEventListener("input", () => {
          state.trackSearch = tf.value;
          render();
          const el = document.getElementById("vwaAlbumTrackFilter");
          if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
        });
      }

      const prevB = document.getElementById("vwaAudPrev");
      if (prevB) prevB.addEventListener("click", () => { if (state.activeTrackIndex > 0) { state.activeTrackIndex--; render(); } });
      const nextB = document.getElementById("vwaAudNext");
      if (nextB) nextB.addEventListener("click", () => {
        const list = state.activeAlbum ? (state.activeAlbum.tracks || []) : [];
        if (state.activeTrackIndex < list.length - 1) { state.activeTrackIndex++; render(); }
      });
      const closeB = document.getElementById("vwaAudClose");
      if (closeB) closeB.addEventListener("click", () => { state.isPlaying = false; render(); });

      const apPrev = document.getElementById("vwaAudPagePrev");
      if (apPrev) apPrev.addEventListener("click", () => { state.page--; render(); window.scrollTo({ top: 320, behavior: "smooth" }); });
      const apNext = document.getElementById("vwaAudPageNext");
      if (apNext) apNext.addEventListener("click", () => { state.page++; render(); window.scrollTo({ top: 320, behavior: "smooth" }); });
    }

    render();
    window.addEventListener("vwa:lang-changed", render);
  }

  /* Bootstrap */
  fetch(DATA_URL)
    .then((r) => {
      if (!r.ok) throw new Error("Failed to load media_vault.json");
      return r.json();
    })
    .then((vault) => {
      initVideos(vault);
      initAudio(vault);
    })
    .catch((err) => {
      const m = document.getElementById("vwaVideosApp") || document.getElementById("vwaAudioApp");
      if (m) m.innerHTML = `<div class="vwa-empty-state">Unable to load media catalog: ${esc(err.message)}</div>`;
    });
})();
