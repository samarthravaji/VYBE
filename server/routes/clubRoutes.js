const express = require("express");
const Member = require("../models/Member");
const Announcement = require("../models/Announcement");
const Event = require("../models/Event");
const Project = require("../models/Project");
const { Track, Portfolio, GalleryFrame, Faq } = require("../models/ClubMeta");
const { requireAuth, requireCore } = require("../middleware/auth");
const { asyncHandler } = require("../middleware/errorHandler");

const router = express.Router();

/**
 * GET /api/club/bootstrap
 * Hydrates the public VYBE COEP site with live counts and CMS collections from MongoDB.
 */
router.get(
  "/bootstrap",
  asyncHandler(async (req, res) => {
    const [
      memberCount,
      projectCount,
      eventCount,
      announcements,
      tracks,
      events,
      projects,
      galleryFrames,
      team,
      faqs,
    ] = await Promise.all([
      Member.countDocuments(),
      Project.countDocuments({ isPublished: true }),
      Event.countDocuments({ isPublished: true }),
      Announcement.find({ isActive: true }).sort({ order: 1, createdAt: -1 }).lean(),
      Track.find().sort({ order: 1 }).lean(),
      Event.find({ isPublished: true }).sort({ eventDate: 1 }).lean(),
      Project.find({ isPublished: true }).sort({ createdAt: -1 }).lean(),
      GalleryFrame.find().sort({ order: 1, createdAt: -1 }).lean(),
      Portfolio.find().sort({ order: 1 }).lean(),
      Faq.find().sort({ order: 1 }).lean(),
    ]);

    return res.json({
      clubInfo: {
        name: "VYBE",
        tagline: "A vibrant community of tech enthusiasts",
        college: "COEP Technological University, Pune",
        shortCollege: "COEP Tech",
        location: "Wellesley Rd, Shivajinagar, Pune 411005",
        edition: "26",
        email: "vybe.tech@coep.ac.in",
        stats: [
          { label: "Active Builders", value: memberCount, suffix: "" },
          { label: "Tech Tracks", value: tracks.length || 6, suffix: "" },
          { label: "Shipped Projects", value: projectCount, suffix: "" },
          { label: "Annual Workshops", value: eventCount, suffix: "" },
        ],
      },
      announcements: announcements.map((a) => ({
        id: a.slug,
        eyebrow: a.eyebrow,
        title: a.title,
        description: a.description,
        ctaLabel: a.ctaLabel,
        targetSection: a.targetSection,
      })),
      tracks: tracks.map((t) => ({ id: t.slug, name: t.name, accent: t.accent })),
      events,
      projects,
      galleryFrames,
      team: team.map((p) => ({
        portfolio: p.portfolio,
        members: p.members,
        initials: p.initials,
      })),
      faqs: faqs.map((f) => ({ q: f.q, a: f.a })),
    });
  })
);

/**
 * GET /api/club/events
 */
router.get(
  "/events",
  asyncHandler(async (_req, res) => {
    const events = await Event.find({ isPublished: true }).sort({ eventDate: 1 }).lean();
    return res.json({ events });
  })
);

/**
 * POST /api/club/events (Core Team only)
 */
router.post(
  "/events",
  requireAuth,
  requireCore,
  asyncHandler(async (req, res) => {
    const { slug, title, category, description, venue, eventDate, track, capacity } = req.body || {};
    if (!slug || !title || !description || !eventDate) {
      return res.status(400).json({ error: "slug, title, description, and eventDate are required." });
    }
    const event = await Event.create({
      slug,
      title,
      category,
      description,
      venue,
      eventDate,
      track,
      capacity,
    });
    return res.status(201).json({ event });
  })
);

/**
 * POST /api/club/events/:id/rsvp
 * Toggles RSVP status for the currently authenticated member.
 */
router.post(
  "/events/:id/rsvp",
  requireAuth,
  asyncHandler(async (req, res) => {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: "Event not found." });
    }

    const existingIdx = event.rsvps.findIndex(
      (r) => r.member.toString() === req.member._id.toString()
    );

    let registered = false;
    if (existingIdx >= 0) {
      event.rsvps.splice(existingIdx, 1);
    } else {
      if (event.rsvps.length >= event.capacity) {
        return res.status(409).json({ error: "This event has reached full capacity." });
      }
      event.rsvps.push({
        member: req.member._id,
        memberId: req.member.memberId,
        name: req.member.name,
      });
      registered = true;
    }

    await event.save();
    return res.json({ registered, rsvpCount: event.rsvps.length, event });
  })
);

/**
 * GET /api/club/projects
 */
router.get(
  "/projects",
  asyncHandler(async (_req, res) => {
    const projects = await Project.find({ isPublished: true }).sort({ createdAt: -1 }).lean();
    return res.json({ projects });
  })
);

/**
 * POST /api/club/projects (Core Team only)
 */
router.post(
  "/projects",
  requireAuth,
  requireCore,
  asyncHandler(async (req, res) => {
    const { slug, title, tagline, track, builders, techStack, repoUrl, demoUrl, status } = req.body || {};
    if (!slug || !title || !tagline || !track) {
      return res.status(400).json({ error: "slug, title, tagline, and track are required." });
    }
    const project = await Project.create({
      slug,
      title,
      tagline,
      track,
      builders,
      techStack,
      repoUrl,
      demoUrl,
      status,
    });
    return res.status(201).json({ project });
  })
);

/**
 * POST /api/club/announcements (Core Team only)
 */
router.post(
  "/announcements",
  requireAuth,
  requireCore,
  asyncHandler(async (req, res) => {
    const { slug, eyebrow, title, description, ctaLabel, targetSection, order } = req.body || {};
    if (!slug || !eyebrow || !title || !description) {
      return res.status(400).json({ error: "slug, eyebrow, title, and description are required." });
    }
    const announcement = await Announcement.create({
      slug,
      eyebrow,
      title,
      description,
      ctaLabel,
      targetSection,
      order,
    });
    return res.status(201).json({ announcement });
  })
);

module.exports = router;
