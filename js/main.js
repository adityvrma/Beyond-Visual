/* =====================================================================
   THE BEYOND VISUALS — CORE SITE ENGINE
   Navigation, Links, Pro Showreel Player, FAQ, Floating WhatsApp &
   Services Interactive Quote Builder.
   ===================================================================== */
(function () {
  "use strict";
  const $ = function (s) { return document.querySelector(s); };
  const $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  const site = window.SITE || {};

  function formatTime(sec) {
    if (!isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function buildWaUrl(message) {
    const base = site.whatsapp || "";
    if (!base) return "contact.html";
    if (!message) return base;
    return base + (base.indexOf("?") === -1 ? "?" : "&") + "text=" + encodeURIComponent(message);
  }

  /* 1. Contact details from config.js */
  $$("[data-link]").forEach(function (a) {
    const k = a.dataset.link;
    if (!site[k]) return;
    if (k === "email") { a.href = "mailto:" + site.email; a.textContent = site.email; }
    else if (k === "whatsapp") { a.href = buildWaUrl(site.whatsappMessage || ""); }
    else { a.href = site[k]; }
  });
  $$("[data-year]").forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* 2. Mobile menu */
  const burger = $(".burger"), menu = $("#menu"), root = document.documentElement;
  const rest = $$("main, .footer, .to-top, .wa-float");
  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    rest.forEach(function (n) { n.inert = open; });
  }
  if (burger && menu) {
    burger.addEventListener("click", function () { setMenu(!root.classList.contains("menu-open")); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && root.classList.contains("menu-open")) { setMenu(false); burger.focus(); }
    });
    window.matchMedia("(min-width: 1025px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });
  }

  /* 3. Scroll: nav blur, progress bar, back-to-top */
  const nav = $(".nav"), bar = $(".progress"), topBtn = $(".to-top");
  let ticking = false;
  function onScroll() {
    const y = window.scrollY, max = root.scrollHeight - window.innerHeight;
    if (nav) nav.classList.toggle("scrolled", y > 30);
    if (bar) bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    if (topBtn) topBtn.classList.toggle("show", y > 700);
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (topBtn) topBtn.addEventListener("click", function () { window.scrollTo({ top: 0 }); });

  /* 4. Home page active nav highlight */
  if ($(".hero") && "IntersectionObserver" in window) {
    const map = { work: "work.html", services: "services.html", about: "about.html", contact: "contact.html" };
    const mark = function (href) {
      $$("#menu li a").forEach(function (a) {
        const on = a.getAttribute("href") === href;
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", href === "index.html" ? "page" : "location");
        else a.removeAttribute("aria-current");
      });
    };
    const seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) mark(map[e.target.id] || "index.html"); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section").forEach(function (s) { seen.observe(s); });
  }

  /* 5. PRO SHOWREEL PLAYER (Scrubbing, Duration, Mute, Fullscreen, Keys) */
  const reel = $("#reel");
  if (reel) {
    const box = reel.closest(".player"),
          overlay = box.querySelector(".player-overlay"),
          barEl = box.querySelector(".player-bar"),
          toggle = box.querySelector(".player-toggle"),
          track = box.querySelector(".player-track"),
          fill = box.querySelector(".player-track i"),
          time = box.querySelector(".player-time"),
          error = $(".player-error");

    box.setAttribute("tabindex", "0");
    track.removeAttribute("aria-hidden");
    track.setAttribute("role", "slider");
    track.setAttribute("aria-label", "Seek video timeline");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", "0");

    /* Inject Mute & Fullscreen controls cleanly */
    const muteBtn = document.createElement("button");
    muteBtn.type = "button";
    muteBtn.className = "player-btn player-mute";
    muteBtn.textContent = "Sound";
    muteBtn.setAttribute("aria-label", "Mute or unmute showreel");

    const fsBtn = document.createElement("button");
    fsBtn.type = "button";
    fsBtn.className = "player-btn player-fs";
    fsBtn.textContent = "Full";
    fsBtn.setAttribute("aria-label", "Toggle fullscreen");

    barEl.append(muteBtn, fsBtn);

    const syncMute = function () {
      muteBtn.textContent = reel.muted ? "Muted" : "Sound";
      muteBtn.classList.toggle("is-muted", reel.muted);
    };
    const syncTime = function () {
      const dur = reel.duration || 0;
      const pct = dur ? (reel.currentTime / dur) * 100 : 0;
      fill.style.width = pct + "%";
      track.setAttribute("aria-valuenow", String(Math.round(pct)));
      time.textContent = formatTime(reel.currentTime) + (dur ? " / " + formatTime(dur) : "");
    };
    const flip = function () {
      if (reel.paused) {
        const p = reel.play();
        if (p) p.catch(function () {});
      } else {
        reel.pause();
      }
    };

    overlay.addEventListener("click", function () { flip(); toggle.focus({ preventScroll: true }); });
    toggle.addEventListener("click", flip);
    reel.addEventListener("click", flip);
    muteBtn.addEventListener("click", function () { reel.muted = !reel.muted; syncMute(); });
    fsBtn.addEventListener("click", function () {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(function () {});
      } else if (box.requestFullscreen) {
        box.requestFullscreen().catch(function () {});
      } else if (reel.webkitEnterFullscreen) {
        reel.webkitEnterFullscreen();
      }
    });

    /* Click & Drag timeline scrubbing */
    let scrubbing = false;
    const seekTo = function (clientX) {
      if (!reel.duration) return;
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      reel.currentTime = ratio * reel.duration;
      syncTime();
    };
    track.addEventListener("pointerdown", function (e) {
      scrubbing = true;
      track.setPointerCapture(e.pointerId);
      seekTo(e.clientX);
    });
    track.addEventListener("pointermove", function (e) {
      if (scrubbing) seekTo(e.clientX);
    });
    track.addEventListener("pointerup", function () { scrubbing = false; });
    track.addEventListener("pointercancel", function () { scrubbing = false; });

    /* Keyboard shortcuts when player is focused */
    box.addEventListener("keydown", function (e) {
      if (e.target.tagName === "BUTTON" && e.key === " ") return;
      if (e.key === " ") { e.preventDefault(); flip(); }
      else if (e.key.toLowerCase() === "m") { reel.muted = !reel.muted; syncMute(); }
      else if (e.key.toLowerCase() === "f") { fsBtn.click(); }
      else if (e.key === "ArrowRight" && reel.duration) { reel.currentTime = Math.min(reel.duration, reel.currentTime + 5); }
      else if (e.key === "ArrowLeft" && reel.duration) { reel.currentTime = Math.max(0, reel.currentTime - 5); }
    });

    reel.addEventListener("play", function () { box.classList.add("is-playing"); toggle.textContent = "Pause"; });
    reel.addEventListener("pause", function () { box.classList.remove("is-playing"); toggle.textContent = "Play"; });
    reel.addEventListener("loadedmetadata", syncTime);
    reel.addEventListener("timeupdate", syncTime);
    document.addEventListener("fullscreenchange", function () {
      fsBtn.textContent = document.fullscreenElement === box ? "Exit" : "Full";
    });
    syncMute();

    const srcEl = reel.querySelector("source");
    if (srcEl) srcEl.addEventListener("error", function () { if (error) error.hidden = false; });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { if (!es[0].isIntersecting) reel.pause(); }).observe(box);
    }
  }

  /* 6. FAQ accordion */
  $$(".faq-item button").forEach(function (b) {
    b.addEventListener("click", function () {
      const open = b.getAttribute("aria-expanded") !== "true";
      $$(".faq-item button").forEach(function (o) {
        o.setAttribute("aria-expanded", "false");
        o.closest(".faq-item").classList.remove("open");
      });
      b.setAttribute("aria-expanded", String(open));
      b.closest(".faq-item").classList.toggle("open", open);
    });
  });

  /* 7. FLOATING WHATSAPP QUICK-CHAT (Auto-injected on every page) */
  if (site.whatsapp) {
    const wa = document.createElement("a");
    wa.className = "wa-float";
    wa.href = buildWaUrl(site.whatsappMessage || "");
    wa.target = "_blank";
    wa.rel = "noopener";
    wa.setAttribute("aria-label", "Chat with THE BEYOND VISUALS on WhatsApp");
    wa.innerHTML =
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">' +
      '<path d="M20.52 3.48A11.86 11.86 0 0 0 12.05 0C5.5 0 .16 5.33.16 11.89c0 2.1.55 4.14 1.59 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.71 1.46h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.16-3.42-8.42zM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.9 6.99c0 5.46-4.44 9.91-9.88 9.91zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"/>' +
      '</svg><span>WhatsApp</span>';
    document.body.appendChild(wa);
  }

  /* 8. INTERACTIVE PACKAGE / SCOPE ESTIMATOR (services.html) */
  const est = $("#tbv-estimator");
  if (est) {
    let mode = "monthly";
    const items = {
      reels:      { label: "Reels / Shorts",   count: 8, max: 30, step: 1, service: "reels-shorts" },
      youtube:    { label: "YouTube Edits",    count: 2, max: 12, step: 1, service: "youtube-editing" },
      thumbnails: { label: "Thumbnails",       count: 4, max: 20, step: 1, service: "thumbnail-design" },
      graphics:   { label: "Posters / Social", count: 4, max: 20, step: 1, service: "graphic-design" }
    };
    const addons = new Set();

    const modeBtns = est.querySelectorAll("[data-mode]");
    const addonBtns = est.querySelectorAll("[data-addon]");
    const listOut = $("#est-list");
    const tierOut = $("#est-tier");
    const turnOut = $("#est-turnaround");
    const waLink = $("#est-wa");
    const formLink = $("#est-form");
    const resetBtn = $("#est-reset");

    function updateEstimator() {
      const selected = [];
      let units = 0;
      let topService = "other";
      let maxWeight = 0;

      Object.keys(items).forEach(function (key) {
        const it = items[key];
        const range = est.querySelector('[data-range="' + key + '"]');
        const valEl = est.querySelector('[data-val="' + key + '"]');
        if (range) range.value = String(it.count);
        if (valEl) valEl.textContent = String(it.count);
        if (it.count > 0) {
          selected.push(it.count + " " + it.label);
          const weight = key === "youtube" ? it.count * 3 : key === "reels" ? it.count * 1.5 : it.count;
          units += weight;
          if (weight > maxWeight) { maxWeight = weight; topService = it.service; }
        }
      });

      const addonList = Array.from(addons);
      const isRush = addons.has("Express 24-48h Delivery");

      /* Render live summary chips */
      listOut.innerHTML = "";
      const allLines = selected.concat(addonList);
      if (!allLines.length) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "est-empty";
        emptyLi.textContent = "Move any slider or pick an add-on to build your package.";
        listOut.appendChild(emptyLi);
      } else {
        allLines.forEach(function (txt) {
          const li = document.createElement("li");
          li.textContent = txt;
          listOut.appendChild(li);
        });
      }

      /* Smart tier & turnaround badge */
      let tier = "Custom Scope";
      let turnaround = "Depends on scope";
      if (allLines.length) {
        if (mode === "monthly") {
          tier = units >= 18 ? "Full Studio Retainer" : units >= 8 ? "Creator Growth Monthly" : "Starter Monthly Pack";
          turnaround = isRush ? "Priority 24-48h rolling drops" : "Weekly scheduled batch drops";
        } else {
          tier = units >= 15 ? "Campaign / Launch Bundle" : units >= 6 ? "Multi-Asset Project" : "Single Deliverable";
          turnaround = isRush ? "24-48 hrs express draft" : units >= 10 ? "5-7 business days" : "2-4 business days";
        }
      }
      tierOut.textContent = tier;
      turnOut.textContent = turnaround;

      /* Build pre-filled enquiry summary */
      const modeText = mode === "monthly" ? "Monthly Retainer" : "One-Time Project";
      const scopeText = allLines.length
        ? "Type: " + modeText + " (" + tier + ")\nDeliverables: " + (selected.length ? selected.join(", ") : "Custom") +
          (addonList.length ? "\nAdd-ons: " + addonList.join(", ") : "") +
          "\nTarget turnaround: " + turnaround
        : "I'd like a custom quote for a " + modeText.toLowerCase() + ".";

      waLink.href = buildWaUrl("Hi THE BEYOND VISUALS! Here's the custom package I built on your site:\n\n" + scopeText + "\n\nPlease share pricing & availability.");
      formLink.href = "contact.html?service=" + encodeURIComponent(topService) +
        (mode === "monthly" ? "&budget=monthly" : "") +
        "&message=" + encodeURIComponent("Custom package from Services Builder:\n" + scopeText);
    }

    modeBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        mode = b.dataset.mode;
        modeBtns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        updateEstimator();
      });
    });

    est.querySelectorAll("[data-range]").forEach(function (r) {
      r.addEventListener("input", function () {
        items[r.dataset.range].count = parseInt(r.value, 10) || 0;
        updateEstimator();
      });
    });

    est.querySelectorAll("[data-step]").forEach(function (b) {
      b.addEventListener("click", function () {
        const key = b.dataset.key;
        const delta = parseInt(b.dataset.step, 10);
        const it = items[key];
        it.count = Math.max(0, Math.min(it.max, it.count + delta));
        updateEstimator();
      });
    });

    addonBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        const name = b.dataset.addon;
        if (addons.has(name)) addons.delete(name);
        else addons.add(name);
        b.setAttribute("aria-pressed", String(addons.has(name)));
        updateEstimator();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        Object.keys(items).forEach(function (k) { items[k].count = 0; });
        addons.clear();
        addonBtns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        updateEstimator();
      });
    }

    updateEstimator();
  }
})();
