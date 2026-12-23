const express = require("express");
const Member = require("../models/Member");
const { requireAuth, signMemberToken } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errorHandler");
const {
  generateMemberId,
  formatRegisteredDate,
  escapeRegex,
} = require("../utils/memberHelpers");

const router = express.Router();

/**
 * POST /api/auth/register
 * Registers a new COEP student member in MongoDB and returns a JWT + member profile.
 */
router.post(
  "/register",
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const name = String(body.name || "").trim();
    const mis = String(body.mis || "").trim();
    const year = String(body.year || body.branch || "").trim();
    const track = String(body.track || "").trim();
    const passcode = String(body.passcode || "");
    const reason = String(body.reason || body.idea || "").trim();
    const requestedUserId = body.userId ? String(body.userId).trim().toLowerCase() : undefined;

    if (!name || !mis || !year || !track || !passcode) {
      return res.status(400).json({
        error: "Name, COEP MIS, year, preferred track, and passcode are required.",
      });
    }

    if (passcode.length < 4) {
      return res.status(400).json({
        error: "Passcode must be at least 4 characters long.",
      });
    }

    const existing = await Member.findOne({
      mis: new RegExp(`^${escapeRegex(mis)}$`, "i"),
    });
    if (existing) {
      return res.status(409).json({
        error: "A member with this COEP MIS / Roll No. is already registered. Please log in instead.",
      });
    }

    const qrSeed = `VYBE-26|${mis}|${name}|${year}|${track}|${Date.now()}`;
    const memberId = generateMemberId(qrSeed);
    const passcodeHash = await Member.hashPasscode(passcode);

    const memberDoc = {
      memberId,
      memberCode: memberId,
      name,
      mis,
      year,
      track,
      reason: reason || "Building projects and collaborating with COEP tech enthusiasts.",
      passcodeHash,
      role: "member",
      isCore: false,
      portfolios: [],
      qrSeed,
      registeredAtLabel: formatRegisteredDate(),
    };

    if (requestedUserId) {
      memberDoc.userId = requestedUserId;
    }

    const member = await Member.create(memberDoc);
    const token = signMemberToken(member);

    return res.status(201).json({
      token,
      member: member.toPublicJSON(),
    });
  })
);

/**
 * POST /api/auth/login
 * Authenticates by userId, COEP MIS, or member name + passcode/password.
 */
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const body = req.body || {};
    const identifier = String(body.identifier || body.userId || "").trim();
    const passcode = String(body.passcode || body.password || "");

    if (!identifier || !passcode) {
      return res.status(400).json({ error: "Invalid username and password" });
    }

    const exactPattern = new RegExp(`^${escapeRegex(identifier)}$`, "i");
    let candidates = await Member.find({
      $or: [{ userId: identifier.toLowerCase() }, { mis: exactPattern }],
    }).select("+passcodeHash");

    if (!candidates.length) {
      candidates = await Member.find({ name: exactPattern }).select("+passcodeHash");
    }

    let matchedMember = null;
    for (const candidate of candidates) {
      if (await candidate.verifyPasscode(passcode)) {
        matchedMember = candidate;
        break;
      }
    }

    if (!matchedMember) {
      return res.status(401).json({ error: "Invalid username and password" });
    }

    matchedMember.lastLoginAt = new Date();
    await matchedMember.save();

    const token = signMemberToken(matchedMember);
    return res.json({
      token,
      member: matchedMember.toPublicJSON(),
    });
  })
);

/**
 * GET /api/auth/me
 * Returns the authenticated member's profile from MongoDB.
 */
router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    return res.json({ member: req.member.toPublicJSON() });
  })
);

/**
 * PATCH /api/auth/me
 * Allows an authenticated member to update their track, reason, or academic year.
 */
router.patch(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { track, reason, year } = req.body || {};

    if (typeof track === "string" && track.trim()) {
      req.member.track = track.trim();
    }
    if (typeof reason === "string" && reason.trim()) {
      req.member.reason = reason.trim();
    }
    if (typeof year === "string" && year.trim() && !req.member.isCore) {
      req.member.year = year.trim();
    }

    await req.member.save();
    return res.json({ member: req.member.toPublicJSON() });
  })
);

module.exports = router;
