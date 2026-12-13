/* Navigation, links, showreel player, FAQ, progress bar and back-to-top. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var site = window.SITE || {};

  /* Contact details from config.js */
  $$("[data-link]").forEach(function (a) {
    var k = a.dataset.link;
    if (!site[k]) return;
    if (k === "email") { a.href = "mailto:" + site.email; a.textContent = site.email; }
    else a.href = site[k];
  });
  $$("[data-year]").forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* Mobile menu */
  var burger = $(".burger"), menu = $("#menu"), root = document.documentElement;
  var rest = $$("main, .footer, .to-top");
  function setMenu(open) {
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    rest.forEach(function (n) { n.inert = open; });
  }
  burger.addEventListener("click", function () { setMenu(!root.classList.contains("menu-open")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && root.classList.contains("menu-open")) { setMenu(false); burger.focus(); }
  });
  window.matchMedia("(min-width: 1025px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });

  /* Scroll: nav blur, progress bar, back-to-top */
  var nav = $(".nav"), bar = $(".progress"), top = $(".to-top"), ticking = false;
  function onScroll() {
    var y = window.scrollY, max = root.scrollHeight - window.innerHeight;
    nav.classList.toggle("scrolled", y > 30);
    bar.style.transform = "scaleX(" + (max > 0 ? Math.min(y / max, 1) : 0) + ")";
    top.classList.toggle("show", y > 700);
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  top.addEventListener("click", function () { window.scrollTo({ top: 0 }); });

  /* Home page: highlight "Our Work", "Services"... while those sections are on screen */
  if ($(".hero") && "IntersectionObserver" in window) {
    var map = { work: "work.html", services: "services.html", about: "about.html", contact: "contact.html" };
    var mark = function (href) {
      $$("#menu li a").forEach(function (a) {
        var on = a.getAttribute("href") === href;
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", href === "index.html" ? "page" : "location");
        else a.removeAttribute("aria-current");
      });
    };
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) mark(map[e.target.id] || "index.html"); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main > section").forEach(function (s) { seen.observe(s); });
  }

  /* Showreel player */
  var reel = $("#reel");
  if (reel) {
    var box = reel.closest(".player"), overlay = box.querySelector(".player-overlay"),
        toggle = box.querySelector(".player-toggle"), fill = box.querySelector(".player-track i"),
        time = box.querySelector(".player-time"), error = $(".player-error");
    var flip = function () { if (reel.paused) { var p = reel.play(); if (p) p.catch(function () {}); } else reel.pause(); };
    overlay.addEventListener("click", function () { flip(); toggle.focus({ preventScroll: true }); });
    toggle.addEventListener("click", flip);
    reel.addEventListener("click", flip);
    reel.addEventListener("play", function () { box.classList.add("is-playing"); toggle.textContent = "Pause"; });
    reel.addEventListener("pause", function () { box.classList.remove("is-playing"); toggle.textContent = "Play"; });
    reel.addEventListener("timeupdate", function () {
      if (!reel.duration) return;
      fill.style.width = (reel.currentTime / reel.duration * 100) + "%";
      var s = Math.floor(reel.currentTime);
      time.textContent = Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2);
    });
    reel.querySelector("source").addEventListener("error", function () { error.hidden = false; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { if (!es[0].isIntersecting) reel.pause(); }).observe(box);
  }

  /* FAQ accordion */
  $$(".faq-item button").forEach(function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") !== "true";
      $$(".faq-item button").forEach(function (o) { o.setAttribute("aria-expanded", "false"); o.closest(".faq-item").classList.remove("open"); });
      b.setAttribute("aria-expanded", String(open));
      b.closest(".faq-item").classList.toggle("open", open);
    });
  });
})();
