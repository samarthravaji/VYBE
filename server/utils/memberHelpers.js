/**
 * Shared deterministic hashing and formatting helpers for VYBE member records.
 */

/**
 * Computes a deterministic 32-bit FNV-1a hash matching the frontend QR engine.
 * @param {string} str
 * @returns {number}
 */
function hashString(str) {
  let h = 2166136261;
  const input = String(str || "");
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Generates a unique 6-digit VYBE member code from a seed string.
 * @param {string} seed
 * @returns {string}
 */
function generateMemberId(seed) {
  const codeDigits = String(100000 + (hashString(seed) % 900000));
  return `VYBE-${codeDigits}`;
}

/**
 * Formats a registration date matching Indian locale display ("17 Dec 2026").
 * @param {Date} [date]
 * @returns {string}
 */
function formatRegisteredDate(date = new Date()) {
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/**
 * Escapes special regular-expression characters in user-supplied query strings.
 * @param {string} value
 * @returns {string}
 */
function escapeRegex(value) {
  return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  hashString,
  generateMemberId,
  formatRegisteredDate,
  escapeRegex,
};
