/**
 * VYBE Member Dashboard Controller
 * Verifies authenticated JWT session against MongoDB (/api/auth/me) and renders
 * member info, portfolios, and unique QR pass. Redirects to index.html if unauthenticated.
 */
(function () {
  const PORTAL = window.VYBE_PORTAL;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadSession() {
    try {
      const fromSession = sessionStorage.getItem(PORTAL.SESSION_KEY);
      if (fromSession) return JSON.parse(fromSession);
      const fromLocal = localStorage.getItem(PORTAL.SESSION_KEY);
      if (fromLocal) return JSON.parse(fromLocal);
    } catch {
      // Fallback below
    }
    return null;
  }

  function saveSession(payload) {
    try {
      sessionStorage.setItem(PORTAL.SESSION_KEY, JSON.stringify(payload));
      localStorage.setItem(PORTAL.SESSION_KEY, JSON.stringify(payload));
    } catch {
      // Ignore
    }
  }

  function clearSession() {
    try {
      sessionStorage.removeItem(PORTAL.SESSION_KEY);
      localStorage.removeItem(PORTAL.SESSION_KEY);
      sessionStorage.removeItem(PORTAL.TOKEN_KEY);
      localStorage.removeItem(PORTAL.TOKEN_KEY);
    } catch {
      // Ignore
    }
  }

  function renderDashboard(member) {
    const shell = document.getElementById("dashboardShell");
    const initials = (member.name || "VY").slice(0, 2).toUpperCase();
    const memberCode = member.memberCode || member.memberId;

    document.getElementById("topbarUserId").textContent = `@${member.userId}`;
    document.getElementById("memberAvatar").textContent = initials;
    document.getElementById("welcomeHeading").textContent = `Welcome, ${member.name}`;
    document.getElementById("memberSubline").textContent = `${memberCode} • COEP Technological University`;

    const qrSeed = member.qrSeed || `${memberCode}|${member.userId}|${member.name}|${member.track}`;
    document.getElementById("qrMount").innerHTML = PORTAL.renderQrSvg(qrSeed, "member-qr-svg");
    document.getElementById("qrCodeId").textContent = memberCode;
    document.getElementById("qrMemberName").textContent = member.name;

    const infoItems = [
      ["Full Name", member.name],
      ["User ID", `@${member.userId}`],
      ["Member ID", memberCode],
      ["Role Tier", member.year],
      ["Signed In At", member.loginAt || "Active"],
    ];

    document.getElementById("memberInfoRows").innerHTML = infoItems
      .map(
        ([k, v]) => `
      <div class="info-row">
        <span>${escapeHtml(k)}</span>
        <strong>${escapeHtml(v)}</strong>
      </div>`
      )
      .join("");

    document.getElementById("portfolioChips").innerHTML = (member.portfolios || [])
      .map((p) => `<span class="portfolio-chip">${escapeHtml(p)}</span>`)
      .join("");

    document.getElementById("memberTrackValue").textContent = member.track;
    shell.hidden = false;
  }

  document.addEventListener("DOMContentLoaded", async () => {
    let member = loadSession();
    if (!member) {
      window.location.replace("index.html");
      return;
    }

    renderDashboard(member);

    document.getElementById("logoutBtn").addEventListener("click", () => {
      clearSession();
      window.location.href = "index.html";
    });

    // Verify token & pull latest member record from MongoDB
    try {
      const res = await PORTAL.apiRequest("/api/auth/me");
      if (res && res.member) {
        member = {
          ...member,
          ...res.member,
          memberCode: res.member.memberCode || res.member.memberId,
        };
        saveSession(member);
        renderDashboard(member);
      }
    } catch (err) {
      if (err && err.status === 401) {
        clearSession();
        window.location.replace("index.html");
      }
    }
  });
})();
