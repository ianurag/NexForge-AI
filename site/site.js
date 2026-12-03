/* ==========================================================================
   NexForge AI — marketing site interactions
   Progressive enhancement only: everything works without JavaScript.
   ========================================================================== */

(function () {
  "use strict";

  /* ── mobile navigation ─────────────────────────────────────────────── */
  var toggle = document.getElementById("navToggle");
  var mobileNav = document.getElementById("mobileNav");

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
      mobileNav.hidden = open;
    });

    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
        mobileNav.hidden = true;
      }
    });

    window.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !mobileNav.hidden) {
        toggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
        toggle.focus();
      }
    });
  }

  /* ── billing period toggle ─────────────────────────────────────────── */
  var billingButtons = document.querySelectorAll(".billing-btn");
  var amounts = document.querySelectorAll(".amount[data-monthly]");

  billingButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var period = button.getAttribute("data-period");

      billingButtons.forEach(function (other) {
        var active = other === button;
        other.classList.toggle("is-on", active);
        other.setAttribute("aria-pressed", String(active));
      });

      amounts.forEach(function (amount) {
        var value =
          period === "annual"
            ? amount.getAttribute("data-annual")
            : amount.getAttribute("data-monthly");
        if (value) amount.textContent = value;
      });
    });
  });

  /* ── active section highlighting ───────────────────────────────────── */
  var links = Array.prototype.slice.call(
    document.querySelectorAll(".nav-links a"),
  );
  var sections = links
    .map(function (link) {
      var id = link.getAttribute("href");
      if (!id || id.charAt(0) !== "#") return null;
      return { link: link, target: document.querySelector(id) };
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          sections.forEach(function (item) {
            item.link.classList.toggle(
              "is-active",
              item.target === entry.target,
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 },
    );

    sections.forEach(function (item) {
      if (item.target) observer.observe(item.target);
    });
  }


  /* ── theme toggle ──────────────────────────────────────────────────── */
  var themeToggle = document.getElementById("themeToggle");
  var root = document.documentElement;

  function syncThemeButton() {
    if (!themeToggle) return;
    var light = root.dataset.theme === "light";
    themeToggle.setAttribute(
      "aria-label",
      light ? "Switch to dark theme" : "Switch to light theme",
    );
    themeToggle.setAttribute("aria-pressed", String(light));
  }

  syncThemeButton();

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      try {
        /* Shared with the app so the theme follows the user across surfaces. */
        localStorage.setItem("nf-theme", next);
      } catch (error) {
        /* storage unavailable — the theme still applies for this session */
      }
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", next === "light" ? "#f6f7fa" : "#060910");
      syncThemeButton();
    });
  }

  /* ── how-it-works step carousel ────────────────────────────────────── */
  var carousel = document.getElementById("howCarousel");
  var stepEls = carousel ? Array.prototype.slice.call(carousel.querySelectorAll(".step")) : [];
  var currentLabel = document.getElementById("howCurrent");
  var INTERVAL = 6000;
  var stepIndex = 0;
  var stepTimer = null;
  var stepPaused = false;
  var reducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showStep(next) {
    if (!stepEls.length) return;
    stepIndex = (next + stepEls.length) % stepEls.length;
    stepEls.forEach(function (el, i) {
      var active = i === stepIndex;
      el.classList.toggle("is-on", active);
      var button = el.querySelector(".step-btn");
      if (button) button.setAttribute("aria-pressed", String(active));
    });
    if (currentLabel) {
      currentLabel.textContent = String(stepIndex + 1).padStart(2, "0");
    }
  }

  function startSteps() {
    if (reducedMotion || stepPaused) return;
    stopSteps();
    stepTimer = window.setInterval(function () {
      showStep(stepIndex + 1);
    }, INTERVAL);
  }

  function stopSteps() {
    if (stepTimer) {
      window.clearInterval(stepTimer);
      stepTimer = null;
    }
  }

  if (stepEls.length) {
    stepEls.forEach(function (el, i) {
      var button = el.querySelector(".step-btn");
      if (!button) return;
      button.addEventListener("click", function () {
        showStep(i);
        startSteps();
      });
      button.addEventListener("mouseenter", function () {
        showStep(i);
      });
    });

    carousel.addEventListener("mouseenter", function () {
      stepPaused = true;
      stopSteps();
    });
    carousel.addEventListener("mouseleave", function () {
      stepPaused = false;
      startSteps();
    });
    carousel.addEventListener("focusin", function () {
      stepPaused = true;
      stopSteps();
    });
    carousel.addEventListener("focusout", function () {
      stepPaused = false;
      startSteps();
    });

    showStep(0);
    startSteps();
  }

  /* ── footer year ───────────────────────────────────────────────────── */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
