const mongoose = require("mongoose");

const trackSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    accent: { type: String, enum: ["coral", "amber", "cyan", "crimson"], default: "cyan" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const portfolioSchema = new mongoose.Schema(
  {
    portfolio: { type: String, required: true, unique: true, trim: true },
    members: { type: [String], default: [] },
    initials: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const galleryFrameSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    caption: { type: String, required: true, trim: true },
    imageUrl: { type: String, required: true, trim: true },
    tag: { type: String, default: "VYBE COEP", trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const faqSchema = new mongoose.Schema(
  {
    q: { type: String, required: true, unique: true, trim: true },
    a: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = {
  Track: mongoose.model("Track", trackSchema),
  Portfolio: mongoose.model("Portfolio", portfolioSchema),
  GalleryFrame: mongoose.model("GalleryFrame", galleryFrameSchema),
  Faq: mongoose.model("Faq", faqSchema),
};
