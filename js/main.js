/* ==========================================================================
   NEXATHON 2026 - Unified Motion System (Lenis + GSAP + ScrollTrigger + 3D)
   --------------------------------------------------------------------------
   Single gsap.ticker loop drives Lenis smooth scroll and Three.js cubes.
   Shared easing/duration language, strict DOM-order ScrollTriggers,
   gsap.context() + gsap.matchMedia() cleanup, and reduced-motion safety.
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.NEXATHON_CONFIG || {};
  var MOTION = Object.assign(
    {
      ENABLE_PRELOADER: true,
      ENABLE_CUSTOM_CURSOR: true,
      ENABLE_MAGNETIC_BUTTONS: true,
      ENABLE_LENIS: true,
      ENABLE_3D: true,
      ENABLE_3D_POINTER: true,
      ENABLE_PARALLAX_LAYERS: true,
      ENABLE_MARQUEE: true,
      ENABLE_TEXT_SCRAMBLE: true,
      ENABLE_ABOUT_SCRUB: true,
      ENABLE_HORIZONTAL_BUILD: true,
      ENABLE_TRACK_MASKS: true,
      ENABLE_JUDGING_COUNT: true,
      ENABLE_THEME_SHIFT: true,
      ENABLE_GRAIN: true,
      ENABLE_FOOTER_SLIDE: true
    },
    CFG.MOTION_CONFIG || {}
  );

  /* ---------- Unified Easing & Duration Constants ---------- */
  var EASE = {
    enter: "power3.out",
    exit: "power3.inOut",
    scrub: "none",
    hover: "power2.out",
    elastic: "elastic.out(1, 0.5)"
  };

  var DUR = {
    ui: 0.35,
    scramble: 0.8,
    reveal: 1.0,
    shape: 1.4,
    transition: 1.3,
    stagger: 0.08
  };

  var prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isTouchDevice =
    window.matchMedia &&
    (window.matchMedia("(hover: none)").matches || window.matchMedia("(pointer: coarse)").matches);

  var pluginsRegistered = false;

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  /* ---------- Static Film Grain Toggle ---------- */
  var grainEl = qs(".film-grain");
  if (grainEl && !MOTION.ENABLE_GRAIN) {
    grainEl.style.display = "none";
  }

  /* ---------- Mobile Drawer ---------- */
  var menuToggle = qs("#menuToggle");
  var mobileDrawer = qs("#mobileDrawer");
  var menuClose = qs("#menuClose");
  var lenisInstance = null;

  function openDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add("open");
    mobileDrawer.setAttribute("aria-hidden", "false");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "true");
    document.documentElement.classList.add("menu-open");
    if (lenisInstance) lenisInstance.stop();
    if (menuClose) menuClose.focus();
  }

  function closeDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove("open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    document.documentElement.classList.remove("menu-open");
    if (lenisInstance) lenisInstance.start();
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", function () {
      if (mobileDrawer.classList.contains("open")) closeDrawer();
      else openDrawer();
    });
    if (menuClose) {
      menuClose.addEventListener("click", function () {
        closeDrawer();
        menuToggle.focus();
      });
    }
    qsa("a", mobileDrawer).forEach(function (link) {
      link.addEventListener("click", closeDrawer);
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && mobileDrawer.classList.contains("open")) {
        closeDrawer();
        menuToggle.focus();
      }
    });
  }

  /* ---------- Scrollspy ---------- */
  var spyLinks = qsa("[data-spy]");
  var spySections = spyLinks
    .map(function (a) {
      var id = a.getAttribute("href");
      return id && id.charAt(0) === "#" ? { id: id, el: qs(id) } : null;
    })
    .filter(Boolean);

  var spyQueued = false;
  function updateScrollSpy() {
    if (spyQueued) return;
    spyQueued = true;
    requestAnimationFrame(function () {
      spyQueued = false;
      var offset = 120;
      var activeId = spySections.length ? spySections[0].id : null;
      spySections.forEach(function (s) {
        if (s.el && s.el.getBoundingClientRect().top <= offset) {
          activeId = s.id;
        }
      });
      spyLinks.forEach(function (link) {
        link.classList.toggle("active", link.getAttribute("href") === activeId);
      });
    });
  }

  window.addEventListener("scroll", updateScrollSpy, { passive: true });
  updateScrollSpy();

  /* ---------- Anchor Links via lenis.scrollTo (duration 1.4, power3.out ease) ---------- */
  function lenisEaseOut(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  var handoffStRef = null;

  qsa('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (ev) {
      var href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      var target = qs(href);
      if (!target) return;
      if (lenisInstance) {
        ev.preventDefault();
        if (href === "#about" && handoffStRef) {
          var aboutScrollY = handoffStRef.start + (handoffStRef.end - handoffStRef.start) * 0.52;
          lenisInstance.scrollTo(aboutScrollY, {
            duration: 1.4,
            easing: lenisEaseOut
          });
          return;
        }
        lenisInstance.scrollTo(target, {
          offset: -64,
          duration: 1.4,
          easing: lenisEaseOut
        });
      }
    });
  });

  var refreshTimer = null;
  function scheduleScrollTriggerRefresh() {
    if (!window.ScrollTrigger) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(function () {
      window.ScrollTrigger.refresh();
    }, 300);
  }

  /* ---------- Problem Statements Accordion ---------- */
  qsa(".ps-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var targetId = btn.getAttribute("data-target");
      if (!targetId) return;
      var panel = qs("#" + targetId);
      var row = btn.closest(".problem-row");
      if (!panel || !row) return;
      var isOpen = row.classList.toggle("open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      var plus = qs(".plus", btn);
      if (plus) plus.textContent = isOpen ? "-" : "+";
      scheduleScrollTriggerRefresh();
    });
  });

  /* ---------- FAQ Accordion ---------- */
  qsa(".faq-trigger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = btn.closest(".faq-item");
      if (!item) return;
      var isOpen = item.classList.toggle("open");
      btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      var icon = qs(".faq-icon", btn);
      if (icon) icon.textContent = isOpen ? "-" : "+";
      scheduleScrollTriggerRefresh();
    });
  });

  /* ---------- Split About Copy Into Words ---------- */
  function splitAboutWords() {
    var aboutEl = qs("#aboutScrubText");
    if (!aboutEl) return;
    var text = aboutEl.textContent.trim();
    if (!text) return;
    var words = text.split(/\s+/);
    aboutEl.textContent = "";
    words.forEach(function (word) {
      var span = document.createElement("span");
      span.className = "about-word";
      span.textContent = word;
      aboutEl.appendChild(span);
      aboutEl.appendChild(document.createTextNode(" "));
    });
  }
  splitAboutWords();

  /* ---------- Modules Hydration (Skeleton Loaders + Optional Async Fetch) ---------- */
  var modGrid = qs("#modGrid");
  function renderModules(modules) {
    if (!modGrid || !Array.isArray(modules) || !modules.length) return;
    modGrid.innerHTML = "";

    modules.forEach(function (m) {
      var article = document.createElement("article");
      article.className = "module-panel";

      var inner = document.createElement("div");
      inner.className = "module-inner";

      var num = document.createElement("span");
      num.className = "module-num";
      num.textContent = "MOD " + (m.num || "");

      var title = document.createElement("h3");
      title.className = "module-title";
      title.textContent = m.name || "";

      var desc = document.createElement("p");
      desc.className = "module-desc";
      desc.textContent = m.desc || "";

      inner.appendChild(num);
      inner.appendChild(title);
      inner.appendChild(desc);

      if (Array.isArray(m.features) && m.features.length) {
        var list = document.createElement("ul");
        list.className = "module-features";
        m.features.forEach(function (feat) {
          var li = document.createElement("li");
          li.textContent = feat;
          list.appendChild(li);
        });
        inner.appendChild(list);
      }

      article.appendChild(inner);
      modGrid.appendChild(article);
    });
  }

  function hydrateModules() {
    if (!modGrid) return Promise.resolve();
    if (CFG.REMOTE_MODULES_URL) {
      return fetch(CFG.REMOTE_MODULES_URL)
        .then(function (res) {
          if (!res.ok) throw new Error("Failed to fetch modules");
          return res.json();
        })
        .then(function (data) {
          renderModules(Array.isArray(data) ? data : CFG.MODULES);
        })
        .catch(function () {
          renderModules(CFG.MODULES);
        });
    }
    renderModules(CFG.MODULES);
    return Promise.resolve();
  }

  /* ---------- Submission Requirements (Config-Driven) ---------- */
  var subZone = qs("#submissionZone");
  if (
    subZone &&
    CFG.SHOW_SUBMISSION_SECTION &&
    CFG.SUBMISSION_REQUIREMENTS &&
    Array.isArray(CFG.SUBMISSION_REQUIREMENTS.items) &&
    CFG.SUBMISSION_REQUIREMENTS.items.length
  ) {
    var req = CFG.SUBMISSION_REQUIREMENTS;
    var section = document.createElement("section");
    section.className = "section tone-light";
    section.setAttribute("data-tone", "light");

    var container = document.createElement("div");
    container.className = "container";

    var box = document.createElement("div");
    box.className = "submission-box";

    var tag = document.createElement("p");
    tag.className = "mono";
    tag.textContent = "PARTICIPANT SUBMISSION CHECKLIST";

    var heading = document.createElement("h2");
    heading.className = "section-title";
    heading.textContent = "Submission Requirements";

    var intro = document.createElement("p");
    intro.className = "section-lede";
    intro.textContent = req.intro || "";

    var ul = document.createElement("ul");
    ul.className = "submission-list";
    req.items.forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      ul.appendChild(li);
    });

    box.appendChild(tag);
    box.appendChild(heading);
    box.appendChild(intro);
    box.appendChild(ul);
    container.appendChild(box);
    section.appendChild(container);
    subZone.appendChild(section);
    subZone.classList.add("on");
  }

  /* ---------- Event Date & Monospace Countdown ---------- */
  var eventDateDisplay = qs("#eventDateDisplay");
  if (eventDateDisplay && CFG.EVENT_DATE_LABEL) {
    eventDateDisplay.textContent = CFG.EVENT_DATE_LABEL;
  }

  var countdownReadout = qs("#countdownReadout");
  var countdownLabel = qs("#countdownLabel");
  if (countdownReadout) {
    var parsedDate = CFG.EVENT_DATE ? Date.parse(CFG.EVENT_DATE) : NaN;
    if (!isNaN(parsedDate)) {
      var pad = function (n) {
        return n < 10 ? "0" + n : String(n);
      };
      var updateCountdown = function () {
        var diff = parsedDate - Date.now();
        if (diff <= 0) {
          if (countdownLabel) countdownLabel.textContent = "Event Status";
          countdownReadout.textContent = "EVENT LIVE OR CONCLUDED";
          return false;
        }
        var totalSec = Math.floor(diff / 1000);
        var days = Math.floor(totalSec / 86400);
        var hrs = Math.floor((totalSec % 86400) / 3600);
        var mins = Math.floor((totalSec % 3600) / 60);
        var secs = totalSec % 60;
        countdownReadout.textContent =
          pad(days) + "D : " + pad(hrs) + "H : " + pad(mins) + "M : " + pad(secs) + "S";
        return true;
      };
      if (updateCountdown()) {
        setInterval(updateCountdown, 1000);
      }
    } else {
      countdownReadout.textContent = "DATE TBA";
    }
  }

  /* ---------- Registration Buttons & Status ---------- */
  var registerStatus = qs("#registerStatus");
  if (registerStatus) {
    registerStatus.textContent = CFG.REGISTRATION_URL
      ? "Official registration link is open."
      : "Registration link will be published here once open.";
  }

  var toastEl = null;
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
    }, 3400);
  }

  qsa("[data-register]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      closeDrawer();
      if (CFG.REGISTRATION_URL) {
        window.open(CFG.REGISTRATION_URL, "_blank", "noopener");
      } else {
        var msg = "Registration opens soon. Form a team of 2 to 3 members and pick a brief.";
        if (registerStatus) registerStatus.textContent = msg;
        showToast(msg);
      }
    });
  });

  /* ---------- Sample Website Links ---------- */
  qsa(".sample-link").forEach(function (a) {
    var key = a.getAttribute("data-key");
    var url = (CFG.SAMPLE_LINKS && CFG.SAMPLE_LINKS[key]) || "";
    if (url) {
      a.href = url;
      a.setAttribute("aria-label", "View sample website for " + key + " (opens in new tab)");
    } else {
      a.classList.add("is-disabled");
      a.setAttribute("aria-disabled", "true");
      a.textContent = "Sample (Soon)";
      a.title = "Sample website link coming soon.";
      a.addEventListener("click", function (ev) {
        ev.preventDefault();
        showToast("Sample website link for " + key + " is coming soon.");
      });
    }
  });

  /* ---------- Contact & Social Links (Config-Driven) ---------- */
  var footerContact = qs("#footerContact");
  if (
    footerContact &&
    (CFG.CONTACT_EMAIL || (Array.isArray(CFG.SOCIAL_LINKS) && CFG.SOCIAL_LINKS.length))
  ) {
    footerContact.innerHTML = "";
    if (CFG.CONTACT_EMAIL) {
      var emailLi = document.createElement("li");
      var emailA = document.createElement("a");
      emailA.href = "mailto:" + CFG.CONTACT_EMAIL;
      emailA.textContent = CFG.CONTACT_EMAIL;
      emailLi.appendChild(emailA);
      footerContact.appendChild(emailLi);
    }
    if (Array.isArray(CFG.SOCIAL_LINKS)) {
      CFG.SOCIAL_LINKS.forEach(function (item) {
        if (!item || !item.url || !item.label) return;
        var li = document.createElement("li");
        var link = document.createElement("a");
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = item.label;
        li.appendChild(link);
        footerContact.appendChild(li);
      });
    }
  }

  /* ---------- Footer Year ---------- */
  var yearEl = qs("#year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Text Scramble (0.8s, once on enter) ---------- */
  function scrambleText(el, gsap) {
    var original = el.textContent;
    var glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/:";
    var state = { progress: 0 };
    gsap.to(state, {
      progress: 1,
      duration: DUR.scramble,
      ease: EASE.enter,
      onUpdate: function () {
        var resolvedCount = Math.floor(state.progress * original.length);
        var out = "";
        for (var i = 0; i < original.length; i++) {
          var ch = original.charAt(i);
          if (i < resolvedCount || ch === " " || ch === "/") {
            out += ch;
          } else {
            out += glyphs.charAt(Math.floor(Math.random() * glyphs.length));
          }
        }
        el.textContent = out;
      },
      onComplete: function () {
        el.textContent = original;
      }
    });
  }

  /* ---------- Preloader + Overlapping Hero Entrance + Page Load Slide ---------- */
  function playHeroEntrance(gsap) {
    gsap.set("[data-hero-line]", { willChange: "transform" });
    gsap.set("[data-hero-fade]", { willChange: "transform, opacity" });

    var heroEnterTl = gsap.timeline({
      onComplete: function () {
        gsap.set("[data-hero-line], [data-hero-fade], #mainContent", {
          clearProps: "willChange,transform"
        });
      }
    });

    heroEnterTl
      .from("#mainContent", {
        autoAlpha: 0,
        y: 18,
        duration: 0.6,
        ease: EASE.enter,
        clearProps: "opacity,visibility"
      }, 0)
      .from("[data-hero-line]", {
        yPercent: 110,
        duration: DUR.reveal,
        stagger: DUR.stagger,
        ease: EASE.enter
      }, 0.05)
      .from("[data-hero-fade]", {
        autoAlpha: 0,
        y: 24,
        duration: 0.9,
        stagger: DUR.stagger,
        ease: EASE.enter,
        clearProps: "opacity,visibility"
      }, 0.25);
  }

  function runPreloader(gsap, onRevealStart) {
    var preloader = qs("#preloader");
    var countEl = qs("#preloaderCount");
    var skipBtn = qs("#preloaderSkip");

    var seen = false;
    try {
      seen = sessionStorage.getItem("nx26_seen") === "1";
    } catch (e) {
      seen = false;
    }

    if (!preloader || !MOTION.ENABLE_PRELOADER || prefersReduced || seen) {
      if (preloader) preloader.classList.add("is-done");
      onRevealStart();
      return;
    }

    var revealTriggered = false;
    var triggerReveal = function () {
      if (revealTriggered) return;
      revealTriggered = true;
      onRevealStart();
    };

    var tl = gsap.timeline({
      onComplete: function () {
        preloader.classList.add("is-done");
        try {
          sessionStorage.setItem("nx26_seen", "1");
        } catch (e) {}
      }
    });

    var counter = { val: 0 };
    tl.to(counter, {
      val: 100,
      duration: 0.75,
      ease: EASE.enter,
      onUpdate: function () {
        if (!countEl) return;
        var n = Math.round(counter.val);
        countEl.textContent = (n < 10 ? "00" : n < 100 ? "0" : "") + n;
      }
    })
      .to(
        preloader,
        {
          yPercent: -100,
          duration: 1.0,
          ease: EASE.exit
        },
        0.7
      )
      // Hero reveals while the preloader curtain is still wiping up
      .call(triggerReveal, null, 1.05);

    if (skipBtn) {
      skipBtn.addEventListener("click", function () {
        tl.kill();
        preloader.classList.add("is-done");
        try {
          sessionStorage.setItem("nx26_seen", "1");
        } catch (e) {}
        triggerReveal();
      });
    }
  }

  /* ---------- Helper: Scrubbed Section Background Shift (30% Viewport Range) ---------- */
  function attachToneShift(gsap, sec, fromTone) {
    if (!MOTION.ENABLE_THEME_SHIFT || !sec) return;
    var tone = sec.getAttribute("data-tone");
    var colorMap = {
      dark: "#14130F",
      light: "#F2EEE6"
    };
    var targetBg = colorMap[tone];
    var startBg = colorMap[fromTone] || (tone === "dark" ? "#F2EEE6" : "#14130F");
    if (!targetBg) return;
    gsap.fromTo(
      document.body,
      { backgroundColor: startBg },
      {
        backgroundColor: targetBg,
        ease: EASE.scrub,
        immediateRender: false,
        overwrite: false,
        scrollTrigger: {
          trigger: sec,
          start: "top 65%",
          end: "top 35%",
          scrub: 1
        }
      }
    );
  }

  /* ---------- Helper: Masked Headings + 24px Body Stagger ---------- */
  function attachSectionHeadingReveal(gsap, sec) {
    if (!sec) return;
    var headings = qsa("[data-mask-heading]", sec);
    var bodies = qsa("[data-body-fade]", sec);
    if (!headings.length && !bodies.length) return;

    if (headings.length) gsap.set(headings, { yPercent: 110, willChange: "transform" });
    if (bodies.length) gsap.set(bodies, { autoAlpha: 0, y: 24, willChange: "transform, opacity" });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec,
        start: "top 82%",
        once: true
      },
      onComplete: function () {
        if (headings.length) gsap.set(headings, { clearProps: "willChange,transform" });
        if (bodies.length) gsap.set(bodies, { clearProps: "willChange,transform,opacity,visibility" });
      }
    });

    if (headings.length) {
      tl.to(headings, {
        yPercent: 0,
        duration: DUR.reveal,
        stagger: DUR.stagger,
        ease: EASE.enter
      }, 0);
    }

    if (bodies.length) {
      // Overlap slightly (-0.2s) before heading finishes
      tl.to(bodies, {
        autoAlpha: 1,
        y: 0,
        duration: 0.9,
        stagger: DUR.stagger,
        ease: EASE.enter
      }, headings.length ? "-=0.2" : 0);
    }
  }

  /* ---------- GSAP Context + MatchMedia + Single Ticker Loop ---------- */
  var rootCtx = null;
  var masterTick = null;
  var activeScenes = [];

  function setupMotionAnd3D() {
    var preloader = qs("#preloader");
    if (!window.gsap || !window.ScrollTrigger || prefersReduced) {
      if (preloader) preloader.classList.add("is-done");
      return;
    }

    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;

    if (!pluginsRegistered) {
      gsap.registerPlugin(ScrollTrigger);
      pluginsRegistered = true;
    }

    if (typeof window.Lenis === "function" && MOTION.ENABLE_LENIS) {
      lenisInstance = new window.Lenis({
        lerp: 0.09,
        smoothWheel: true,
        syncTouch: false
      });
      lenisInstance.on("scroll", ScrollTrigger.update);
    }

    // Single animation loop via gsap.ticker (drives Lenis + active 3D cube clusters)
    masterTick = function (time, deltaTime) {
      if (lenisInstance) {
        lenisInstance.raf(time * 1000);
      }
      var dt = (deltaTime || 16.67) / 1000;
      for (var i = 0; i < activeScenes.length; i++) {
        activeScenes[i].tick(dt);
      }
    };
    gsap.ticker.add(masterTick);
    gsap.ticker.lagSmoothing(0);

    rootCtx = gsap.context(function () {
      runPreloader(gsap, function () {
        playHeroEntrance(gsap);
      });

      var mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 1024px)",
          isTablet: "(min-width: 768px) and (max-width: 1023px)",
          isMobile: "(max-width: 767px)",
          reduceMotion: "(prefers-reduced-motion: reduce)"
        },
        function (context) {
          var isDesktop = context.conditions.isDesktop;
          var isMobile = context.conditions.isMobile;
          var reduceMotion = context.conditions.reduceMotion;

          if (reduceMotion) return;

          var cleanups = [];

          // Top Progress Bar
          var progressEl = qs("#scrollProgress");
          if (progressEl && MOTION.ENABLE_THEME_SHIFT) {
            gsap.to(progressEl, {
              scaleX: 1,
              ease: EASE.scrub,
              scrollTrigger: {
                trigger: document.documentElement,
                start: "top top",
                end: "bottom bottom",
                scrub: 1
              }
            });
          }

          if (MOTION.ENABLE_THEME_SHIFT) {
            document.body.classList.add("is-theme-shifted");
            gsap.set(document.body, { backgroundColor: "#14130F" });
            cleanups.push(function () {
              document.body.classList.remove("is-theme-shifted");
              gsap.set(document.body, { clearProps: "backgroundColor" });
            });
          }

          // Custom Cursor (quickTo duration 0.4, power3.out)
          if (MOTION.ENABLE_CUSTOM_CURSOR && isDesktop && !isTouchDevice) {
            var cursorEl = qs("#customCursor");
            if (cursorEl) {
              cursorEl.classList.add("is-active");
              var cx = gsap.quickTo(cursorEl, "x", { duration: 0.4, ease: EASE.enter });
              var cy = gsap.quickTo(cursorEl, "y", { duration: 0.4, ease: EASE.enter });

              var onMoveCursor = function (ev) {
                cx(ev.clientX);
                cy(ev.clientY);
              };
              window.addEventListener("pointermove", onMoveCursor, { passive: true });
              cleanups.push(function () {
                window.removeEventListener("pointermove", onMoveCursor);
                cursorEl.classList.remove("is-active", "is-link", "is-cta");
                cursorEl.textContent = "";
              });

              qsa("a, button").forEach(function (el) {
                var onEnter = function () {
                  var ctaLabel = el.getAttribute("data-cursor-cta");
                  if (ctaLabel) {
                    cursorEl.classList.add("is-cta");
                    cursorEl.textContent = ctaLabel;
                  } else {
                    cursorEl.classList.add("is-link");
                  }
                };
                var onLeave = function () {
                  cursorEl.classList.remove("is-link", "is-cta");
                  cursorEl.textContent = "";
                };
                el.addEventListener("mouseenter", onEnter);
                el.addEventListener("mouseleave", onLeave);
                cleanups.push(function () {
                  el.removeEventListener("mouseenter", onEnter);
                  el.removeEventListener("mouseleave", onLeave);
                });
              });
            }
          }

          // Magnetic Buttons (quickTo on move, elastic.out(1, 0.5) on release)
          if (MOTION.ENABLE_MAGNETIC_BUTTONS && isDesktop && !isTouchDevice) {
            qsa(".btn-magnetic").forEach(function (btn) {
              var qx = gsap.quickTo(btn, "x", { duration: 0.3, ease: EASE.hover });
              var qy = gsap.quickTo(btn, "y", { duration: 0.3, ease: EASE.hover });
              var onMagMove = function (ev) {
                var rect = btn.getBoundingClientRect();
                var dx = (ev.clientX - (rect.left + rect.width / 2)) * 0.24;
                var dy = (ev.clientY - (rect.top + rect.height / 2)) * 0.24;
                qx(Math.max(-8, Math.min(8, dx)));
                qy(Math.max(-8, Math.min(8, dy)));
              };
              var onMagLeave = function () {
                gsap.to(btn, {
                  x: 0,
                  y: 0,
                  duration: 0.65,
                  ease: EASE.elastic,
                  overwrite: "auto"
                });
              };
              btn.addEventListener("mousemove", onMagMove);
              btn.addEventListener("mouseleave", onMagLeave);
              cleanups.push(function () {
                btn.removeEventListener("mousemove", onMagMove);
                btn.removeEventListener("mouseleave", onMagLeave);
                gsap.set(btn, { clearProps: "transform" });
              });
            });
          }

          /* ----------------------------------------------------------------
             Create ScrollTriggers in strict DOM page order
             ---------------------------------------------------------------- */

          // [1. Hero -> About Master Handoff Timeline]
          var countdownEl = qs("#countdownReadout");
          if (MOTION.ENABLE_TEXT_SCRAMBLE && countdownEl) {
            ScrollTrigger.create({
              trigger: countdownEl,
              start: "top 95%",
              once: true,
              onEnter: function () {
                scrambleText(countdownEl, gsap);
              }
            });
          }

          // Hero alternate line horizontal drift on scroll (10-15% speed difference)
          if (MOTION.ENABLE_PARALLAX_LAYERS && isDesktop) {
            qsa("[data-hero-drift]").forEach(function (line) {
              var drift = parseFloat(line.getAttribute("data-hero-drift")) || 0;
              gsap.to(line, {
                xPercent: drift,
                ease: EASE.scrub,
                scrollTrigger: {
                  trigger: "#hero",
                  start: "top top",
                  end: "bottom top",
                  scrub: 1
                }
              });
            });
          }

          var handoffTl = null;
          var heroSceneCtrl = null;
          var aboutWords = qsa(".about-word");
          var aboutLbl = qs("#about [data-scramble]");

          if (MOTION.ENABLE_TEXT_SCRAMBLE && aboutLbl) {
            ScrollTrigger.create({
              trigger: aboutLbl,
              start: "top 90%",
              once: true,
              onEnter: function () {
                scrambleText(aboutLbl, gsap);
              }
            });
          }

          if (isDesktop) {
            // Unified 150vh pinned Hero-to-About master handoff timeline
            gsap.set("#about", { autoAlpha: 0 });
            gsap.set("[data-about-reveal]", { autoAlpha: 0, y: 32 });
            if (aboutWords.length && MOTION.ENABLE_ABOUT_SCRUB) {
              gsap.set(aboutWords, { opacity: 0.2 });
            }

            handoffTl = gsap.timeline({
              scrollTrigger: {
                trigger: "#handoffStage",
                start: "top top",
                end: "+=150%",
                pin: true,
                pinSpacing: true,
                anticipatePin: 1,
                scrub: 1,
                invalidateOnRefresh: true
              }
            });
            handoffStRef = handoffTl.scrollTrigger;
            cleanups.push(function () {
              handoffStRef = null;
            });

            handoffTl
              .to("#heroHeadlineWrap", {
                y: -48,
                scale: 0.88,
                ease: EASE.scrub,
                duration: 0.42
              }, 0)
              .to("#hero .hero-content", {
                autoAlpha: 0,
                ease: EASE.scrub,
                duration: 0.36
              }, 0.08);

            if (MOTION.ENABLE_THEME_SHIFT) {
              handoffTl.fromTo(
                document.body,
                { backgroundColor: "#14130F" },
                {
                  backgroundColor: "#F2EEE6",
                  ease: EASE.scrub,
                  immediateRender: false,
                  overwrite: false,
                  duration: 0.25
                },
                0.08
              );
            }

            // About enters after body is already off-white (#F2EEE6), overlapping tail of Hero exit
            handoffTl
              .to("#about", {
                autoAlpha: 1,
                ease: EASE.scrub,
                duration: 0.24
              }, 0.28)
              .to("[data-about-reveal]", {
                autoAlpha: 1,
                y: 0,
                ease: EASE.scrub,
                duration: 0.32
              }, 0.28);

            if (aboutWords.length && MOTION.ENABLE_ABOUT_SCRUB) {
              handoffTl.to(aboutWords, {
                opacity: 1,
                stagger: 0.015,
                ease: EASE.scrub,
                duration: 0.45
              }, 0.5);
            }
          } else {
            // Tablet/Mobile non-pinned smooth handoff
            attachToneShift(gsap, qs("#about"), "dark");
            if (aboutWords.length && MOTION.ENABLE_ABOUT_SCRUB) {
              gsap.fromTo(
                aboutWords,
                { opacity: 0.2 },
                {
                  opacity: 1,
                  stagger: 0.04,
                  ease: EASE.scrub,
                  scrollTrigger: {
                    trigger: "#about",
                    start: "top 75%",
                    end: "bottom 55%",
                    scrub: 1
                  }
                }
              );
            }
          }

          // [Marquee Band] Velocity + direction reactive loop & subtle parallax
          if (MOTION.ENABLE_MARQUEE) {
            var marqueeBand = qs("#marquee");
            var marqueeTrack = qs("#marqueeTrack");
            if (marqueeBand && marqueeTrack) {
              var marqueeTl = gsap.to(marqueeTrack, {
                xPercent: -50,
                duration: 24,
                repeat: -1,
                ease: EASE.scrub
              });

              var velRestore = null;
              ScrollTrigger.create({
                trigger: marqueeBand,
                start: "top bottom",
                end: "bottom top",
                onUpdate: function (self) {
                  var v = self.getVelocity();
                  var targetScale = gsap.utils.clamp(-3.5, 3.5, v / 320);
                  if (Math.abs(targetScale) < 1) {
                    targetScale = v < 0 ? -1 : 1;
                  }
                  marqueeTl.timeScale(targetScale);
                  clearTimeout(velRestore);
                  velRestore = setTimeout(function () {
                    gsap.to(marqueeTl, {
                      timeScale: 1,
                      duration: 0.6,
                      ease: EASE.hover
                    });
                  }, 140);
                }
              });

              if (MOTION.ENABLE_PARALLAX_LAYERS && isDesktop) {
                gsap.fromTo(
                  marqueeTrack,
                  { y: 10 },
                  {
                    y: -10,
                    ease: EASE.scrub,
                    scrollTrigger: {
                      trigger: marqueeBand,
                      start: "top bottom",
                      end: "bottom top",
                      scrub: 1
                    }
                  }
                );
              }

              var onMarqueeEnter = function () {
                marqueeTl.pause();
              };
              var onMarqueeLeave = function () {
                marqueeTl.play();
              };
              marqueeBand.addEventListener("mouseenter", onMarqueeEnter);
              marqueeBand.addEventListener("mouseleave", onMarqueeLeave);
              cleanups.push(function () {
                clearTimeout(velRestore);
                marqueeBand.removeEventListener("mouseenter", onMarqueeEnter);
                marqueeBand.removeEventListener("mouseleave", onMarqueeLeave);
              });
            }
          }

          // [Tracks / Problem Statements] Theme shift + Header + ScrollTrigger.batch rows
          var problemsSec = qs("#problems");
          attachToneShift(gsap, problemsSec, "light");
          attachSectionHeadingReveal(gsap, problemsSec);
          if (MOTION.ENABLE_TEXT_SCRAMBLE && problemsSec) {
            var probLbl = qs("[data-scramble]", problemsSec);
            if (probLbl) {
              ScrollTrigger.create({
                trigger: probLbl,
                start: "top 90%",
                once: true,
                onEnter: function () {
                  scrambleText(probLbl, gsap);
                }
              });
            }
          }
          if (MOTION.ENABLE_TRACK_MASKS) {
            var rows = qsa(".problem-row");
            if (rows.length) {
              gsap.set(rows, { clipPath: "inset(14% 3% 14% 3%)", willChange: "clip-path" });
              rows.forEach(function (row) {
                var rule = qs(".row-rule", row);
                var maskFrame = qs("[data-track-mask]", row);
                var svg = qs(".track-mask-svg", row);
                if (rule) gsap.set(rule, { scaleX: 0, willChange: "transform" });
                if (maskFrame) gsap.set(maskFrame, { clipPath: "inset(30% 35% 30% 35%)", willChange: "clip-path" });
                if (svg) gsap.set(svg, { scale: 1.2, willChange: "transform" });
              });

              ScrollTrigger.batch(rows, {
                start: "top 86%",
                once: true,
                onEnter: function (batch) {
                  batch.forEach(function (row, idx) {
                    var delay = idx * DUR.stagger;
                    var rule = qs(".row-rule", row);
                    var maskFrame = qs("[data-track-mask]", row);
                    var svg = qs(".track-mask-svg", row);

                    gsap.to(row, {
                      clipPath: "inset(0% 0% 0% 0%)",
                      duration: DUR.reveal,
                      delay: delay,
                      ease: EASE.enter,
                      clearProps: "willChange,clipPath"
                    });

                    if (rule) {
                      gsap.to(rule, {
                        scaleX: 1,
                        duration: DUR.reveal,
                        delay: delay + 0.08,
                        ease: EASE.enter,
                        clearProps: "willChange,transform"
                      });
                    }

                    if (maskFrame) {
                      gsap.to(maskFrame, {
                        clipPath: "inset(0% 0% 0% 0%)",
                        duration: DUR.reveal,
                        delay: delay + 0.1,
                        ease: EASE.enter,
                        clearProps: "willChange,clipPath"
                      });
                    }

                    if (svg) {
                      gsap.to(svg, {
                        scale: 1,
                        duration: DUR.shape,
                        delay: delay + 0.1,
                        ease: EASE.enter,
                        clearProps: "willChange,transform"
                      });
                    }
                  });
                }
              });
            }
          }

          // [Core Modules] Theme shift + Header + Pinned Horizontal Scroll + Inner Parallax
          var buildSec = qs("#build");
          attachToneShift(gsap, buildSec, "dark");
          attachSectionHeadingReveal(gsap, buildSec);
          if (MOTION.ENABLE_TEXT_SCRAMBLE && buildSec) {
            var buildLbl = qs("[data-scramble]", buildSec);
            if (buildLbl) {
              ScrollTrigger.create({
                trigger: buildLbl,
                start: "top 90%",
                once: true,
                onEnter: function () {
                  scrambleText(buildLbl, gsap);
                }
              });
            }
          }
          if (MOTION.ENABLE_HORIZONTAL_BUILD && isDesktop) {
            var track = qs("#modGrid");
            var viewport = qs("#buildViewport");
            if (track && viewport && track.scrollWidth > viewport.clientWidth) {
              var maxScrollX = track.scrollWidth - viewport.clientWidth;

              // Subtle scrubbed scale/opacity ease at pin start/end (never abrupt lock)
              gsap.fromTo(
                viewport,
                { scale: 0.96, autoAlpha: 0.85 },
                {
                  scale: 1,
                  autoAlpha: 1,
                  ease: EASE.scrub,
                  scrollTrigger: {
                    trigger: "#build",
                    start: "top 85%",
                    end: "top top",
                    scrub: 1
                  }
                }
              );

              var horizTween = gsap.to(track, {
                x: -maxScrollX,
                ease: EASE.scrub,
                scrollTrigger: {
                  trigger: "#build",
                  start: "top top",
                  end: "+=" + Math.max(maxScrollX, 420),
                  pin: true,
                  pinSpacing: true,
                  anticipatePin: 1,
                  scrub: 1,
                  invalidateOnRefresh: true
                }
              });

              // Inner panel content moves slightly slower than track (inner parallax)
              qsa(".module-inner", track).forEach(function (inner) {
                gsap.fromTo(
                  inner,
                  { x: 28 },
                  {
                    x: -28,
                    ease: EASE.scrub,
                    scrollTrigger: {
                      trigger: "#build",
                      start: "top top",
                      end: "+=" + Math.max(maxScrollX, 420),
                      scrub: 1
                    }
                  }
                );
              });

              void horizTween;
            }
          }

          // [Judging Criteria] Theme shift + Header + Numeral Count-Up + Parallax
          var judgingSec = qs("#judging");
          attachToneShift(gsap, judgingSec, "light");
          attachSectionHeadingReveal(gsap, judgingSec);
          if (MOTION.ENABLE_TEXT_SCRAMBLE && judgingSec) {
            var judgeLbl = qs("[data-scramble]", judgingSec);
            if (judgeLbl) {
              ScrollTrigger.create({
                trigger: judgeLbl,
                start: "top 90%",
                once: true,
                onEnter: function () {
                  scrambleText(judgeLbl, gsap);
                }
              });
            }
          }
          if (MOTION.ENABLE_JUDGING_COUNT) {
            var weights = qsa(".judging-weight[data-count]");
            if (weights.length) {
              ScrollTrigger.create({
                trigger: "#judgGrid",
                start: "top 78%",
                once: true,
                onEnter: function () {
                  weights.forEach(function (el) {
                    var target = parseInt(el.getAttribute("data-count"), 10);
                    if (isNaN(target)) return;
                    var counter = { value: 0 };
                    gsap.to(counter, {
                      value: target,
                      duration: 1.1,
                      ease: EASE.enter,
                      onUpdate: function () {
                        el.textContent = Math.round(counter.value) + "%";
                      }
                    });
                  });
                }
              });

              if (MOTION.ENABLE_PARALLAX_LAYERS && isDesktop) {
                qsa(".judging-row").forEach(function (row) {
                  var numEl = qs(".judging-weight", row);
                  if (numEl) {
                    gsap.fromTo(
                      numEl,
                      { y: 14 },
                      {
                        y: -14,
                        ease: EASE.scrub,
                        scrollTrigger: {
                          trigger: row,
                          start: "top bottom",
                          end: "bottom top",
                          scrub: 1
                        }
                      }
                    );
                  }
                });
              }
            }
          }

          // [FAQ] Theme shift + Header + Scramble
          var faqSec = qs("#faq");
          attachToneShift(gsap, faqSec, "dark");
          attachSectionHeadingReveal(gsap, faqSec);
          if (MOTION.ENABLE_TEXT_SCRAMBLE && faqSec) {
            var faqLbl = qs("[data-scramble]", faqSec);
            if (faqLbl) {
              ScrollTrigger.create({
                trigger: faqLbl,
                start: "top 90%",
                once: true,
                onEnter: function () {
                  scrambleText(faqLbl, gsap);
                }
              });
            }
          }

          // Optional Submission Zone
          var subSec = qs("#submissionZone .section");
          if (subSec) attachToneShift(gsap, subSec, "light");

          // [Register] Theme shift + Header + Scramble
          var regSec = qs("#register");
          attachToneShift(gsap, regSec, "light");
          attachSectionHeadingReveal(gsap, regSec);
          if (MOTION.ENABLE_TEXT_SCRAMBLE && regSec) {
            var regLbl = qs("[data-scramble]", regSec);
            if (regLbl) {
              ScrollTrigger.create({
                trigger: regLbl,
                start: "top 90%",
                once: true,
                onEnter: function () {
                  scrambleText(regLbl, gsap);
                }
              });
            }
          }

          // [Footer] Oversized Event Name Slide-Up & Unmask (continues #register dark tone)
          var footerSec = qs("#footer");
          if (MOTION.ENABLE_FOOTER_SLIDE) {
            var footerWord = qs("#footerGiantWord");
            if (footerWord && footerSec) {
              gsap.fromTo(
                footerWord,
                { yPercent: 48, clipPath: "inset(0% 0% 100% 0%)" },
                {
                  yPercent: 0,
                  clipPath: "inset(0% 0% 0% 0%)",
                  ease: EASE.scrub,
                  scrollTrigger: {
                    trigger: footerSec,
                    start: "top bottom",
                    end: "bottom bottom",
                    scrub: 1
                  }
                }
              );
            }
          }

          // Lazy-load Three.js "The Build" Cube Clusters (Hero + Register)
          var regSceneCtrl = null;
          var heroMobTween = null;
          var regTween = null;
          var disposed = false;

          if (MOTION.ENABLE_3D) {
            var heroStage = qs("#hero3dStage");
            var heroCanvas = qs("#hero3dCanvas");
            var regStage = qs("#register3dStage");
            var regCanvas = qs("#register3dCanvas");

            var load3d = function () {
              if (disposed) return;
              import("./scene3d.js")
                .then(function (mod) {
                  if (disposed) return;

                  if (heroStage && heroCanvas) {
                    mod
                      .initCubeCluster({
                        stage: heroStage,
                        canvas: heroCanvas,
                        isMobile: isMobile,
                        enablePointer: MOTION.ENABLE_3D_POINTER && isDesktop,
                        mode: "hero"
                      })
                      .then(function (ctrl) {
                        if (!ctrl) return;
                        if (disposed) {
                          ctrl.dispose();
                          return;
                        }
                        heroSceneCtrl = ctrl;
                        activeScenes.push(ctrl);

                        if (isDesktop && handoffTl) {
                          // Bind directly onto the unified Hero-to-About master handoff timeline
                          handoffTl
                            .to(
                              ctrl.targetState,
                              {
                                assemble: 1,
                                x: 2.15,
                                y: 0.2,
                                scale: 0.92,
                                rotY: Math.PI * 0.4,
                                ease: EASE.scrub,
                                duration: 0.45
                              },
                              0
                            )
                            .to(
                              ctrl.targetState,
                              {
                                x: 3.15,
                                y: -0.25,
                                scale: 0.68,
                                rotY: Math.PI * 1.1,
                                rotX: 0.5,
                                ease: EASE.scrub,
                                duration: 0.55
                              },
                              0.45
                            );
                        } else {
                          heroMobTween = gsap.to(ctrl.targetState, {
                            assemble: 1,
                            x: isMobile ? 0.8 : 2.8,
                            y: isMobile ? 0.15 : -0.1,
                            scale: isMobile ? 0.58 : 0.78,
                            rotY: Math.PI * 0.85,
                            ease: EASE.scrub,
                            scrollTrigger: {
                              trigger: "#hero",
                              start: "top top",
                              end: "bottom top",
                              scrub: 1
                            }
                          });
                          ScrollTrigger.sort();
                          ScrollTrigger.refresh();
                        }
                      });
                  }

                  if (regStage && regCanvas) {
                    mod
                      .initCubeCluster({
                        stage: regStage,
                        canvas: regCanvas,
                        isMobile: isMobile,
                        enablePointer: MOTION.ENABLE_3D_POINTER && isDesktop,
                        mode: "register"
                      })
                      .then(function (ctrl) {
                        if (!ctrl) return;
                        if (disposed) {
                          ctrl.dispose();
                          return;
                        }
                        regSceneCtrl = ctrl;
                        activeScenes.push(ctrl);

                        regTween = gsap.to(ctrl.targetState, {
                          shatter: 1,
                          rotY: Math.PI * 0.9,
                          ease: EASE.scrub,
                          scrollTrigger: {
                            trigger: "#register",
                            start: "top 85%",
                            end: "bottom 20%",
                            scrub: 1
                          }
                        });
                        ScrollTrigger.sort();
                        ScrollTrigger.refresh();
                      });
                  }
                })
                .catch(function () {
                  /* Static SVG fallbacks remain visible */
                });
            };

            if ("requestIdleCallback" in window) {
              window.requestIdleCallback(load3d, { timeout: 600 });
            } else {
              setTimeout(load3d, 50);
            }
          }

          return function () {
            disposed = true;
            cleanups.forEach(function (fn) {
              fn();
            });
            if (heroMobTween) {
              if (heroMobTween.scrollTrigger) heroMobTween.scrollTrigger.kill();
              heroMobTween.kill();
              heroMobTween = null;
            }
            if (regTween) {
              if (regTween.scrollTrigger) regTween.scrollTrigger.kill();
              regTween.kill();
              regTween = null;
            }
            if (heroSceneCtrl) {
              activeScenes = activeScenes.filter(function (s) {
                return s !== heroSceneCtrl;
              });
              heroSceneCtrl.dispose();
              heroSceneCtrl = null;
            }
            if (regSceneCtrl) {
              activeScenes = activeScenes.filter(function (s) {
                return s !== regSceneCtrl;
              });
              regSceneCtrl.dispose();
              regSceneCtrl = null;
            }
          };
        }
      );

      ScrollTrigger.sort();
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        ScrollTrigger.refresh();
      });
    }
    window.addEventListener("load", function () {
      ScrollTrigger.refresh();
    });
  }

  hydrateModules().then(function () {
    setupMotionAnd3D();
    if (window.ScrollTrigger) {
      window.ScrollTrigger.refresh();
    }
  });

  window.addEventListener("pagehide", function () {
    if (rootCtx) {
      rootCtx.revert();
      rootCtx = null;
    }
    if (masterTick && window.gsap) {
      window.gsap.ticker.remove(masterTick);
      masterTick = null;
    }
    activeScenes = [];
    if (lenisInstance) {
      lenisInstance.destroy();
      lenisInstance = null;
    }
  });
})();
