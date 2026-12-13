/* Motion: headline reveal, scroll reveals, parallax, timeline, cursor.
   Written in plain JavaScript, so no animation library is needed.
   Everything here is skipped or simplified for "reduce motion" users. */
(function () {
  "use strict";
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Split headlines into words for a staggered entrance */
  var n = 0;
  function split(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (c) {
      if (c.nodeType === 1) return split(c);
      if (c.nodeType !== 3) return;
      var f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part.trim()) return f.appendChild(document.createTextNode(part));
        var o = document.createElement("span"), i = document.createElement("span");
        o.className = "word"; i.textContent = part; i.style.setProperty("--w", n++);
        o.appendChild(i); f.appendChild(o);
      });
      node.replaceChild(f, c);
    });
  }
  $$(".split").forEach(function (h) { n = 0; split(h); h.classList.add("is-split"); });

  /* Scroll reveals */
  var items = $$(".reveal");
  if (reduced || !("IntersectionObserver" in window)) items.forEach(function (i) { i.classList.add("in"); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.filter(function (e) { return e.isIntersecting; }).forEach(function (e, k) {
        e.target.style.transitionDelay = Math.min(k * 80, 320) + "ms";
        e.target.classList.add("in"); io.unobserve(e.target);
        setTimeout(function () { e.target.style.transitionDelay = ""; }, 1200);
      });
    }, { threshold: 0.08 });
    items.forEach(function (i) { io.observe(i); });
  }

  /* Muted hero preview */
  $$("video.ambient").forEach(function (v) {
    if (reduced) return;
    var p = v.play(); if (p) p.catch(function () {});
  });

  /* Timeline progress + gentle parallax */
  var line = document.querySelector(".process .line i"), layers = reduced ? [] : $$("[data-parallax]"), busy = false;
  function frame() {
    if (line) {
      var r = line.parentNode.getBoundingClientRect();
      line.style.transform = "scaleY(" + (reduced ? 1 : Math.max(0, Math.min(1, (window.innerHeight * 0.7 - r.top) / r.height))) + ")";
    }
    if (window.innerWidth > 768) layers.forEach(function (l) {
      l.style.translate = "0 " + Math.max(-60, Math.min(60, window.scrollY * parseFloat(l.dataset.parallax))).toFixed(1) + "px";
    });
    else layers.forEach(function (l) { l.style.translate = ""; });
    busy = false;
  }
  function queue() { if (!busy) { busy = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  frame();

  if (!fine || reduced) return;

  /* Custom cursor ring (the normal pointer stays visible for accessibility) */
  var ring = document.createElement("div");
  ring.className = "cursor"; ring.setAttribute("aria-hidden", "true");
  document.body.appendChild(ring);
  var x = 0, y = 0, cx = 0, cy = 0, running = false;
  function move() {
    cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
    ring.style.translate = cx + "px " + cy + "px";
    if (Math.abs(x - cx) + Math.abs(y - cy) > 0.3) requestAnimationFrame(move); else running = false;
  }
  document.addEventListener("pointermove", function (e) {
    x = e.clientX; y = e.clientY;
    ring.classList.add("on");
    ring.classList.toggle("big", !!e.target.closest("a, button, select, input, textarea"));
    if (!running) { running = true; requestAnimationFrame(move); }
  });
  document.documentElement.addEventListener("mouseleave", function () { ring.classList.remove("on"); });

  /* Magnetic buttons */
  $$(".btn").forEach(function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      b.style.translate = (e.clientX - r.left - r.width / 2) * 0.12 + "px " + (e.clientY - r.top - r.height / 2) * 0.2 + "px";
    });
    b.addEventListener("pointerleave", function () { b.style.translate = ""; });
  });
})();
