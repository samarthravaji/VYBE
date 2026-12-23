const mongoose = require("mongoose");

/**
 * Schema for VYBE workshops, Friday Tech Jams, and hackathons with member RSVPs.
 */
const eventSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ["Workshop", "Tech Jam", "Hackathon", "Talk", "Sprint"],
      default: "Tech Jam",
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    venue: {
      type: String,
      default: "Academic Complex, COEP",
      trim: true,
    },
    eventDate: {
      type: Date,
      required: true,
    },
    track: {
      type: String,
      default: "All VYBE Tracks",
      trim: true,
    },
    capacity: {
      type: Number,
      default: 120,
      min: 1,
    },
    rsvps: [
      {
        member: { type: mongoose.Schema.Types.ObjectId, ref: "Member", required: true },
        memberId: { type: String, required: true },
        name: { type: String, required: true },
        rsvpAt: { type: Date, default: Date.now },
      },
    ],
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
