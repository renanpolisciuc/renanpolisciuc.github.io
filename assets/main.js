/* Renan Polisciuc — website interactions (no dependencies). */
(function () {
  "use strict";
  var root = document.documentElement;
  var noanim = root.classList.contains("noanim");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) root.classList.add("reduce");
  root.classList.add("js");

  /* screenshot mode (?shot=<section id>): show only that section, used by ./site shots */
  var shot = root.getAttribute("data-shot");
  if (shot) {
    document.querySelectorAll("main > section").forEach(function (s) {
      var keep = shot === "top" ? (s.classList.contains("hero") || s.classList.contains("stats")) : s.id === shot;
      if (!keep) s.style.display = "none";
    });
    if (shot !== "top") document.querySelector(".footer").style.display = "none";
  }
  if (/[?&]menu\b/.test(location.search)) document.querySelector(".nav").classList.add("open");

  /* layout check (?overflowcheck): list elements wider than the viewport, used by ./site mobile */
  if (/[?&]overflowcheck\b/.test(location.search)) {
    window.addEventListener("load", function () {
      var vw = document.documentElement.clientWidth, bad = [];
      document.querySelectorAll("body *").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width && (r.right > vw + 1 || r.left < -1) && getComputedStyle(el).position !== "fixed") {
          var inHidden = el.closest(".nav-links, .hero-bg, .contact-glow, .glow, .sr-only, .skip");
          if (!inHidden) bad.push(el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : "") + " (" + Math.round(r.left) + "→" + Math.round(r.right) + ")");
        }
      });
      var report = JSON.stringify({ vw: vw, doc: document.documentElement.scrollWidth, bad: bad.slice(0, 15) });
      document.body.setAttribute("data-overflow", report);
      if (window.parent !== window) window.parent.postMessage({ overflow: report }, "*");
    });
  }

  /* theme toggle */
  var themeBtn = document.querySelector(".theme-toggle");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
  });

  /* sticky nav shadow + mobile menu */
  var nav = document.querySelector(".nav");
  var onScroll = function () { nav.classList.toggle("scrolled", window.scrollY > 8); };
  onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  var menuBtn = document.querySelector(".menu-toggle");
  if (menuBtn) {
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); });
    });
  }

  /* current section highlight in nav */
  var links = {};
  document.querySelectorAll('.nav-links a[href^="#"]').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });

  /* counters */
  function countUp(el) {
    var to = parseInt(el.getAttribute("data-to"), 10);
    if (isNaN(to) || noanim || reduce) { el.textContent = el.getAttribute("data-to"); return; }
    var start = null, dur = 1200;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    }
    el.textContent = "0";
    requestAnimationFrame(tick);
  }

  /* reveal on scroll */
  var terminal = document.querySelector(".terminal");
  if (noanim || reduce || !("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
    if (terminal) terminal.classList.add("play");
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        e.target.querySelectorAll(".count").forEach(countUp);
        if (e.target.contains(terminal)) terminal.classList.add("play");
        io.unobserve(e.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -40px 0px" });   // any visible pixel: very tall blocks (long articles) must also reveal
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
    // safety net: never leave content hidden (e.g. unusual layouts, print, slow devices)
    setTimeout(function () {
      document.querySelectorAll(".reveal:not(.in)").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add("in");
      });
    }, 1500);
  }

  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var a = links[e.target.id];
      if (a) a.classList.toggle("current", e.isIntersecting);
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });

  /* copy-link buttons (articles) */
  document.querySelectorAll(".copy-link").forEach(function (b) {
    b.addEventListener("click", function () {
      var url = b.getAttribute("data-url"), done = b.getAttribute("data-done"), label = b.innerHTML;
      var finish = function () { b.textContent = done; setTimeout(function () { b.innerHTML = label; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(finish, finish); else finish();
    });
  });

  /* cursor-following glow on cards */
  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (ev) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (ev.clientX - r.left) + "px");
      card.style.setProperty("--my", (ev.clientY - r.top) + "px");
    });
  });
})();
