const express = require("express");
const Member = require("../models/Member");
const { requireAuth, requireCore } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errorHandler");
const { escapeRegex } = require("../utils/memberHelpers");

const router = express.Router();

/**
 * GET /api/members/directory
 * Returns public non-sensitive Core Team directory metadata (userId, name, portfolios, track).
 */
router.get(
  "/directory",
  asyncHandler(async (_req, res) => {
    const coreMembers = await Member.find({ isCore: true })
      .sort({ memberCode: 1, name: 1 })
      .select("userId name memberId memberCode portfolios track year")
      .lean();

    return res.json({ members: coreMembers });
  })
);

/**
 * GET /api/members
 * Lists all registered members in MongoDB (Core Team only).
 */
router.get(
  "/",
  requireAuth,
  requireCore,
  asyncHandler(async (req, res) => {
    const filter = {};
    if (req.query.track) {
      filter.track = new RegExp(escapeRegex(req.query.track), "i");
    }
    if (req.query.year) {
      filter.year = String(req.query.year).trim();
    }

    const members = await Member.find(filter).sort({ createdAt: -1 });
    return res.json({
      count: members.length,
      members: members.map((m) => m.toPublicJSON()),
    });
  })
);

/**
 * GET /api/members/verify/:memberId
 * Verifies a member's QR pass / memberId at COEP campus check-ins (Core Team only).
 */
router.get(
  "/verify/:memberId",
  requireAuth,
  requireCore,
  asyncHandler(async (req, res) => {
    const code = String(req.params.memberId || "").trim();
    const member = await Member.findOne({
      $or: [
        { memberId: new RegExp(`^${escapeRegex(code)}$`, "i") },
        { memberCode: new RegExp(`^${escapeRegex(code)}$`, "i") },
      ],
    });

    if (!member) {
      return res.status(404).json({ valid: false, error: "Member pass not found." });
    }

    return res.json({
      valid: true,
      member: member.toPublicJSON(),
    });
  })
);

module.exports = router;
