/* ==========================================================================
   NEXATHON 2026 - SITE CONTENT & MOTION CONFIG
   --------------------------------------------------------------------------
   Organizers can update links, dates, contact info, modules, submission
   requirements, and animation/3D toggles here without editing HTML or CSS.
   ========================================================================== */

window.NEXATHON_CONFIG = {

  /* --- Registration -------------------------------------------------------
     Paste the official registration form URL below. Leave empty ("") if
     registration is not open yet; Register buttons will show a status note. */
  REGISTRATION_URL: "",

  /* --- Event Date & Countdown ---------------------------------------------
     EVENT_DATE: ISO-8601 timestamp (e.g. "2026-10-15T09:00:00+05:30") for the
     live monospace countdown. Leave "" to display "DATE TBA".
     EVENT_DATE_LABEL: Human-readable date/time shown in the hero facts. */
  EVENT_DATE: "",
  EVENT_DATE_LABEL: "To Be Announced",

  /* --- Contact & Social Links (Footer) ------------------------------------
     Leave empty until official handles/emails are confirmed. */
  CONTACT_EMAIL: "",
  SOCIAL_LINKS: [
    /* Example: { label: "Instagram", url: "https://instagram.com/..." } */
  ],

  /* --- Sample Website Links (Problem Statements) --------------------------
     Keys: cybersecurity | career | disaster | healthcare.
     Leave a key empty ("") to disable that button until a link is ready. */
  SAMPLE_LINKS: {
    cybersecurity: "",
    career: "",
    disaster: "",
    healthcare: ""
  },

  /* --- Motion & 3D Tuning -------------------------------------------------
     Set any flag to false to disable that specific effect.
     prefers-reduced-motion: reduce automatically overrides all of these off. */
  MOTION_CONFIG: {
    ENABLE_PRELOADER: true,        /* Effect 1: 0-100 mono counter + curtain wipe */
    ENABLE_CUSTOM_CURSOR: true,    /* Effect 2: Signal orange dot cursor on desktop */
    ENABLE_MAGNETIC_BUTTONS: true, /* Effect 3: Register buttons magnetic pull */
    ENABLE_LENIS: true,            /* Lenis smooth scroll synced to gsap.ticker */
    ENABLE_3D: true,               /* InstancedMesh "The Build" cube clusters */
    ENABLE_3D_POINTER: true,       /* Cube repulsion near pointer on desktop */
    ENABLE_PARALLAX_LAYERS: true,  /* Desktop differential parallax on headline/numerals */
    ENABLE_MARQUEE: true,          /* Velocity/direction-reactive marquee band */
    ENABLE_TEXT_SCRAMBLE: true,    /* Countdown & label scramble once on enter */
    ENABLE_ABOUT_SCRUB: true,      /* Word-by-word About highlight */
    ENABLE_HORIZONTAL_BUILD: true, /* Desktop pinned horizontal modules + inner parallax */
    ENABLE_TRACK_MASKS: true,      /* Track batch clip-path + SVG scale reveal */
    ENABLE_JUDGING_COUNT: true,    /* Numeral count-up once on enter */
    ENABLE_THEME_SHIFT: true,      /* Ink/off-white shifts + orange progress bar */
    ENABLE_GRAIN: true,            /* Static film grain overlay */
    ENABLE_FOOTER_SLIDE: true      /* Cropped giant footer word unmask & slide */
  },

  /* --- Optional Remote Modules JSON URL -----------------------------------
     If provided, main.js fetches module definitions asynchronously while
     showing skeleton loaders, falling back to MODULES below on error. */
  REMOTE_MODULES_URL: "",

  /* --- What You Must Build - 4 CORE MODULES ------------------------------- */
  MODULES: [
    {
      num: "01",
      name: "Authentication & Secure Access",
      desc: "Every NEXATHON application starts with identity. Build role-aware signup and login flows so different users land in their own command environments.",
      features: [
        "Multi-role signup & login (admin, user, specialist)",
        "Session handling and protected pages",
        "Role-based dashboards after login",
        "Clean, styled auth screens in your own design"
      ]
    },
    {
      num: "02",
      name: "Live Data & Dashboard Modules",
      desc: "A real product needs real data. Build the core screens where users view, create, update, and manage domain data with status visible at a glance.",
      features: [
        "CRUD for domain entities (threats, alerts, patients, resources)",
        "KPI and status dashboards with charts and tables",
        "Search, filter, and detail views",
        "State that persists across pages in your chosen stack"
      ]
    },
    {
      num: "03",
      name: "AI-Powered Intelligence Layer",
      desc: "Go beyond static UI. Add an AI surface (real APIs or well-structured simulated logic) that analyzes, recommends, or interacts with the user.",
      features: [
        "AI chatbot or assistant themed to your problem",
        "Smart recommendations or content generation",
        "Analysis engine (threat scoring, triage, career matching)",
        "Clearly labelled real vs. simulated AI behaviour"
      ]
    },
    {
      num: "04",
      name: "Workflow & Response Modules",
      desc: "Data should lead to action. Wire end-to-end workflows where a user completes a real task such as booking, assigning, responding, alerting, or matching.",
      features: [
        "End-to-end user journeys with clear feedback",
        "Notifications, alerts, and status updates",
        "Role-based actions (approve, assign, resolve)",
        "Responsive forms with validation"
      ]
    }
  ],

  /* --- Submission Requirements --------------------------------------------
     Set SHOW_SUBMISSION_SECTION to true to publish this section. */
  SHOW_SUBMISSION_SECTION: false,

  SUBMISSION_REQUIREMENTS: {
    intro: "Every team must submit the following with their NEXATHON 2026 entry.",
    items: [
      "Live deployed URL",
      "Public GitHub repository",
      "2-minute demo walkthrough",
      "Brief write-up covering technology stack and modules built"
    ]
  }
};
