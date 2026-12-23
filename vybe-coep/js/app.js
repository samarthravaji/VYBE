/**
 * VYBE Main Application Controller
 * Renders club sections from VYBE_DATA and powers minimal tracks,
 * empty states, interactive portfolio reveals, specific member QR passes,
 * and authenticated Member User Page.
 */
(function () {
  const DATA = window.VYBE_DATA || {};
  const API_BASE =
    window.location.protocol && window.location.protocol.startsWith("http")
      ? ""
      : "http://localhost:5005";
  const STORAGE_SESSION = "vybe_session_v1";
  const STORAGE_TOKEN = "vybe_token_v1";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  /**
   * Generates a deterministic 21x21 QR-style matrix SVG specific to a user's seed.
   */
  function renderQrSvg(seed, className = "ticket-qr") {
    const size = 21;
    const isFinderArea = (r, c) =>
      (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);

    const drawFinder = (r0, c0) => {
      let out = "";
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          if (border || center) {
            out += `<rect x="${(c0 + c) * 4 + 2}" y="${(r0 + r) * 4 + 2}" width="3.6" height="3.6" rx="0.6" fill="#22D3EE" />`;
          }
        }
      }
      return out;
    };

    let modules = drawFinder(0, 0) + drawFinder(0, size - 7) + drawFinder(size - 7, 0);
    const baseHash = hashString(seed);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinderArea(r, c)) continue;
        // Timing lines on row 6 / col 6
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) {
            modules += `<rect x="${c * 4 + 2}" y="${r * 4 + 2}" width="3.6" height="3.6" rx="0.6" fill="#22D3EE" />`;
          }
          continue;
        }
        const cellHash = hashString(`${baseHash}:${r}:${c}:${seed}`);
        if (cellHash % 2 === 0) {
          const fill = cellHash % 6 === 0 ? "#8568FF" : "#22D3EE";
          modules += `<rect x="${c * 4 + 2}" y="${r * 4 + 2}" width="3.6" height="3.6" rx="0.6" fill="${fill}" />`;
        }
      }
    }

    const viewBoxSize = size * 4 + 4;
    return `<svg class="${className}" viewBox="0 0 ${viewBoxSize} ${viewBoxSize}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Unique Member QR Code">${modules}</svg>`;
  }

  function loadToken() {
    try {
      return localStorage.getItem(STORAGE_TOKEN) || "";
    } catch {
      return "";
    }
  }

  function saveToken(token) {
    try {
      if (token) {
        localStorage.setItem(STORAGE_TOKEN, token);
      } else {
        localStorage.removeItem(STORAGE_TOKEN);
      }
    } catch {
      // Ignore storage issues
    }
  }

  async function apiRequest(path, options = {}) {
    const token = loadToken();
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(payload.error || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return payload;
  }

  function loadSession() {
    try {
      const raw = localStorage.getItem(STORAGE_SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveSession(member, token) {
    try {
      if (member) {
        localStorage.setItem(STORAGE_SESSION, JSON.stringify(member));
        if (token) saveToken(token);
      } else {
        localStorage.removeItem(STORAGE_SESSION);
        saveToken("");
      }
    } catch {
      // Ignore storage issues
    }
  }

  function getInitials(name) {
    const parts = String(name || "V").trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return String(name).slice(0, 2).toUpperCase();
  }

  function createModalController() {
    const backdrop = document.getElementById("vybeModal");
    const content = document.getElementById("modalContent");
    const closeBtn = document.getElementById("modalCloseBtn");

    function open(html) {
      content.innerHTML = html;
      backdrop.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function close() {
      backdrop.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    closeBtn.addEventListener("click", close);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
        close();
      }
    });

    return { open, close, content };
  }

  function renderStats() {
    const grid = document.getElementById("statsGrid");
    const stats = (DATA.CLUB_INFO && DATA.CLUB_INFO.stats) || [];
    grid.innerHTML = stats
      .map(
        (stat, idx) => `
      <div class="stat-card" data-stat-index="${idx}">
        <div class="stat-value" data-target="${stat.value}" data-suffix="${escapeHtml(stat.suffix)}">0${escapeHtml(stat.suffix)}</div>
        <div class="stat-label">${escapeHtml(stat.label)}</div>
      </div>`
      )
      .join("");

    let animated = false;
    const obs = new IntersectionObserver(
      (entries) => {
        if (animated || !entries.some((e) => e.isIntersecting)) return;
        animated = true;
        grid.querySelectorAll(".stat-value").forEach((el) => {
          const target = parseInt(el.dataset.target, 10) || 0;
          const suffix = el.dataset.suffix || "";
          if (target === 0) {
            el.textContent = "0" + suffix;
            return;
          }
          const start = performance.now();
          const dur = 950;
          function step(now) {
            const p = Math.min(1, (now - start) / dur);
            const cur = Math.round(target * (1 - Math.pow(1 - p, 3)));
            el.textContent = cur + suffix;
            if (p < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      },
      { threshold: 0.25 }
    );
    obs.observe(grid);
  }

  function renderTracks() {
    const grid = document.getElementById("tracksGrid");
    const trackSelect = document.getElementById("memberTrack");
    const tracks = DATA.TRACKS || [];

    grid.innerHTML = tracks
      .map(
        (t) => `
      <article class="track-card is-minimal" data-track-id="${escapeHtml(t.id)}">
        <div class="track-minimal-row">
          <h3>${escapeHtml(t.name)}</h3>
          <span class="track-dot ${escapeHtml(t.accent)}" aria-hidden="true"></span>
        </div>
      </article>`
      )
      .join("");

    if (trackSelect) {
      trackSelect.innerHTML =
        `<option value="">Choose Primary Track</option>` +
        tracks.map((t) => `<option value="${escapeHtml(t.name)}">${escapeHtml(t.name)}</option>`).join("");
    }
  }

  function renderEvents() {
    const grid = document.getElementById("eventsGrid");
    const events = DATA.EVENTS || [];

    if (!events.length) {
      grid.innerHTML = `
        <div class="empty-stage-card">
          <span class="badge is-cyan">EVENTS & HACKATHONS</span>
          <h3>Coming Soon</h3>
          <p>Our upcoming workshops, Friday Tech Jams, and hackathons are in the works. Register below to get notified first.</p>
          <a href="#join" class="btn-primary">Register for Updates →</a>
        </div>`;
      return;
    }

    grid.innerHTML = events
      .map((ev) => {
        const dateLabel = ev.eventDate
          ? new Date(ev.eventDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })
          : "TBA";
        const rsvpCount = Array.isArray(ev.rsvps) ? ev.rsvps.length : 0;
        return `
        <article class="pillar-card">
          <div class="pillar-num">${escapeHtml(ev.category || "EVENT")} • ${escapeHtml(dateLabel)}</div>
          <h3>${escapeHtml(ev.title)}</h3>
          <p>${escapeHtml(ev.description)}</p>
          <div style="margin-top: 12px; font-family: var(--font-mono); font-size: 0.75rem; color: var(--accent-cyan);">
            ${escapeHtml(ev.venue || "COEP Campus")} • ${rsvpCount}/${escapeHtml(String(ev.capacity || 120))} RSVPs
          </div>
        </article>`;
      })
      .join("");
  }

  function renderProjects() {
    const grid = document.getElementById("projectsGrid");
    const projects = DATA.PROJECTS || [];

    if (!projects.length) {
      grid.innerHTML = `
        <div class="empty-stage-card">
          <span class="badge is-gold">VYBE LABS</span>
          <h3>Projects Coming Soon</h3>
          <p>No projects have been shipped yet—our founding COEP squads are kicking off their first builds.</p>
        </div>`;
      return;
    }

    grid.innerHTML = projects
      .map(
        (p) => `
      <article class="pillar-card">
        <div class="pillar-num">${escapeHtml(p.track || "VYBE LABS")}</div>
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.tagline)}</p>
        <div style="margin-top: 10px; display: flex; flex-wrap: wrap; gap: 6px;">
          ${(p.techStack || []).map((t) => `<span class="stack-chip">${escapeHtml(t)}</span>`).join("")}
        </div>
      </article>`
      )
      .join("");
  }

  function renderGallery() {
    const track = document.getElementById("galleryTrack");
    const frames = DATA.GALLERY_FRAMES || [];

    if (!frames.length) {
      track.innerHTML = `
        <div class="empty-stage-card is-filmstrip">
          <span class="badge is-cyan">REEL 01 • ARCHIVE</span>
          <h3>Moments Coming Soon</h3>
          <p>Snapshots from our upcoming COEP sessions, build nights, and demos will appear on this reel.</p>
        </div>`;
      return;
    }

    track.innerHTML = frames
      .map(
        (f) => `
      <figure class="filmstrip-frame">
        <img src="${escapeHtml(f.imageUrl)}" alt="${escapeHtml(f.caption)}" loading="lazy" />
        <figcaption>${escapeHtml(f.caption)}</figcaption>
      </figure>`
      )
      .join("");
  }

  function renderTeam() {
    const grid = document.getElementById("teamGrid");
    const team = DATA.TEAM || [];

    grid.innerHTML = team
      .map(
        (m, idx) => `
      <article
        class="team-card is-portfolio"
        data-portfolio-idx="${idx}"
        tabindex="0"
        role="button"
        aria-expanded="false"
      >
        <div class="portfolio-top">
          <div class="team-avatar">${escapeHtml(m.initials)}</div>
          <span class="badge is-cyan">PORTFOLIO</span>
        </div>
        <h3>${escapeHtml(m.portfolio)}</h3>
        <div class="portfolio-toggle-hint">Click to view members ▾</div>
        <div class="portfolio-members" aria-hidden="true">
          <div class="portfolio-members-label">Members</div>
          <div class="portfolio-member-chips">
            ${m.members.map((member) => `<span class="member-chip">${escapeHtml(member)}</span>`).join("")}
          </div>
        </div>
      </article>`
      )
      .join("");

    grid.querySelectorAll(".team-card.is-portfolio").forEach((card) => {
      const hint = card.querySelector(".portfolio-toggle-hint");
      const panel = card.querySelector(".portfolio-members");

      function toggleMembers() {
        const expanded = card.classList.toggle("is-expanded");
        card.setAttribute("aria-expanded", String(expanded));
        if (panel) panel.setAttribute("aria-hidden", String(!expanded));
        if (hint) {
          hint.textContent = expanded ? "Hide members ▴" : "Click to view members ▾";
        }
      }

      card.addEventListener("click", toggleMembers);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleMembers();
        }
      });
    });
  }

  function initRegistrationAndPortal(modal) {
    const joinForm = document.getElementById("joinForm");
    const loginForm = document.getElementById("memberLoginForm");
    const loginErrorEl = document.getElementById("loginErrorMsg");
    const tabRegisterBtn = document.getElementById("tabRegisterBtn");
    const tabLoginBtn = document.getElementById("tabLoginBtn");
    const registerPane = document.getElementById("registerTabPane");
    const loginPane = document.getElementById("loginTabPane");

    const navPortalBtn = document.getElementById("navPortalBtn");
    const mobilePortalBtn = document.getElementById("mobilePortalBtn");
    const userPageSection = document.getElementById("memberUserPage");
    const userPageContent = document.getElementById("userPageContent");
    const userPageBackBtn = document.getElementById("userPageBackBtn");
    const userPageLogoutBtn = document.getElementById("userPageLogoutBtn");

    function switchAuthTab(mode) {
      const isRegister = mode === "register";
      tabRegisterBtn.classList.toggle("is-active", isRegister);
      tabLoginBtn.classList.toggle("is-active", !isRegister);
      tabRegisterBtn.setAttribute("aria-selected", String(isRegister));
      tabLoginBtn.setAttribute("aria-selected", String(!isRegister));
      registerPane.hidden = !isRegister;
      loginPane.hidden = isRegister;
      if (loginErrorEl) loginErrorEl.hidden = true;
    }

    tabRegisterBtn.addEventListener("click", () => switchAuthTab("register"));
    tabLoginBtn.addEventListener("click", () => switchAuthTab("login"));

    function updateNavSessionState() {
      const session = loadSession();
      if (session) {
        const firstName = session.name.split(/\s+/)[0];
        if (navPortalBtn) navPortalBtn.textContent = `${firstName} ✦`;
        if (mobilePortalBtn) mobilePortalBtn.textContent = `My Profile (${firstName}) ✦`;
      } else {
        if (navPortalBtn) navPortalBtn.textContent = "Member Login";
        if (mobilePortalBtn) mobilePortalBtn.textContent = "Member Login ✦";
      }
    }

    function openUserPage(member) {
      if (!member) return;
      const announcements = DATA.ANNOUNCEMENTS || [];
      const portfoliosHtml =
        member.portfolios && member.portfolios.length
          ? member.portfolios.map((p) => `<span class="member-chip">${escapeHtml(p)}</span>`).join("")
          : `<span class="stack-chip">General Member • ${escapeHtml(member.track)}</span>`;

      userPageContent.innerHTML = `
        <div class="user-hero-banner">
          <div class="user-hero-identity">
            <div class="user-avatar-lg">${escapeHtml(getInitials(member.name))}</div>
            <div>
              <span class="badge ${member.isCore ? "is-gold" : "is-cyan"}">
                ${member.isCore ? "VYBE CORE TEAM" : "REGISTERED MEMBER"}
              </span>
              <h1 style="margin: 6px 0 4px; font-family: var(--font-display); font-size: clamp(1.5rem, 3vw, 2.2rem);">
                Welcome, ${escapeHtml(member.name)}
              </h1>
              <div style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--accent-cyan);">
                Member ID: ${escapeHtml(member.memberId)} • COEP Technological University
              </div>
            </div>
          </div>
          <div style="font-family: var(--font-mono); font-size: 0.78rem; color: var(--ink-secondary);">
            Status: <strong style="color: var(--accent-emerald);">Active '26</strong>
          </div>
        </div>

        <div class="user-dashboard-grid">
          <div class="user-panel-box">
            <h3>Member ID & Specific QR Code</h3>
            <div class="user-qr-card">
              ${renderQrSvg(member.qrSeed, "user-qr-large")}
              <div style="flex: 1; min-width: 190px;">
                <div style="font-family: var(--font-mono); font-size: 0.72rem; color: var(--accent-cyan); letter-spacing: 0.12em;">
                  ${escapeHtml(member.memberId)}
                </div>
                <div style="font-size: 1.18rem; font-weight: 800; margin: 4px 0 6px;">
                  ${escapeHtml(member.name)}
                </div>
                <div style="font-size: 0.84rem; color: var(--ink-secondary);">
                  Scan at VYBE workshops, Friday Tech Jams, and COEP campus check-ins.
                </div>
              </div>
            </div>

            <div class="user-info-list">
              <div class="user-info-row">
                <span>Full Name</span>
                <strong>${escapeHtml(member.name)}</strong>
              </div>
              <div class="user-info-row">
                <span>COEP MIS / ID</span>
                <strong>${escapeHtml(member.mis)}</strong>
              </div>
              <div class="user-info-row">
                <span>Year</span>
                <strong>${escapeHtml(member.year)}</strong>
              </div>
              <div class="user-info-row">
                <span>Primary Track</span>
                <strong>${escapeHtml(member.track)}</strong>
              </div>
              <div class="user-info-row">
                <span>Joined</span>
                <strong>${escapeHtml(member.registeredAt || "2026")}</strong>
              </div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; gap: 20px;">
            <div class="user-panel-box">
              <h3>Portfolios & Interests</h3>
              <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px;">
                ${portfoliosHtml}
              </div>
              <div style="font-family: var(--font-mono); font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent-cyan); margin-bottom: 6px;">
                What excites you to join VYBE
              </div>
              <p style="margin: 0; color: var(--ink-secondary); font-size: 0.92rem; line-height: 1.55;">
                ${escapeHtml(member.reason || "Building projects and collaborating with COEP tech enthusiasts.")}
              </p>
            </div>

            <div class="user-panel-box">
              <h3>Club Notice Board</h3>
              <div style="display: flex; flex-direction: column; gap: 10px;">
                ${announcements
                  .map(
                    (a) => `
                  <div style="padding: 12px 14px; border-radius: 12px; background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle);">
                    <div style="font-family: var(--font-mono); font-size: 0.66rem; color: var(--accent-cyan);">${escapeHtml(a.eyebrow)}</div>
                    <div style="font-weight: 700; margin: 2px 0;">${escapeHtml(a.title)}</div>
                    <div style="font-size: 0.82rem; color: var(--ink-secondary);">${escapeHtml(a.description)}</div>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>
        </div>`;

      userPageSection.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeUserPage() {
      userPageSection.hidden = true;
      document.body.style.overflow = "";
    }

    function showRegistrationConfirmation(member) {
      modal.open(`
        <span class="badge is-gold">REGISTRATION CONFIRMED</span>
        <h2 id="modalTitle" style="margin: 12px 0 4px; font-family: var(--font-display);">Welcome to VYBE, ${escapeHtml(member.name)}!</h2>
        <p style="margin: 0 0 12px; color: var(--ink-secondary); font-size: 0.9rem;">
          Here is your registered member info and your unique QR code. You can also access it anytime via Member Login.
        </p>
        <div class="entry-pass-ticket">
          <div>
            <div style="font-family: var(--font-mono); font-size: 0.7rem; color: var(--accent-cyan); font-weight: 700; letter-spacing: 0.12em;">${escapeHtml(member.memberId)}</div>
            <div style="font-size: 1.15rem; font-weight: 800; margin: 4px 0;">${escapeHtml(member.name)}</div>
            <div style="font-size: 0.84rem; color: var(--ink-secondary); line-height: 1.55;">
              <strong>COEP MIS:</strong> ${escapeHtml(member.mis)}<br/>
              <strong>Year:</strong> ${escapeHtml(member.year)}<br/>
              <strong>Track:</strong> ${escapeHtml(member.track)}<br/>
              <strong>Why VYBE:</strong> ${escapeHtml(member.reason)}
            </div>
          </div>
          ${renderQrSvg(member.qrSeed, "ticket-qr")}
        </div>
        <div style="margin-top: 18px; display: flex; justify-content: flex-end; gap: 10px; flex-wrap: wrap;">
          <button type="button" class="btn-ghost" id="regDoneBtn">Done ✦</button>
          <button type="button" class="btn-primary" id="openMyUserPageBtn">Open Member Page →</button>
        </div>
      `);

      document.getElementById("regDoneBtn").addEventListener("click", modal.close);
      document.getElementById("openMyUserPageBtn").addEventListener("click", () => {
        modal.close();
        openUserPage(member);
      });
    }

    if (joinForm) {
      const registerErrorEl = document.getElementById("registerErrorMsg");
      joinForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (registerErrorEl) registerErrorEl.hidden = true;

        const submitBtn = joinForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn ? submitBtn.textContent : "Register";
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Registering...";
        }

        const name = document.getElementById("memberName").value.trim();
        const mis = document.getElementById("memberMis").value.trim();
        const year = document.getElementById("memberBranch").value;
        const track = document.getElementById("memberTrack").value;
        const passcode = document.getElementById("memberPasscode").value;
        const reason = document.getElementById("memberIdea").value.trim();

        try {
          const data = await apiRequest("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({ name, mis, year, track, passcode, reason }),
          });

          saveSession(data.member, data.token);
          updateNavSessionState();
          showRegistrationConfirmation(data.member);
          joinForm.reset();
          hydrateFromBackend();
        } catch (err) {
          if (registerErrorEl) {
            registerErrorEl.textContent =
              err.message || "Unable to complete registration. Make sure the backend server is running.";
            registerErrorEl.hidden = false;
          }
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        }
      });
    }

    if (loginForm) {
      loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const identifier = document.getElementById("loginIdentifier").value.trim();
        const passcode = document.getElementById("loginPasscode").value;
        const submitBtn = loginForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn ? submitBtn.textContent : "Login to User Page →";

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Signing in...";
        }

        try {
          const data = await apiRequest("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ identifier, passcode }),
          });

          loginErrorEl.hidden = true;
          saveSession(data.member, data.token);
          updateNavSessionState();
          loginForm.reset();
          openUserPage(data.member);
        } catch (err) {
          loginErrorEl.textContent =
            err.status === 401 || err.status === 400
              ? "Invalid name/MIS or passcode. Try a newly registered account, or a core member name (e.g. Sayan, Aryan) with passcode 'vybe@26'."
              : err.message || "Unable to reach the VYBE backend server.";
          loginErrorEl.hidden = false;
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        }
      });
    }

    function handlePortalTrigger() {
      const session = loadSession();
      if (session) {
        openUserPage(session);
        return;
      }
      switchAuthTab("login");
      const joinSection = document.getElementById("join");
      if (joinSection) joinSection.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        const input = document.getElementById("loginIdentifier");
        if (input) input.focus();
      }, 350);
    }

    if (navPortalBtn) navPortalBtn.addEventListener("click", handlePortalTrigger);
    if (mobilePortalBtn) mobilePortalBtn.addEventListener("click", handlePortalTrigger);
    if (userPageBackBtn) userPageBackBtn.addEventListener("click", closeUserPage);
    if (userPageLogoutBtn) {
      userPageLogoutBtn.addEventListener("click", () => {
        saveSession(null);
        updateNavSessionState();
        closeUserPage();
        switchAuthTab("login");
      });
    }

    updateNavSessionState();

    // Refresh cached session silently against MongoDB when a token exists
    if (loadToken()) {
      apiRequest("/api/auth/me")
        .then((res) => {
          if (res && res.member) {
            saveSession(res.member);
            updateNavSessionState();
          }
        })
        .catch((err) => {
          if (err && err.status === 401) {
            saveSession(null);
            updateNavSessionState();
          }
        });
    }
  }

  async function hydrateFromBackend() {
    try {
      const payload = await apiRequest("/api/club/bootstrap");
      if (payload.clubInfo) DATA.CLUB_INFO = payload.clubInfo;
      if (Array.isArray(payload.announcements) && payload.announcements.length) {
        DATA.ANNOUNCEMENTS = payload.announcements;
      }
      if (Array.isArray(payload.tracks) && payload.tracks.length) {
        DATA.TRACKS = payload.tracks;
      }
      if (Array.isArray(payload.events)) DATA.EVENTS = payload.events;
      if (Array.isArray(payload.projects)) DATA.PROJECTS = payload.projects;
      if (Array.isArray(payload.galleryFrames)) DATA.GALLERY_FRAMES = payload.galleryFrames;
      if (Array.isArray(payload.team) && payload.team.length) {
        DATA.TEAM = payload.team;
      }
      if (Array.isArray(payload.faqs) && payload.faqs.length) {
        DATA.FAQS = payload.faqs;
      }

      renderStats();
      renderTracks();
      renderEvents();
      renderProjects();
      renderGallery();
      renderTeam();
      renderFaq();
    } catch {
      // Backend offline — initial static VYBE_DATA remains displayed gracefully
    }
  }

  function renderFaq() {
    const faqStack = document.getElementById("faqStack");
    const faqs = DATA.FAQS || [];

    faqStack.innerHTML = faqs
      .map(
        (item, idx) => `
      <div class="faq-item ${idx === 0 ? "is-open" : ""}">
        <button type="button" class="faq-trigger" aria-expanded="${idx === 0 ? "true" : "false"}">
          <span>${escapeHtml(item.q)}</span>
          <span aria-hidden="true">${idx === 0 ? "−" : "+"}</span>
        </button>
        <div class="faq-answer">${escapeHtml(item.a)}</div>
      </div>`
      )
      .join("");

    faqStack.querySelectorAll(".faq-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const parent = btn.closest(".faq-item");
        const isOpen = parent.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(isOpen));
        btn.lastElementChild.textContent = isOpen ? "−" : "+";
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const modal = createModalController();
    renderStats();
    renderTracks();
    renderEvents();
    renderProjects();
    renderGallery();
    renderTeam();
    initRegistrationAndPortal(modal);
    renderFaq();
    hydrateFromBackend();
  });
})();
