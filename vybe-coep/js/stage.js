/**
 * VYBE Stage Module
 * Handles the kinetic cinema-tech preloader, dual-lens 3D glasses mode,
 * spotlight scroll-spy navigation, and mobile/dropdown menus.
 */
(function () {
  const DEVANAGARI_GLYPHS = {
    V: "वा",
    Y: "य्",
    B: "ब",
    E: "टे",
  };

  function padPercent(val) {
    return String(Math.min(100, Math.max(0, Math.round(val)))).padStart(3, "0") + "%";
  }

  function initPreloader() {
    const preloader = document.getElementById("preloader");
    const fillEl = document.getElementById("preloaderFill");
    const percentEl = document.getElementById("preloaderPercent");
    const progressEl = document.getElementById("preloaderProgress");
    const skipBtn = document.getElementById("skipPreloaderBtn");
    const glyphs = Array.from(document.querySelectorAll("#preloaderWordmark .kinetic-glyph"));

    let rafId = null;
    let glyphTimer = null;
    let finished = false;

    function resetGlyphs() {
      glyphs.forEach((el) => {
        el.textContent = el.dataset.char;
        el.classList.remove("is-outline", "is-devanagari");
      });
    }

    function morphRandomGlyphs(progress) {
      if (progress >= 88) {
        resetGlyphs();
        return;
      }
      glyphs.forEach((el, idx) => {
        const baseChar = el.dataset.char;
        const roll = Math.random();
        el.classList.remove("is-outline", "is-devanagari");

        if (progress < 42 && idx === 1 && roll < 0.72) {
          el.textContent = DEVANAGARI_GLYPHS[baseChar] || baseChar;
          el.classList.add("is-devanagari");
        } else if (roll < 0.34) {
          el.textContent = baseChar;
          el.classList.add("is-outline");
        } else if (roll < 0.5) {
          el.textContent = DEVANAGARI_GLYPHS[baseChar] || baseChar;
          el.classList.add("is-devanagari");
        } else {
          el.textContent = baseChar;
        }
      });
    }

    function completePreloader() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(rafId);
      clearInterval(glyphTimer);
      resetGlyphs();
      fillEl.style.width = "100%";
      percentEl.textContent = "100%";
      progressEl.setAttribute("aria-valuenow", "100");

      setTimeout(() => {
        preloader.classList.add("is-hidden");
        document.body.classList.remove("is-preloading");
      }, 240);
    }

    function play() {
      finished = false;
      document.body.classList.add("is-preloading");
      preloader.classList.remove("is-hidden");
      fillEl.style.width = "0%";
      percentEl.textContent = "000%";

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const duration = reduced ? 320 : 2100;
      const startTime = performance.now();

      clearInterval(glyphTimer);
      glyphTimer = setInterval(() => {
        const currentVal = parseInt(percentEl.textContent, 10) || 0;
        morphRandomGlyphs(currentVal);
      }, 160);

      function tick(now) {
        if (finished) return;
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        // Smooth ease-out curve so early reel ticks are legible
        const eased = 1 - Math.pow(1 - t, 2.1);
        const pct = Math.round(eased * 100);

        fillEl.style.width = pct + "%";
        percentEl.textContent = padPercent(pct);
        progressEl.setAttribute("aria-valuenow", String(pct));

        if (t < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          completePreloader();
        }
      }

      rafId = requestAnimationFrame(tick);
    }

    skipBtn.addEventListener("click", completePreloader);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !preloader.classList.contains("is-hidden")) {
        completePreloader();
      }
    });

    // Trigger on initial load
    play();

    return { replay: play, skip: completePreloader };
  }

  function initHeroInteractions(preloaderController) {
    const cinemaScreen = document.getElementById("cinemaScreen");
    const lensBlueprint = document.getElementById("lensBlueprint");
    const toggle3DBtn = document.getElementById("toggle3DBtn");
    const replayBtn = document.getElementById("replayEntranceBtn");
    const navReplayBtn = document.getElementById("navReplayIntro");
    const mobileReplayBtn = document.getElementById("mobileReplayBtn");
    const footerReplayBtn = document.getElementById("footerReplayBtn");

    let is3DActive = true;

    function update3DState() {
      cinemaScreen.classList.toggle("is-3d-active", is3DActive);
      toggle3DBtn.textContent = is3DActive ? "REMOVE 3D GLASSES" : "WEAR 3D GLASSES";
      toggle3DBtn.setAttribute("aria-pressed", String(is3DActive));
    }

    toggle3DBtn.addEventListener("click", () => {
      is3DActive = !is3DActive;
      update3DState();
    });

    cinemaScreen.addEventListener("pointermove", (e) => {
      if (!is3DActive) return;
      const rect = cinemaScreen.getBoundingClientRect();
      const pct = Math.min(82, Math.max(18, ((e.clientX - rect.left) / rect.width) * 100));
      lensBlueprint.style.setProperty("--split-x", pct.toFixed(1) + "%");
    });

    cinemaScreen.addEventListener("pointerleave", () => {
      lensBlueprint.style.setProperty("--split-x", "50%");
    });

    // Hero title interactive Devanagari hover peek
    document.querySelectorAll("#heroWordmark .hero-letter").forEach((el) => {
      const orig = el.textContent;
      const dev = el.dataset.dev;
      el.addEventListener("mouseenter", () => {
        if (dev) el.textContent = dev;
      });
      el.addEventListener("mouseleave", () => {
        el.textContent = orig;
      });
    });

    [replayBtn, navReplayBtn, mobileReplayBtn, footerReplayBtn].forEach((btn) => {
      if (!btn) return;
      btn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        setTimeout(() => preloaderController.replay(), 180);
      });
    });

    update3DState();
  }

  function initNavigationSpotlights() {
    const navItems = Array.from(document.querySelectorAll(".nav-item[data-nav]"));
    const dropdownWrap = document.getElementById("moreNavDropdown");
    const dropdownBtn = document.getElementById("moreNavToggle");
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const mobileDrawer = document.getElementById("mobileDrawer");

    function setActiveNav(id) {
      navItems.forEach((item) => {
        item.classList.toggle("is-active", item.dataset.nav === id);
      });
    }

    const sectionIds = navItems.map((n) => n.dataset.nav);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
    );

    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    dropdownBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = dropdownWrap.classList.toggle("is-open");
      dropdownBtn.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("click", (e) => {
      if (!dropdownWrap.contains(e.target)) {
        dropdownWrap.classList.remove("is-open");
        dropdownBtn.setAttribute("aria-expanded", "false");
      }
    });

    mobileBtn.addEventListener("click", () => {
      const open = mobileDrawer.classList.toggle("is-open");
      mobileBtn.setAttribute("aria-expanded", String(open));
    });

    mobileDrawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        mobileDrawer.classList.remove("is-open");
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const preloaderController = initPreloader();
    initHeroInteractions(preloaderController);
    initNavigationSpotlights();
    window.VYBE_STAGE = {
      replayEntrance: preloaderController.replay,
    };
  });
})();
