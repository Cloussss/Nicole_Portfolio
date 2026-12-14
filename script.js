(() => {
  "use strict";

  const THEME_STORAGE_KEY = "portfolio-theme";
  const ROLES = [
    "simple web pages",
    "neat layouts",
    "small practice apps",
    "clean designs",
  ];

  /**
   * Show a brief floating toast notification.
   * @param {string} message
   */
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(showToast.timerId);
    showToast.timerId = window.setTimeout(() => {
      toast.classList.remove("visible");
    }, 2400);
  }

  /**
   * Initialize light/dark theme from saved preference or OS setting.
   */
  function initThemeToggle() {
    const toggleBtn = document.getElementById("theme-toggle");
    const root = document.documentElement;
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = savedTheme || (prefersDark ? "dark" : "light");

    const applyTheme = (theme) => {
      root.setAttribute("data-theme", theme);
      if (toggleBtn) {
        toggleBtn.setAttribute(
          "aria-label",
          theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
        );
      }
    };

    applyTheme(initialTheme);

    toggleBtn?.addEventListener("click", () => {
      const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(nextTheme);
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    });
  }

  /**
   * Initialize mobile navigation drawer behavior.
   */
  function initMobileMenu() {
    const menuBtn = document.getElementById("menu-toggle");
    const nav = document.getElementById("site-nav");
    if (!menuBtn || !nav) return;

    const setOpen = (isOpen) => {
      nav.classList.toggle("open", isOpen);
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    };

    menuBtn.addEventListener("click", () => {
      setOpen(!nav.classList.contains("open"));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        setOpen(false);
        menuBtn.focus();
      }
    });
  }

  /**
   * Cycle hero role phrases unless reduced motion is preferred.
   */
  function initRoleRotator() {
    const target = document.getElementById("typed-role");
    if (!target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let roleIndex = 0;
    let charIndex = ROLES[0].length;
    let isDeleting = true;

    const tick = () => {
      const current = ROLES[roleIndex];

      if (isDeleting) {
        charIndex -= 1;
        target.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          isDeleting = false;
          roleIndex = (roleIndex + 1) % ROLES.length;
          window.setTimeout(tick, 320);
          return;
        }
        window.setTimeout(tick, 36);
        return;
      }

      charIndex += 1;
      target.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        isDeleting = true;
        window.setTimeout(tick, 1800);
        return;
      }
      window.setTimeout(tick, 58);
    };

    window.setTimeout(tick, 2000);
  }

  /**
   * Shared filter handler for categorized card grids (skills, projects).
   * @param {string} buttonSelector
   * @param {string} filterAttr
   * @param {string} cardSelector
   * @param {string} categoryAttr
   */
  function initCategoryFilter(buttonSelector, filterAttr, cardSelector, categoryAttr) {
    const buttons = document.querySelectorAll(buttonSelector);
    const cards = document.querySelectorAll(cardSelector);
    if (!buttons.length || !cards.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute(filterAttr);

        buttons.forEach((item) => {
          const isActive = item === btn;
          item.classList.toggle("active", isActive);
          item.setAttribute("aria-selected", String(isActive));
        });

        cards.forEach((card) => {
          const category = card.getAttribute(categoryAttr);
          const visible = selected === "all" || category === selected;
          card.classList.toggle("is-hidden", !visible);
        });
      });
    });
  }

  /**
   * Highlight active nav link and trigger scroll-reveal animations.
   */
  function initScrollObservers() {
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.12 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }

    const sections = document.querySelectorAll("main section[id]");
    const navLinks = document.querySelectorAll(".nav-link");
    if (!sections.length || !navLinks.length || !("IntersectionObserver" in window)) return;

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      { rootMargin: "-40% 0px -50% 0px" }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /**
   * Initialize project details modal dialog.
   */
  function initProjectModal() {
    const modal = document.getElementById("project-modal");
    const titleEl = document.getElementById("modal-title");
    const metaEl = document.getElementById("modal-meta");
    const summaryEl = document.getElementById("modal-summary");
    const stackEl = document.getElementById("modal-stack");
    const closeBtns = [
      document.getElementById("modal-close"),
      document.getElementById("modal-done"),
    ];

    if (!modal || !titleEl || !metaEl || !summaryEl || !stackEl) return;

    document.querySelectorAll(".project-detail-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const { projectTitle, projectYear, projectRole, projectSummary, projectStack } = btn.dataset;
        titleEl.textContent = projectTitle || "";
        metaEl.textContent = `${projectYear || ""} · ${projectRole || ""}`;
        summaryEl.textContent = projectSummary || "";
        stackEl.textContent = projectStack || "";
        modal.showModal();
      });
    });

    closeBtns.forEach((btn) => {
      btn?.addEventListener("click", () => modal.close());
    });

    modal.addEventListener("click", (event) => {
      if (event.target === modal) modal.close();
    });
  }

  /**
   * Copy contact text to clipboard with fallback feedback.
   */
  function initCopyButtons() {
    const copyBtn = document.getElementById("copy-email-btn");
    if (!copyBtn) return;

    copyBtn.addEventListener("click", async () => {
      const value = copyBtn.dataset.copy;
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        showToast("Email copied to clipboard");
      } catch {
        showToast(`Email: ${value}`);
      }
    });
  }

  /**
   * Validate and handle contact form submission locally.
   */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    const statusEl = document.getElementById("form-status");
    if (!form || !statusEl) return;

    const fields = [
      {
        input: document.getElementById("name"),
        error: document.getElementById("name-error"),
        validate: (val) => (val.trim().length >= 2 ? "" : "Please enter your name."),
      },
      {
        input: document.getElementById("email"),
        error: document.getElementById("email-error"),
        validate: (val) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim())
            ? ""
            : "Please enter a valid email address.",
      },
      {
        input: document.getElementById("message"),
        error: document.getElementById("message-error"),
        validate: (val) =>
          val.trim().length >= 10 ? "" : "Please enter a message (at least 10 characters).",
      },
    ];

    fields.forEach(({ input, error }) => {
      input?.addEventListener("input", () => {
        if (error) error.textContent = "";
        statusEl.textContent = "";
        statusEl.className = "form-status";
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let hasError = false;
      fields.forEach(({ input, error, validate }) => {
        const message = validate(input?.value || "");
        if (error) error.textContent = message;
        if (message) hasError = true;
      });

      if (hasError) {
        statusEl.textContent = "Please fix the highlighted fields above.";
        statusEl.className = "form-status error";
        return;
      }

      const senderName = fields[0].input?.value.trim() || "there";
      form.reset();
      statusEl.textContent = `Thanks, ${senderName}! Your message is ready — connect a form endpoint to send live emails.`;
      statusEl.className = "form-status success";
      showToast("Message validated");
    });
  }

  /**
   * Set dynamic footer year and print button action.
   */
  function initUtilities() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    const printBtn = document.getElementById("print-resume-btn");
    printBtn?.addEventListener("click", () => window.print());

    const backToTop = document.querySelector(".back-to-top");
    backToTop?.addEventListener("click", (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThemeToggle();
    initMobileMenu();
    initRoleRotator();
    initCategoryFilter("[data-skill-filter]", "data-skill-filter", ".skill-card", "data-category");
    initCategoryFilter(
      "[data-project-filter]",
      "data-project-filter",
      ".project-card",
      "data-project-category"
    );
    initScrollObservers();
    initProjectModal();
    initCopyButtons();
    initContactForm();
    initUtilities();
  });
})();