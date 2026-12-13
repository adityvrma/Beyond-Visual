/* =====================================================================
   THE BEYOND VISUALS — SMART PORTFOLIO ENGINE
   Features:
   - Auto aspect-ratio detection (9:16, 4:5, 1:1, 16:9) — zero manual crop
   - Category-adaptive grid layouts (Reels 9:16, Wide 16:9, Design 4:5)
   - Blurred Studio Stage for portrait items inside mixed "All" view
   - Desktop hover preview + Mobile center-screen IntersectionObserver preview
   - Instant Pro Lightbox (Original ratio MP4, YouTube/Vimeo, Before/After slider)
   - Full Case Study page support (project-template.html)
   ===================================================================== */
(function () {
  "use strict";

  const list = window.PROJECTS || [];
  const cats = window.CATEGORIES || {};
  const site = window.SITE || {};
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined && text !== null && text !== "") n.textContent = text;
    return n;
  }

  /* Classify aspect ratio into 4 clean buckets */
  function classifyRatio(ratioStr, w, h) {
    if (ratioStr && ratioStr !== "auto") {
      if (ratioStr === "9/16" || ratioStr === "9:16") return { orient: "vertical", label: "9:16" };
      if (ratioStr === "4/5" || ratioStr === "4:5" || ratioStr === "3/4") return { orient: "portrait", label: ratioStr.replace("/", ":") };
      if (ratioStr === "1/1" || ratioStr === "1:1") return { orient: "square", label: "1:1" };
      return { orient: "landscape", label: ratioStr.replace("/", ":") };
    }
    if (w && h) {
      const r = w / h;
      if (r < 0.72) return { orient: "vertical", label: "9:16" };
      if (r < 0.92) return { orient: "portrait", label: "4:5" };
      if (r <= 1.12) return { orient: "square", label: "1:1" };
      return { orient: "landscape", label: "16:9" };
    }
    return { orient: "landscape", label: "" };
  }

  /* Parse YouTube (watch, youtu.be, shorts, embed) or Vimeo URLs cleanly */
  function parseEmbed(url) {
    if (!url) return null;
    const ytShort = url.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (ytShort) return { src: "https://www.youtube-nocookie.com/embed/" + ytShort[1] + "?autoplay=1&rel=0", vertical: true };

    const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (yt) return { src: "https://www.youtube-nocookie.com/embed/" + yt[1] + "?autoplay=1&rel=0", vertical: false };

    const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeo) return { src: "https://player.vimeo.com/video/" + vimeo[1] + "?autoplay=1&title=0&byline=0&portrait=0", vertical: false };

    return null;
  }

  /* Build interactive Before / After comparison slider */
  function buildBeforeAfter(beforeSrc, afterSrc, title) {
    const wrap = el("div", "ba-wrap");
    wrap.style.setProperty("--pos", "50%");

    const beforeImg = el("img", "ba-img ba-before");
    beforeImg.src = beforeSrc;
    beforeImg.alt = title + " — Before";

    const afterImg = el("img", "ba-img ba-after");
    afterImg.src = afterSrc;
    afterImg.alt = title + " — After";

    const divider = el("div", "ba-divider");
    divider.setAttribute("aria-hidden", "true");
    divider.appendChild(el("span", "ba-handle", "\u2194"));

    const tagBefore = el("span", "ba-tag ba-tag-before", "Before");
    const tagAfter = el("span", "ba-tag ba-tag-after", "After");

    const range = el("input", "ba-range");
    range.type = "range";
    range.min = "0";
    range.max = "100";
    range.value = "50";
    range.setAttribute("aria-label", "Compare Before and After");
    range.addEventListener("input", function () {
      wrap.style.setProperty("--pos", range.value + "%");
    });

    wrap.append(beforeImg, afterImg, divider, tagBefore, tagAfter, range);
    return wrap;
  }

  /* WhatsApp pre-filled enquiry link */
  function getWhatsappHref(project) {
    const base = site.whatsapp || "";
    const msg = "Hi THE BEYOND VISUALS! I saw '" + project.title + "' (" + (cats[project.category] || project.category) + ") on your portfolio and would like to discuss a similar project.";
    if (base.indexOf("wa.me") !== -1) {
      return base + (base.indexOf("?") === -1 ? "?" : "&") + "text=" + encodeURIComponent(msg);
    }
    return "contact.html?service=" + encodeURIComponent(project.category);
  }

  /* Category -> optimal gallery layout mode */
  function layoutForFilter(key) {
    if (key === "reels") return "reels";
    if (key === "youtube" || key === "video" || key === "thumbnail") return "wide";
    if (key === "branding" || key === "graphic" || key === "social") return "design";
    return "all";
  }

  /* =====================================================================
     PRO LIGHTBOX MODAL (Auto-injected once on gallery pages)
     ===================================================================== */
  let lightboxEl = null;
  let activePool = list.slice();
  let activeIndex = 0;

  function ensureLightbox() {
    if (lightboxEl) return lightboxEl;
    const lb = el("div", "lb");
    lb.id = "tbv-lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-labelledby", "lb-title");
    lb.hidden = true;

    lb.innerHTML =
      '<div class="lb-backdrop" data-close></div>' +
      '<div class="lb-dialog">' +
        '<button class="lb-close" type="button" aria-label="Close preview" data-close>\u00D7</button>' +
        '<div class="lb-stage" id="lb-stage"></div>' +
        '<div class="lb-info">' +
          '<div class="lb-top">' +
            '<span class="lb-cat" id="lb-cat"></span>' +
            '<span class="lb-metric" id="lb-metric" hidden></span>' +
          '</div>' +
          '<h2 class="lb-title" id="lb-title"></h2>' +
          '<p class="lb-summary" id="lb-summary"></p>' +
          '<p class="lb-meta" id="lb-meta"></p>' +
          '<div class="lb-actions">' +
            '<a class="btn btn-primary btn-sm" id="lb-wa" target="_blank" rel="noopener">Want Similar Work \u2192</a>' +
            '<a class="btn btn-ghost btn-sm" id="lb-case">Full Case Study</a>' +
          '</div>' +
          '<div class="lb-nav">' +
            '<button class="lb-step" type="button" id="lb-prev">\u2190 Prev</button>' +
            '<span class="lb-count" id="lb-count"></span>' +
            '<button class="lb-step" type="button" id="lb-next">Next \u2192</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(lb);

    lb.addEventListener("click", function (e) {
      if (e.target.closest("[data-close]")) closeLightbox();
    });
    lb.querySelector("#lb-prev").addEventListener("click", function () { stepLightbox(-1); });
    lb.querySelector("#lb-next").addEventListener("click", function () { stepLightbox(1); });

    document.addEventListener("keydown", function (e) {
      if (!lightboxEl || lightboxEl.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      else if (e.key === "ArrowRight") stepLightbox(1);
    });

    lightboxEl = lb;
    return lb;
  }

  function renderLightbox(p) {
    const lb = ensureLightbox();
    const stage = lb.querySelector("#lb-stage");
    stage.innerHTML = "";

    const embed = parseEmbed(p.youtubeUrl);
    const playSrc = p.fullVideo || p.previewVideo || p.video || "";
    const ratioInfo = classifyRatio(p.ratio);

    if (p.beforeImage) {
      stage.appendChild(buildBeforeAfter(p.beforeImage, p.image, p.title));
    } else if (embed) {
      const box = el("div", "lb-embed" + (embed.vertical || ratioInfo.orient === "vertical" ? " lb-embed--vertical" : ""));
      const ifr = document.createElement("iframe");
      ifr.src = embed.src;
      ifr.title = p.title;
      ifr.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen";
      ifr.allowFullscreen = true;
      box.appendChild(ifr);
      stage.appendChild(box);
    } else if (playSrc) {
      const v = el("video", "lb-video");
      v.controls = true;
      v.playsInline = true;
      v.autoplay = !reduced;
      v.poster = p.image;
      v.src = playSrc;
      stage.appendChild(v);
    } else {
      const img = el("img", "lb-image");
      img.src = p.image;
      img.alt = p.title;
      stage.appendChild(img);
    }

    lb.querySelector("#lb-cat").textContent = cats[p.category] || p.category;
    const metricEl = lb.querySelector("#lb-metric");
    if (p.metric) {
      metricEl.textContent = p.metric;
      metricEl.hidden = false;
    } else {
      metricEl.hidden = true;
    }

    lb.querySelector("#lb-title").textContent = p.title;
    lb.querySelector("#lb-summary").textContent = p.summary || "";
    const metaParts = [p.tools, p.year].filter(Boolean);
    lb.querySelector("#lb-meta").textContent = metaParts.join("  \u00B7  ");

    const waBtn = lb.querySelector("#lb-wa");
    waBtn.href = getWhatsappHref(p);

    const caseBtn = lb.querySelector("#lb-case");
    if (p.hasCaseStudy === false) {
      caseBtn.hidden = true;
    } else {
      caseBtn.hidden = false;
      caseBtn.href = "project-template.html?project=" + encodeURIComponent(p.id);
    }

    const showNav = activePool.length > 1;
    lb.querySelector("#lb-prev").hidden = !showNav;
    lb.querySelector("#lb-next").hidden = !showNav;
    lb.querySelector("#lb-count").textContent = showNav ? (activeIndex + 1) + " / " + activePool.length : "";
  }

  function openLightbox(projectId, pool) {
    activePool = pool && pool.length ? pool : list;
    const idx = activePool.findIndex(function (item) { return item.id === projectId; });
    activeIndex = idx >= 0 ? idx : 0;

    const lb = ensureLightbox();
    renderLightbox(activePool[activeIndex]);
    lb.hidden = false;
    requestAnimationFrame(function () { lb.classList.add("open"); });
    document.documentElement.classList.add("lb-open");
    lb.querySelector(".lb-close").focus({ preventScroll: true });
  }

  function stepLightbox(delta) {
    if (activePool.length < 2) return;
    activeIndex = (activeIndex + delta + activePool.length) % activePool.length;
    renderLightbox(activePool[activeIndex]);
  }

  function closeLightbox() {
    if (!lightboxEl || lightboxEl.hidden) return;
    lightboxEl.classList.remove("open");
    document.documentElement.classList.remove("lb-open");
    setTimeout(function () {
      if (!lightboxEl.classList.contains("open")) {
        lightboxEl.querySelector("#lb-stage").innerHTML = "";
        lightboxEl.hidden = true;
      }
    }, 240);
  }

  /* =====================================================================
     GALLERY CARDS + AUTO RATIO + FILTERS (index.html & work.html)
     ===================================================================== */
  const gallery = document.getElementById("gallery");
  if (gallery) {
    const limit = parseInt(gallery.dataset.limit, 10) || list.length;
    const shownList = list.slice(0, limit);
    let currentFilter = "all";

    /* Mobile scroll auto-preview observer (plays 1 centered video gently) */
    let mobileObserver = null;
    if (!canHover && !reduced && "IntersectionObserver" in window) {
      mobileObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          const cardEl = entry.target;
          const vid = cardEl.querySelector("video.card-vid");
          if (!vid) return;
          if (entry.isIntersecting) {
            const pr = vid.play();
            if (pr) pr.then(function () { cardEl.classList.add("playing"); }).catch(function () {});
          } else {
            vid.pause();
            cardEl.classList.remove("playing");
          }
        });
      }, { threshold: 0.72 });
    }

    function buildCard(p) {
      const a = el("a", "card");
      a.href = "project-template.html?project=" + encodeURIComponent(p.id);
      a.dataset.category = p.category;
      a.dataset.id = p.id;

      const media = el("div", "card-media");

      /* Blurred backdrop image (only visible when vertical/portrait sits inside All view) */
      const bg = el("img", "card-bg");
      bg.src = p.image;
      bg.alt = "";
      bg.loading = "lazy";
      bg.setAttribute("aria-hidden", "true");
      media.appendChild(bg);

      /* Primary crisp thumbnail */
      const img = el("img", "card-img");
      img.loading = "lazy";
      img.alt = (p.demo ? "Demo placeholder: " : "") + p.title;
      img.src = p.image;
      media.appendChild(img);

      /* Ratio classification + auto-detect fallback */
      const applyRatio = function (w, h) {
        const info = classifyRatio(p.ratio, w, h);
        a.dataset.orient = info.orient;
      };
      applyRatio(p.width, p.height);
      if (!p.ratio || p.ratio === "auto") {
        if (img.complete && img.naturalWidth) applyRatio(img.naturalWidth, img.naturalHeight);
        else img.addEventListener("load", function () { applyRatio(img.naturalWidth, img.naturalHeight); });
      }

      /* Hover / Mobile preview video (uses lightweight previewVideo) */
      const prevSrc = p.previewVideo || p.video || "";
      if (prevSrc && !reduced) {
        const v = el("video", "card-vid");
        v.muted = true;
        v.loop = true;
        v.playsInline = true;
        v.preload = "none";
        v.src = prevSrc;
        v.setAttribute("aria-hidden", "true");
        media.appendChild(v);

        if (canHover) {
          const start = function () {
            const pr = v.play();
            if (pr) {
              pr.then(function () {
                if (a.matches(":hover, :focus-visible")) a.classList.add("playing");
                else v.pause();
              }).catch(function () {});
            }
          };
          const stop = function () { v.pause(); a.classList.remove("playing"); };
          a.addEventListener("mouseenter", start);
          a.addEventListener("mouseleave", stop);
          a.addEventListener("focus", start);
          a.addEventListener("blur", stop);
        } else if (mobileObserver) {
          mobileObserver.observe(a);
        }
      }

      /* Top-left badges (Demo / Result Metric) */
      const leftBadges = el("div", "card-badges");
      if (p.metric) leftBadges.appendChild(el("span", "badge badge-metric", p.metric));
      else if (p.demo) leftBadges.appendChild(el("span", "badge", "Demo"));
      if (leftBadges.children.length) media.appendChild(leftBadges);

      /* Top-right badges (Video / Before-After) */
      const rightBadges = el("div", "card-badges card-badges-right");
      if (p.beforeImage) rightBadges.appendChild(el("span", "badge badge-ba", "\u2194 Compare"));
      else if (prevSrc || p.fullVideo || p.youtubeUrl) rightBadges.appendChild(el("span", "badge badge-video", "\u25B6 Play"));
      if (rightBadges.children.length) media.appendChild(rightBadges);

      /* Card text body */
      const body = el("div", "card-body");
      body.appendChild(el("span", "card-cat", cats[p.category] || p.category));
      body.appendChild(el("h3", "", p.title));
      a.append(media, body);

      /* Click opens instant Pro Lightbox (Ctrl/Cmd/Middle-click still opens Case Study tab) */
      a.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        e.preventDefault();
        const pool = currentFilter === "all"
          ? shownList
          : shownList.filter(function (item) { return item.category === currentFilter; });
        openLightbox(p.id, pool);
      });

      return a;
    }

    const cards = shownList.map(buildCard);
    cards.forEach(function (c) { gallery.appendChild(c); });

    const bar = document.querySelector(".filters");
    const status = document.getElementById("filter-status");
    const empty = el("p", "empty", "No projects in this category yet.");
    empty.hidden = true;
    gallery.after(empty);

    let timer;
    const apply = function (key, animate) {
      currentFilter = key;
      bar.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.filter === key));
      });

      const swap = function () {
        let shown = 0;
        cards.forEach(function (c) {
          const ok = key === "all" || c.dataset.category === key;
          c.hidden = !ok;
          if (ok) c.style.setProperty("--i", shown++);
        });

        gallery.dataset.layout = layoutForFilter(key);
        gallery.classList.toggle("single", shown === 1);
        gallery.classList.toggle("two", shown === 2);
        gallery.classList.remove("leaving");

        if (animate) {
          gallery.classList.remove("entering");
          void gallery.offsetWidth;
          gallery.classList.add("entering");
        }
        empty.hidden = shown > 0;
        if (status) status.textContent = shown + (shown === 1 ? " project shown" : " projects shown");
      };

      clearTimeout(timer);
      if (animate && !reduced) {
        gallery.classList.add("leaving");
        timer = setTimeout(swap, 200);
      } else {
        swap();
      }
    };

    [["all", "All"]].concat(Object.keys(cats).map(function (k) { return [k, cats[k]]; })).forEach(function (f) {
      const b = el("button", "filter", f[1]);
      b.type = "button";
      b.dataset.filter = f[0];
      b.addEventListener("click", function () { apply(f[0], true); });
      bar.appendChild(b);
    });

    const wanted = new URLSearchParams(location.search).get("filter");
    apply(cats[wanted] ? wanted : "all", false);
  }

  /* =====================================================================
     CASE STUDY PAGE (project-template.html)
     ===================================================================== */
  const titleEl = document.getElementById("p-title");
  if (titleEl && list.length) {
    const id = new URLSearchParams(location.search).get("project");
    const index = list.findIndex(function (p) { return p.id === id; });
    if (index < 0) return;
    const p = list[index];

    const set = function (k, v) {
      const node = document.getElementById(k);
      if (node) node.textContent = v || "";
    };

    titleEl.textContent = p.title;
    document.title = p.title + " | THE BEYOND VISUALS.";
    set("p-cat", cats[p.category] || p.category);
    set("p-meta-cat", cats[p.category] || p.category);
    ["summary", "services", "tools", "year", "brief", "approach", "outcome"].forEach(function (k) {
      set("p-" + k, p[k]);
    });

    const notice = document.getElementById("p-notice");
    if (notice) notice.hidden = !p.demo;

    const box = document.getElementById("p-media");
    box.innerHTML = "";
    const embed = parseEmbed(p.youtubeUrl);
    const playSrc = p.fullVideo || p.previewVideo || p.video || "";

    if (p.beforeImage) {
      box.appendChild(buildBeforeAfter(p.beforeImage, p.image, p.title));
    } else if (embed) {
      const wrap = el("div", "lb-embed" + (embed.vertical ? " lb-embed--vertical" : ""));
      const ifr = document.createElement("iframe");
      ifr.src = embed.src.replace("autoplay=1", "autoplay=0");
      ifr.title = p.title;
      ifr.allowFullscreen = true;
      wrap.appendChild(ifr);
      box.appendChild(wrap);
    } else if (playSrc) {
      const v = el("video");
      v.controls = true;
      v.playsInline = true;
      v.preload = "metadata";
      v.poster = p.image;
      v.src = playSrc;
      box.appendChild(v);
    } else {
      const img = el("img");
      img.src = p.image;
      img.alt = (p.demo ? "Demo placeholder: " : "") + p.title;
      box.appendChild(img);
    }

    const g = document.getElementById("p-gallery");
    if (g) {
      (p.gallery || []).forEach(function (src, n) {
        const im = el("img");
        im.loading = "lazy";
        im.src = src;
        im.alt = p.title + " image " + (n + 1);
        g.appendChild(im);
      });
    }

    [["p-prev", -1, "\u2190 "], ["p-next", 1, ""]].forEach(function (x) {
      const o = list[(index + x[1] + list.length) % list.length];
      const link = document.getElementById(x[0]);
      if (!link) return;
      link.href = "project-template.html?project=" + encodeURIComponent(o.id);
      link.textContent = x[2] + o.title + (x[1] > 0 ? " \u2192" : "");
    });
  }
})();