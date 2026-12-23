/**
 * VYBE Member Portal — Shared API Helpers & QR Pass Renderer
 * Authentication and member records are stored in MongoDB via the VYBE Express API.
 */
window.VYBE_PORTAL = {
  SESSION_KEY: "vybe_member_portal_session_v1",
  TOKEN_KEY: "vybe_member_portal_token_v1",
  API_BASE:
    window.location.protocol && window.location.protocol.startsWith("http")
      ? ""
      : "http://localhost:5005",

  async apiRequest(path, options = {}) {
    const token =
      sessionStorage.getItem(this.TOKEN_KEY) || localStorage.getItem(this.TOKEN_KEY) || "";
    const headers = {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${this.API_BASE}${path}`, {
      ...options,
      headers,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  },

  hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  },

  renderQrSvg(seed, className = "member-qr-svg") {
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
    const baseHash = this.hashString(seed);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isFinderArea(r, c)) continue;
        if (r === 6 || c === 6) {
          if ((r + c) % 2 === 0) {
            modules += `<rect x="${c * 4 + 2}" y="${r * 4 + 2}" width="3.6" height="3.6" rx="0.6" fill="#22D3EE" />`;
          }
          continue;
        }
        const cellHash = this.hashString(`${baseHash}:${r}:${c}:${seed}`);
        if (cellHash % 2 === 0) {
          const fill = cellHash % 6 === 0 ? "#8568FF" : "#22D3EE";
          modules += `<rect x="${c * 4 + 2}" y="${r * 4 + 2}" width="3.6" height="3.6" rx="0.6" fill="${fill}" />`;
        }
      }
    }

    const viewBox = size * 4 + 4;
    return `<svg class="${className}" viewBox="0 0 ${viewBox} ${viewBox}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Member QR Pass">${modules}</svg>`;
  },
};
