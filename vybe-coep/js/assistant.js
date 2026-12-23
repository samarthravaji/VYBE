/**
 * VYBE Assistant & Floating Bulletin Module
 * Powers "VybeBot on Call" interactive club concierge and the 1/3 announcement card.
 */
(function () {
  function initPromoCard() {
    const announcements = (window.VYBE_DATA && window.VYBE_DATA.ANNOUNCEMENTS) || [];
    if (!announcements.length) return;

    let idx = 0;
    const card = document.getElementById("promoCard");
    const restoreBtn = document.getElementById("promoRestoreBtn");
    const restoreCount = document.getElementById("promoRestoreCount");
    const closeBtn = document.getElementById("promoCloseBtn");
    const eyebrowEl = document.getElementById("promoEyebrow");
    const titleEl = document.getElementById("promoTitle");
    const descEl = document.getElementById("promoDesc");
    const ctaBtn = document.getElementById("promoCtaBtn");
    const countEl = document.getElementById("promoCount");
    const prevBtn = document.getElementById("promoPrevBtn");
    const nextBtn = document.getElementById("promoNextBtn");
    const mascotEl = document.querySelector(".promo-mascot");

    restoreCount.textContent = String(announcements.length);

    function renderSlide() {
      const item = announcements[idx];
      eyebrowEl.textContent = item.eyebrow;
      titleEl.textContent = item.title;
      descEl.textContent = item.description;
      ctaBtn.textContent = item.ctaLabel;
      countEl.textContent = `${idx + 1}/${announcements.length}`;
    }

    prevBtn.addEventListener("click", () => {
      idx = (idx - 1 + announcements.length) % announcements.length;
      renderSlide();
    });

    nextBtn.addEventListener("click", () => {
      idx = (idx + 1) % announcements.length;
      renderSlide();
    });

    ctaBtn.addEventListener("click", () => {
      const target = document.querySelector(announcements[idx].targetSection);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    });

    closeBtn.addEventListener("click", () => {
      card.classList.add("is-hidden");
      if (mascotEl) mascotEl.style.display = "none";
      restoreBtn.classList.add("is-visible");
    });

    restoreBtn.addEventListener("click", () => {
      card.classList.remove("is-hidden");
      if (mascotEl) mascotEl.style.display = "";
      restoreBtn.classList.remove("is-visible");
    });

    renderSlide();
  }

  function initAssistant() {
    const chatCard = document.getElementById("vybeChatCard");
    const minBtn = document.getElementById("vybeMinBtn");
    const launcherBtn = document.getElementById("vybeLauncherBtn");
    const chatBody = document.getElementById("vybeChatBody");
    const chatForm = document.getElementById("vybeChatForm");
    const chatInput = document.getElementById("vybeChatInput");
    const chipsWrap = document.getElementById("vybeQuickChips");

    let isOpen = window.innerWidth >= 1220;
    let userToggled = false;

    function toggleWidget(open, byUser = false) {
      if (byUser) userToggled = true;
      isOpen = open;
      chatCard.classList.toggle("is-collapsed", !isOpen);
      launcherBtn.setAttribute("aria-expanded", String(isOpen));
    }

    toggleWidget(isOpen, false);

    minBtn.addEventListener("click", () => toggleWidget(false, true));
    launcherBtn.addEventListener("click", () => toggleWidget(!isOpen, true));

    // Auto-collapse VybeBot into the compact pill while scrolling past the hero stage
    // unless the user deliberately toggled it open/closed.
    window.addEventListener(
      "scroll",
      () => {
        if (userToggled) return;
        const heroEl = document.getElementById("home");
        const threshold = heroEl ? heroEl.offsetHeight * 0.55 : 420;
        const shouldShow = window.innerWidth >= 1220 && window.scrollY < threshold;
        if (shouldShow !== isOpen) {
          toggleWidget(shouldShow, false);
        }
      },
      { passive: true }
    );

    function appendMessage(sender, text, actions = []) {
      const bubble = document.createElement("div");
      bubble.className = `chat-msg ${sender === "user" ? "is-user" : "is-bot"}`;

      if (sender === "bot") {
        const label = document.createElement("span");
        label.className = "chat-msg-label";
        label.textContent = "BYTE";
        bubble.appendChild(label);
      }

      const body = document.createElement("div");
      body.textContent = text;
      bubble.appendChild(body);

      if (actions.length) {
        const actWrap = document.createElement("div");
        actWrap.style.display = "flex";
        actWrap.style.flexWrap = "wrap";
        actWrap.style.gap = "6px";
        actWrap.style.marginTop = "6px";

        actions.forEach((act) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "chat-msg-action";
          btn.textContent = act.label;
          btn.addEventListener("click", act.onClick);
          actWrap.appendChild(btn);
        });
        bubble.appendChild(actWrap);
      }

      chatBody.appendChild(bubble);
      chatBody.scrollTop = chatBody.scrollHeight;
    }

    function focusTrack(trackId) {
      const section = document.getElementById("tracks");
      if (section) section.scrollIntoView({ behavior: "smooth" });
      document.querySelectorAll(".track-card").forEach((card) => {
        card.classList.toggle("is-highlighted", card.dataset.trackId === trackId);
      });
    }

    function respondToPrompt(rawText) {
      const q = rawText.trim().toLowerCase();
      if (!q) return;

      if (q.includes("find my track") || q.includes("track")) {
        appendMessage("bot", "Which vibe excites you most? Tap one to jump straight to that COEP squad:", [
          { label: "AI & Agents", onClick: () => focusTrack("ai-ml") },
          { label: "Web & Cloud", onClick: () => focusTrack("web-cloud") },
          { label: "Robotics & IoT", onClick: () => focusTrack("robotics-iot") },
          { label: "CyberSec & CTF", onClick: () => focusTrack("cybersec") },
          { label: "Systems & Rust", onClick: () => focusTrack("systems-oss") },
          { label: "Creative Tech", onClick: () => focusTrack("creative-ux") },
        ]);
        return;
      }

      if (q.includes("happening") || q.includes("event") || q.includes("hackathon") || q.includes("codesprint")) {
        appendMessage(
          "bot",
          "Upcoming hackathons, workshops, and Friday Tech Jams are coming soon! Register below to be notified as soon as schedules drop.",
          [
            {
              label: "See Events Section →",
              onClick: () => document.getElementById("events").scrollIntoView({ behavior: "smooth" }),
            },
          ]
        );
        return;
      }

      if (q.includes("join") || q.includes("register") || q.includes("pass") || q.includes("apply")) {
        appendMessage(
          "bot",
          "Registering for VYBE takes under 60 seconds! Any COEP branch or year can register—no prior hackathon experience required.",
          [
            {
              label: "Register Now →",
              onClick: () => document.getElementById("join").scrollIntoView({ behavior: "smooth" }),
            },
          ]
        );
        return;
      }

      if (q.includes("ai") || q.includes("ml") || q.includes("llm")) {
        appendMessage(
          "bot",
          "AI & Applied Intelligence is one of our six specialized tracks at COEP. Register and pick AI & Applied Intelligence to join the squad!",
          [{ label: "Highlight AI Track", onClick: () => focusTrack("ai-ml") }]
        );
        return;
      }

      if (q.includes("robot") || q.includes("iot") || q.includes("hardware") || q.includes("mech") || q.includes("entc")) {
        appendMessage(
          "bot",
          "Robotics, Embedded & IoT brings together EnTC, Mech, Electrical & CS builders inside VYBE!",
          [{ label: "Highlight Robotics Track", onClick: () => focusTrack("robotics-iot") }]
        );
        return;
      }

      if (q.includes("where") || q.includes("venue") || q.includes("campus") || q.includes("coep") || q.includes("location")) {
        appendMessage(
          "bot",
          "We are based at COEP Technological University (Shivajinagar, Pune). Campus session venues will be shared with registered members."
        );
        return;
      }

      if (q.includes("project") || q.includes("github") || q.includes("build")) {
        appendMessage("bot", "Our first VYBE Labs student builds are kicking off soon—register to join a founding project squad!", [
          {
            label: "Register Now →",
            onClick: () => document.getElementById("join").scrollIntoView({ behavior: "smooth" }),
          },
        ]);
        return;
      }

      appendMessage(
        "bot",
        "I can help you explore VYBE's 6 COEP tech tracks, point you to our portfolios, or take you straight to Register!",
        [
          { label: "Pick a Track", onClick: () => respondToPrompt("find my track") },
          { label: "Register", onClick: () => document.getElementById("join").scrollIntoView({ behavior: "smooth" }) },
        ]
      );
    }

    chipsWrap.querySelectorAll(".vybe-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const prompt = chip.dataset.prompt || chip.textContent;
        appendMessage("user", prompt);
        setTimeout(() => respondToPrompt(prompt), 180);
      });
    });

    chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = chatInput.value.trim();
      if (!text) return;
      appendMessage("user", text);
      chatInput.value = "";
      setTimeout(() => respondToPrompt(text), 200);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPromoCard();
    initAssistant();
  });
})();
