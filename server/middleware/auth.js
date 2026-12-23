const jwt = require("jsonwebtoken");
const env = require("../config/env");
const Member = require("../models/Member");

/**
 * Signs a JWT containing the member's database ID and role metadata.
 * @param {import("mongoose").Document} member
 * @returns {string}
 */
function signMemberToken(member) {
  return jwt.sign(
    {
      sub: member._id.toString(),
      memberId: member.memberId,
      role: member.role,
      isCore: Boolean(member.isCore),
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

/**
 * Express middleware that requires a valid Bearer JWT and attaches `req.member`.
 */
async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

    if (!token) {
      return res.status(401).json({ error: "Authentication token is required." });
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const member = await Member.findById(decoded.sub);
    if (!member) {
      return res.status(401).json({ error: "Member account no longer exists." });
    }

    req.member = member;
    return next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Session expired. Please log in again." });
    }
    return res.status(401).json({ error: "Invalid authentication token." });
  }
}

/**
 * Express middleware restricting access to Core Team or Admin accounts.
 */
function requireCore(req, res, next) {
  if (!req.member || (!req.member.isCore && req.member.role !== "admin")) {
    return res.status(403).json({ error: "Core Team privileges are required for this action." });
  }
  return next();
}

module.exports = {
  signMemberToken,
  requireAuth,
  requireCore,
};
