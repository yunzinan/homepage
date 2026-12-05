(() => {
  // 1. Theme Switcher (matches blog.yunzinan.top's preferred-theme key)
  const themeBtn = document.querySelector("[data-theme-toggle]");
  const themeVal = document.querySelector("[data-theme-icon]");

  function renderTheme() {
    const isDark = document.documentElement.dataset.theme === "dark";
    if (themeVal && themeBtn) {
      themeVal.textContent = isDark
        ? themeBtn.dataset.themeDark || "Dark"
        : themeBtn.dataset.themeLight || "Light";
    }
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", isDark ? "#09090b" : "#ffffff");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("preferred-theme", next);
      } catch {
        // Ignore storage errors in private browsing
      }
      renderTheme();
    });
    renderTheme();
  }

  // 2. Toast helper for Copy actions
  const toast = document.querySelector("[data-copy-toast]");
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 2000);
  }

  document.querySelectorAll("[data-copy-text]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy-text") || "";
      const label = btn.getAttribute("data-copy-label") || "Copied to clipboard";
      try {
        await navigator.clipboard.writeText(text);
        showToast(label);
      } catch {
        showToast(text);
      }
    });
  });

  // 3. Inline Abstract / BibTeX Drawers (Mayank-style expandable panels)
  document.querySelectorAll("[data-drawer-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-drawer-toggle");
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;

      const card = btn.closest(".pub-body");
      const willOpen = target.hidden;

      if (card) {
        card.querySelectorAll(".pub-drawer").forEach((d) => {
          d.hidden = true;
        });
        card.querySelectorAll("[data-drawer-toggle]").forEach((b) => {
          b.setAttribute("aria-expanded", "false");
        });
      }

      target.hidden = !willOpen;
      btn.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-copy-target");
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      try {
        await navigator.clipboard.writeText(el.textContent.trim());
        const prev = btn.textContent;
        btn.textContent = "Copied!";
        showToast("BibTeX copied to clipboard");
        setTimeout(() => {
          btn.textContent = prev;
        }, 1600);
      } catch {
        showToast("Press Cmd/Ctrl+C to copy");
      }
    });
  });

  // 4. Publication Media Switcher (Demo Video / Figure 1 Teaser / Workflow)
  document.querySelectorAll("[data-media-card]").forEach((card) => {
    const tabs = card.querySelectorAll("[data-media-tab]");
    const panes = card.querySelectorAll("[data-media-pane]");
    const hint = card.querySelector("[data-media-hint]");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.getAttribute("data-media-tab");
        tabs.forEach((t) => t.classList.toggle("active", t === tab));
        panes.forEach((p) => {
          const match = p.getAttribute("data-media-pane") === key;
          p.hidden = !match;
          const vid = p.querySelector("video");
          if (vid) {
            if (match) vid.play().catch(() => {});
            else vid.pause();
          }
        });
        if (hint) {
          hint.textContent = key === "demo" ? "24fps closed-loop rollout" : "Click figure to zoom";
        }
      });
    });
  });

  // 5. Image Lightbox (matches blog.yunzinan.top behavior)
  const lightbox = document.querySelector("[data-lightbox]");
  const lightboxImg = document.querySelector("[data-lightbox-img]");
  const lightboxCap = document.querySelector("[data-lightbox-caption]");
  const lightboxClose = document.querySelector("[data-lightbox-close]");
  let lastFocus = null;

  function openLightbox(img) {
    if (!lightbox || !lightboxImg) return;
    const src = img.getAttribute("data-full-src") || img.currentSrc || img.src;
    if (!src) return;
    lastFocus = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = img.alt || "";
    if (lightboxCap) {
      const cap = img.getAttribute("data-caption") || img.alt || "";
      lightboxCap.textContent = cap;
      lightboxCap.hidden = !cap;
    }
    lightbox.hidden = false;
    document.documentElement.classList.add("lightbox-open");
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightboxImg) return;
    lightbox.hidden = true;
    lightboxImg.removeAttribute("src");
    document.documentElement.classList.remove("lightbox-open");
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  }

  document.querySelectorAll("[data-zoomable]").forEach((img) => {
    img.addEventListener("click", () => openLightbox(img));
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(img);
      }
    });
  });

  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  lightboxClose?.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (e) => {
    if (lightbox && !lightbox.hidden && e.key === "Escape") {
      e.preventDefault();
      closeLightbox();
    }
  });

  // 6. Scroll-Spy for Sticky Dock Navigation
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (sections.length > 0) {
    const onScroll = () => {
      const offset = window.scrollY + 150;
      let activeId = sections[0].id;
      for (const sec of sections) {
        if (sec.offsetTop <= offset) activeId = sec.id;
      }
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
