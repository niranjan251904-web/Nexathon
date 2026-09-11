/* ============================================================
   NEXATHON 2026 — Interactions
   ============================================================ */
(function () {
  "use strict";

  var CFG = window.NEXATHON_CONFIG || {};
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- helpers ---------- */
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- Ticker: render + duplicate for seamless loop ---------- */
  var tickerTrack = qs("#tickerTrack");
  if (tickerTrack && CFG.TICKER_ITEMS && CFG.TICKER_ITEMS.length) {
    var items = CFG.TICKER_ITEMS;
    var span = document.createElement("span");
    // first copy
    items.forEach(function (t) {
      var s = document.createElement("span");
      s.textContent = t;
      tickerTrack.appendChild(s);
    });
    // second copy for the -50% loop
    items.forEach(function (t) {
      var s = document.createElement("span");
      s.textContent = t;
      tickerTrack.appendChild(s);
    });
    // separator diamonds
    qsa("span", tickerTrack).forEach(function (s) {
      var d = document.createElement("em");
      d.textContent = " ✦ ";
      s.appendChild(d);
    });
  }

  /* ---------- Mobile menu (overlay) ---------- */
  var hamburger = qs("#hamburger");
  var mobileMenu = qs("#mobileMenu");
  var menuClose = qs("#mobileMenuClose");

  function openMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.add("open");
    mobileMenu.setAttribute("aria-hidden", "false");
    if (hamburger) hamburger.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("menu-open"); // lock scroll
    // stagger link reveal: nth-child delays handled in CSS via li transitions
  }
  function closeMobileMenu() {
    if (!mobileMenu) return;
    mobileMenu.classList.remove("open");
    mobileMenu.setAttribute("aria-hidden", "true");
    if (hamburger) hamburger.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("menu-open");
  }

  if (hamburger && mobileMenu) {
    hamburger.addEventListener("click", function () {
      if (mobileMenu.classList.contains("open")) closeMobileMenu();
      else openMobileMenu();
    });
    if (menuClose) menuClose.addEventListener("click", closeMobileMenu);
    // close menu when any link is clicked
    qsa("a", mobileMenu).forEach(function (a) {
      a.addEventListener("click", closeMobileMenu);
    });
    // escape closes the menu
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closeMobileMenu();
    });
  }

  /* ---------- Scrollspy: active nav link (frame-throttled) ---------- */
  var spyLinks = qsa("[data-spy]");
  var sections = spyLinks.map(function (a) {
    var id = a.getAttribute("href");
    return id.length > 1 ? { id: id, link: a, el: qs(id) } : null;
  }).filter(Boolean);

  var spyQueued = false;
  function onScrollSpy() {
    if (spyQueued) return;
    spyQueued = true;
    requestAnimationFrame(function () {
      spyQueued = false;
      var offset = 140; // sticky nav clearance
      var current = sections[0]; // default: Home
      sections.forEach(function (s) {
        if (s.el && s.el.getBoundingClientRect().top <= offset) current = s;
      });
      spyLinks.forEach(function (l) { l.classList.remove("active"); });
      if (current && current.link) {
        current.link.classList.add("active");
      }
    });
  }
  window.addEventListener("scroll", onScrollSpy, { passive: true });
  onScrollSpy();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = qsa(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); ro.unobserve(e.target); }
      });
    }, { threshold: 0.05, rootMargin: "0px 0px 80px 0px" }); // reveal ~80px before it enters view
    revealEls.forEach(function (el) { ro.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Pause ticker when off-screen (saves GPU while scrolling) ---------- */
  var tickerWrap = qs(".ticker");
  if (tickerWrap && tickerTrack && "IntersectionObserver" in window) {
    var tickerWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        tickerTrack.style.animationPlayState = e.isIntersecting ? "running" : "paused";
      });
    }, { threshold: 0.05 });
    tickerWatch.observe(tickerWrap);
  }

  /* ---------- Problem card expansion ---------- */
  qsa(".ps-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-target");
      var more = qs("#" + targetId);
      var card = btn.closest(".ps-card");
      if (!more || !card) return;
      var open = card.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open && more.scrollIntoView && window.innerWidth < 900) {
        more.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  });

  /* ---------- Judging: animated counters + progress bars ---------- */
  var judgeNums = qsa(".judg-num[data-count]");
  var fills = qsa(".judg-bar .fill");

  function animateCount(el, target) {
    var dur = 1100, start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var ease = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * ease));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window && !reduceMotion) {
    var jo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        jo.unobserve(el);
        var span = qs("span", el);
        var target = parseInt(el.getAttribute("data-count"), 10);
        if (span) animateCount(span, target);
        var card = el.closest(".judg-card");
        if (card) { qsa(".fill", card).forEach(function (f) { f.style.width = (f.getAttribute("data-fill") || "25") + "%"; }); }
      });
    }, { threshold: .4 });
    judgeNums.forEach(function (el) { jo.observe(el); });
  } else {
    judgeNums.forEach(function (el) {
      var span = qs("span", el);
      if (span) span.textContent = el.getAttribute("data-count");
      var card = el.closest(".judg-card");
      if (card) qsa(".fill", card).forEach(function (f) { f.style.width = (f.getAttribute("data-fill") || "25") + "%"; });
    });
  }

  /* ---------- Modules rendered from config.js ---------- */
  var modGrid = qs("#modGrid");
  if (modGrid && CFG.MODULES && CFG.MODULES.length) {
    CFG.MODULES.forEach(function (m) {
      var card = document.createElement("article");
      card.className = "mod-card reveal";
      var html = '<span class="mod-num">MOD ' + m.num + "</span>" +
        '<h3 class="mod-name">' + m.name + "</h3>" +
        '<p class="mod-desc">' + m.desc + "</p><ul class='mod-feats'>";
      m.features.forEach(function (f) { html += "<li>" + f + "</li>"; });
      html += "</ul>";
      card.innerHTML = html;
      modGrid.appendChild(card);
      revealEls.push(card);
      if (ro) ro.observe(card); else card.classList.add("in");
    });
  }

  /* ---------- Submission zone rendered from config.js ---------- */
  var subZone = qs("#submissionZone");
  if (subZone && CFG.SHOW_SUBMISSION_SECTION && CFG.SUBMISSION_REQUIREMENTS && CFG.SUBMISSION_REQUIREMENTS.items && CFG.SUBMISSION_REQUIREMENTS.items.length) {
    var req = CFG.SUBMISSION_REQUIREMENTS;
    var box = document.createElement("div");
    box.className = "submission-inner";
    var html2 = '<section class="section section-paper"><div class="wrap submission-inner">' +
      '<span class="submission-tag mono">[INFO FOR PARTICIPANTS]</span>' +
      '<h3>Submission Requirements</h3><p>' + req.intro + "</p><ul>";
    req.items.forEach(function (it) { html2 += "<li>" + it + "</li>"; });
    html2 += "</ul></div></section>";
    box.innerHTML = html2;
    subZone.appendChild(box);
    subZone.classList.add("on");
  }

  /* ---------- Register button ---------- */
  var regBtn = qs("[data-register]");
  if (regBtn) {
    regBtn.addEventListener("click", function () {
      if (CFG.REGISTRATION_URL) {
        window.open(CFG.REGISTRATION_URL, "_blank", "noopener");
      } else {
        toast("Registration opens soon. Save the date — build your team now.");
      }
    });
  }

  /* ---------- Toast ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3200);
  }

  /* ---------- Footer year ---------- */
  var yr = qs("#year");
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ---------- Sample website links (from config) ---------- */
  qsa(".sample-link").forEach(function (a) {
    var key = a.getAttribute("data-key");
    var url = (CFG.SAMPLE_LINKS && CFG.SAMPLE_LINKS[key]) || "";
    if (url) {
      a.href = url;
      a.setAttribute("aria-label", "View sample website for " + key + " (opens in new tab)");
    } else {
      a.classList.add("disabled");
      a.setAttribute("aria-disabled", "true");
      a.addEventListener("click", function (ev) { ev.preventDefault(); });
      a.title = "Sample website link coming soon.";
      var arrow = qs("span.btn-arrow", a);
      if (arrow) arrow.textContent = "◌";
    }
  });
})();