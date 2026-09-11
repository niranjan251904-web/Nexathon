/* ============================================================
   NEXATHON 2026 — SITE CONTENT CONFIG
   ------------------------------------------------------------
   All editable site content lives here so organizers can update
   links, modules and requirements WITHOUT redesigning the site.

   HOW TO EDIT
   • Paste a registration URL next to REGISTRATION_URL.
   • Paste sample website URLs next to SAMPLE_LINKS.
   • Add/remove items in MODULES to change the
     "What You Must Build" cards.
   • Update SUBMISSION_REQUIREMENTS at any time and set
     SHOW_SUBMISSION_SECTION to true to publish that section.
   ============================================================ */

window.NEXATHON_CONFIG = {

  /* --- Registration --------------------------------------------
     Leave empty ("") if the public registration link is not
     available yet — the Register buttons will show a friendly
     "registration opens soon" notice instead. */

  REGISTRATION_URL: "",

  /* --- Sample Website Links (Problem Statements) ---------------
     Keys: cybersecurity | career | disaster | healthcare.
     These power the "View Sample Website" buttons. Leave a key
     empty ("") to show a "coming soon" notice on that button. */

  SAMPLE_LINKS: {
    cybersecurity: "",
    career: "",
    disaster: "",
    healthcare: ""
  },

  /* --- Live Announcement Ticker --------------------------------
     Items shown scrolling in the hero marquee. */

  TICKER_ITEMS: [
    "NEXATHON 2026 — AI WEB DEVELOPMENT CHALLENGE",
    "TEAM SIZE: 2–3 MEMBERS",
    "4 PROBLEM STATEMENTS",
    "OPEN TO 2ND & 3RD YEAR STUDENTS",
    "BUILD → INNOVATE → DEPLOY → COMPETE",
    "ORIGINAL UI. ORIGINAL IDEA.",
    "DEPT. CSE (AIML) • INNOVATION CLUB • AIML INNOVATION CLUB"
  ],

  /* --- What You Must Build — 4 CORE MODULES ---------------------
     (Default content per the official NEXATHON document; edit the
     name / desc / features freely without touching the design.) */

  MODULES: [
    {
      num: "01",
      name: "Authentication & Secure Access",
      desc: "Every NEXATHON application starts with identity. Build role-aware signup and login flows so different users land in their own command environments.",
      features: [
        "Multi-role signup & login (admin / user / specialist)",
        "Session handling and protected pages",
        "Role-based dashboards after login",
        "Clean, styled auth screens — your own design"
      ]
    },
    {
      num: "02",
      name: "Live Data & Dashboard Modules",
      desc: "A real product needs real data. Build the core screens where users view, create, update and manage domain data with status visible at a glance.",
      features: [
        "CRUD for your domain entities (threats, alerts, patients, resources…)",
        "KPI & status dashboards with charts and tables",
        "Search, filter and detail views",
        "State that persists across pages in your chosen stack"
      ]
    },
    {
      num: "03",
      name: "AI-Powered Intelligence Layer",
      desc: "Go beyond static UI. Add an AI surface — real APIs or smartly simulated logic — that analyzes, recommends or talks with the user.",
      features: [
        "AI chatbot / assistant themed to your problem",
        "Smart recommendations or content generation",
        "Analysis engine (threat scoring, triage, career matching…)",
        "Clearly labelled real-vs-mock AI behaviour"
      ]
    },
    {
      num: "04",
      name: "Workflow & Response Modules",
      desc: "Data should lead to action. Wire end-to-end workflows where a user completes a meaningful task — book, assign, respond, alert or match.",
      features: [
        "End-to-end user journeys with clear feedback",
        "Notifications / alerts / status updates",
        "Role-based actions (approve, assign, resolve)",
        "Responsive forms with validation"
      ]
    }
  ],

  /* --- Submission Requirements ---------------------------------
     Values from the official event document. Update freely.
     The section stays hidden until SHOW_SUBMISSION_SECTION = true. */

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