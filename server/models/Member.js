const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

/**
 * Schema representing both newly registered COEP student members and Core Team leads.
 */
const memberSchema = new mongoose.Schema(
  {
    memberId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    memberCode: {
      type: String,
      trim: true,
    },
    userId: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },
    name: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: [2, "Name must be at least 2 characters."],
      maxlength: [100, "Name cannot exceed 100 characters."],
    },
    mis: {
      type: String,
      required: [true, "COEP MIS / Roll No. is required."],
      unique: true,
      trim: true,
      maxlength: [40, "MIS cannot exceed 40 characters."],
    },
    year: {
      type: String,
      required: [true, "Academic year is required."],
      trim: true,
      enum: {
        values: ["F.Y. (All Branches)", "S.Y.", "T.Y.", "L.Y.", "Core Team"],
        message: "Year must be one of F.Y. (All Branches), S.Y., T.Y., L.Y., or Core Team.",
      },
    },
    track: {
      type: String,
      required: [true, "Preferred technical track is required."],
      trim: true,
      maxlength: [80, "Track name cannot exceed 80 characters."],
    },
    reason: {
      type: String,
      trim: true,
      maxlength: [600, "Reason cannot exceed 600 characters."],
      default: "Building projects and collaborating with COEP tech enthusiasts.",
    },
    passcodeHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["member", "core", "admin"],
      default: "member",
    },
    isCore: {
      type: Boolean,
      default: false,
    },
    portfolios: {
      type: [String],
      default: [],
    },
    qrSeed: {
      type: String,
      required: true,
      unique: true,
    },
    registeredAtLabel: {
      type: String,
      default: "",
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

memberSchema.index({ name: 1 });

/**
 * Hashes a plaintext passcode using bcrypt.
 * @param {string} plainPasscode
 * @returns {Promise<string>}
 */
memberSchema.statics.hashPasscode = async function hashPasscode(plainPasscode) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plainPasscode, salt);
};

/**
 * Verifies a candidate plaintext passcode against this member's stored hash.
 * @param {string} candidatePasscode
 * @returns {Promise<boolean>}
 */
memberSchema.methods.verifyPasscode = async function verifyPasscode(candidatePasscode) {
  return bcrypt.compare(String(candidatePasscode || ""), this.passcodeHash);
};

/**
 * Serializes a member document into a safe public payload without secrets.
 * Includes aliases used across both vybe-coep and vybe-member-login frontends.
 */
memberSchema.methods.toPublicJSON = function toPublicJSON() {
  const code = this.memberCode || this.memberId;
  return {
    id: this._id.toString(),
    memberId: this.memberId,
    memberCode: code,
    userId: this.userId || this.mis,
    name: this.name,
    mis: this.mis,
    year: this.year,
    track: this.track,
    reason: this.reason,
    role: this.role,
    isCore: Boolean(this.isCore),
    portfolios: this.portfolios || [],
    qrSeed: this.qrSeed,
    registeredAt: this.registeredAtLabel || "2026",
    lastLoginAt: this.lastLoginAt || null,
  };
};

module.exports = mongoose.model("Member", memberSchema);
