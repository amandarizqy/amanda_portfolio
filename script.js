/* ============================================
   DataAnalyst.io — Portfolio Script
   ============================================ */

(function () {
  "use strict";

  /* ---------- Safe storage wrapper (works even if localStorage is blocked) ---------- */
  var memoryStore = {};
  var storage = {
    get: function (key) {
      try { return window.localStorage.getItem(key); }
      catch (e) { return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(key, value); }
      catch (e) { memoryStore[key] = value; }
    }
  };

  /* ---------- Theme (dark / light mode) ---------- */
  var root = document.documentElement;
  var themeToggle = document.getElementById("themeToggle");
  var THEME_KEY = "dataanalyst-theme";

  function getPreferredTheme() {
    var saved = storage.get(THEME_KEY);
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Ganti ke mode terang" : "Ganti ke mode gelap"
      );
    }
  }

  applyTheme(getPreferredTheme());

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      var next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      storage.set(THEME_KEY, next);
    });
  }

  // Follow system theme changes only if the user hasn't picked one manually
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function (e) {
      if (!storage.get(THEME_KEY)) {
        applyTheme(e.matches ? "dark" : "light");
      }
    });
  }

  /* ---------- Mobile navigation ---------- */
  var navToggle = document.getElementById("navToggle");
  var navLinks = document.getElementById("navLinks");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      navLinks.classList.toggle("is-open");
    });

    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("is-open");
      });
    });
  }

  /* ---------- Scroll reveal animation ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && revealEls.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Generate the "network graph" illustration ---------- */
  var networkGroup = document.getElementById("network");
  if (networkGroup) {
    var points = [];
    var count = 36;
    for (var i = 0; i < count; i++) {
      var t = i / (count - 1);
      var x = 40 + t * 340 + (Math.random() * 26 - 13);
      var y = 270 - t * 220 + (Math.random() * 34 - 17);
      points.push({ x: x, y: y, r: 2 + Math.random() * 4 });
    }

    var ns = "http://www.w3.org/2000/svg";
    // connecting lines
    points.forEach(function (p, idx) {
      for (var j = idx + 1; j < points.length; j++) {
        var q = points[j];
        var dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 55 && Math.random() > 0.55) {
          var line = document.createElementNS(ns, "line");
          line.setAttribute("x1", p.x);
          line.setAttribute("y1", p.y);
          line.setAttribute("x2", q.x);
          line.setAttribute("y2", q.y);
          networkGroup.appendChild(line);
        }
      }
    });
    // nodes
    points.forEach(function (p, idx) {
      var circle = document.createElementNS(ns, "circle");
      circle.setAttribute("cx", p.x);
      circle.setAttribute("cy", p.y);
      circle.setAttribute("r", p.r);
      circle.setAttribute("fill", idx % 4 === 0 ? "#d6336c" : "#8a7866");
      circle.setAttribute("stroke", "none");
      networkGroup.appendChild(circle);
    });
  }

  /* ---------- Download CV (generates a simple placeholder file) ---------- */
  var downloadCv = document.getElementById("downloadCv");
  if (downloadCv) {
    downloadCv.addEventListener("click", function (e) {
      e.preventDefault();
      var content =
        "RIZQY AMANDA\n" +
        "Information System Student\n\n" +
        "TECHNICAL TOOLBOX\n" +
        "- Data Analytics: Python, SQL, Pandas, Excel\n" +
        "- Machine Learning: TensorFlow, PyTorch, NLP\n" +
        "- Interactive Deployment: Tableau, Streamlit, FastAPI\n\n" +
        "SELECTED PROJECTS\n" +
        "1. FinTech Fraud Prediction Engine (2023) — 94.2% precision, 12.5% cost reduction\n" +
        "2. Supply Chain Optimization (2024) — 18% lead time reduction, 3.2M data points analyzed\n\n" +
        "Catatan: ini adalah berkas CV contoh. Ganti tautan tombol ini dengan file CV/PDF asli Anda.\n";

      var blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "CV-Rizqy-Amanda.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  /* ---------- Active nav link on scroll ---------- */
  var sections = document.querySelectorAll("main section[id], main[id]");
  var navAnchors = document.querySelectorAll(".nav-links a");

  if (sections.length && navAnchors.length && "IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.getAttribute("id");
            navAnchors.forEach(function (a) {
              a.classList.toggle("active", a.getAttribute("href") === "#" + id);
            });
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- Download Full CV (about.html) ---------- */
  var downloadFullCv = document.getElementById("downloadFullCv");
  if (downloadFullCv) {
    downloadFullCv.addEventListener("click", function () {
      var content =
        "RIZQY AMANDA\n" +
        "Information System Student\n\n" +
        "IDENTITY SUMMARY\n" +
        "Information Systems student who enjoys turning messy, raw datasets into decisions\n" +
        "people can actually act on. Comfortable across the full analytics lifecycle, from ETL\n" +
        "and statistical testing to deploying machine learning models as interactive dashboards.\n\n" +
        "TECHNICAL ARSENAL\n" +
        "- Languages: Python, SQL, R\n" +
        "- Data Tools: Pandas, Excel, Power BI\n" +
        "- Machine Learning: Scikit-learn, TensorFlow, PyTorch\n" +
        "- AI Tools: NLP, Hugging Face, OpenAI API\n" +
        "- Cloud: AWS, GCP, Docker\n\n" +
        "PROFESSIONAL JOURNEY\n" +
        "1. Data Analyst Intern, PT Teknologi Nusantara (2024 - Present)\n" +
        "   Built automated reporting pipelines and a fraud-flagging model that cut manual\n" +
        "   review time by 30%.\n" +
        "2. Research Assistant, Data Science Lab, Universitas Teknologi Indonesia (2023 - 2024)\n" +
        "   Supported NLP research on sentiment analysis of public policy discourse.\n" +
        "3. B.Sc. in Information Systems, Universitas Teknologi Indonesia (2021 - Present)\n" +
        "   Coursework in database systems, applied statistics, and software engineering.\n\n" +
        "CERTIFICATIONS\n" +
        "- Google Data Analytics Professional Certificate (Coursera, 2024)\n" +
        "- Belajar Machine Learning untuk Pemula (Dicoding, 2023)\n\n" +
        "SOFT SKILLS\n" +
        "Critical Thinking, Communication, Team Collaboration, Problem Solving\n\n" +
        "Catatan: ini adalah berkas CV contoh. Ganti tombol ini agar mengunduh file PDF asli Anda.\n";

      var blob = new Blob([content], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "CV-Rizqy-Amanda.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }

  /* ---------- Explore Interactive button ---------- */
  var exploreBtn = document.querySelector(".explore-btn");
  if (exploreBtn) {
    exploreBtn.addEventListener("click", function () {
      exploreBtn.querySelector("svg")?.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }],
        { duration: 400, easing: "ease-out" }
      );
      window.scrollTo({ top: document.getElementById("monitor").offsetTop - 80, behavior: "smooth" });
    });
  }
})();