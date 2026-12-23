/**
 * VYBE Member Login Page Controller
 * Authenticates User ID and Password against the MongoDB-backed /api/auth/login endpoint.
 * Displays red "Invalid username and password" on mismatch, or redirects to dashboard.html on match.
 */
(function () {
  const PORTAL = window.VYBE_PORTAL;

  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    const userIdInput = document.getElementById("userIdInput");
    const passwordInput = document.getElementById("passwordInput");
    const togglePassBtn = document.getElementById("togglePassBtn");
    const errorEl = document.getElementById("loginError");
    const toggleCredsBtn = document.getElementById("toggleCredsBtn");
    const credsList = document.getElementById("credsHelperList");
    const submitBtn = form.querySelector('button[type="submit"]');

    function clearErrorState() {
      errorEl.hidden = true;
      errorEl.classList.remove("is-shaking");
      userIdInput.classList.remove("is-invalid");
      passwordInput.classList.remove("is-invalid");
    }

    function showInvalidError(message = "Invalid username and password") {
      errorEl.textContent = message;
      errorEl.hidden = false;
      errorEl.classList.remove("is-shaking");
      void errorEl.offsetWidth;
      errorEl.classList.add("is-shaking");
      userIdInput.classList.add("is-invalid");
      passwordInput.classList.add("is-invalid");
    }

    userIdInput.addEventListener("input", clearErrorState);
    passwordInput.addEventListener("input", clearErrorState);

    togglePassBtn.addEventListener("click", () => {
      const showing = passwordInput.type === "text";
      passwordInput.type = showing ? "password" : "text";
      togglePassBtn.textContent = showing ? "Show" : "Hide";
      togglePassBtn.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    });

    toggleCredsBtn.addEventListener("click", () => {
      const hidden = credsList.hidden;
      credsList.hidden = !hidden;
      toggleCredsBtn.textContent = hidden ? "Hide Club Member User IDs" : "View Club Member User IDs";
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const enteredId = userIdInput.value.trim().toLowerCase();
      const enteredPass = passwordInput.value;

      if (!enteredId || !enteredPass) {
        showInvalidError();
        return;
      }

      const originalLabel = submitBtn ? submitBtn.textContent : "Login →";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Signing in...";
      }

      try {
        const result = await PORTAL.apiRequest("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ userId: enteredId, password: enteredPass }),
        });

        clearErrorState();
        const sessionPayload = {
          userId: result.member.userId,
          name: result.member.name,
          memberCode: result.member.memberCode || result.member.memberId,
          year: result.member.year,
          portfolios: result.member.portfolios || [],
          track: result.member.track,
          qrSeed: result.member.qrSeed,
          loginAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };

        try {
          sessionStorage.setItem(PORTAL.TOKEN_KEY, result.token);
          localStorage.setItem(PORTAL.TOKEN_KEY, result.token);
          sessionStorage.setItem(PORTAL.SESSION_KEY, JSON.stringify(sessionPayload));
          localStorage.setItem(PORTAL.SESSION_KEY, JSON.stringify(sessionPayload));
        } catch {
          // Ignore storage quota errors
        }

        window.location.href = "dashboard.html";
      } catch (err) {
        if (err && (err.status === 401 || err.status === 400)) {
          showInvalidError("Invalid username and password");
        } else {
          showInvalidError(
            err && err.message
              ? err.message
              : "Cannot reach VYBE backend server. Start it with npm start."
          );
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
      }
    });
  });
})();
