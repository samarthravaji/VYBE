const env = require("./config/env");
const { connectDB, disconnectDB } = require("./config/db");
const Member = require("./models/Member");
const Announcement = require("./models/Announcement");
const { Track, Portfolio, Faq } = require("./models/ClubMeta");

const CORE_MEMBERS_SEED = [
  {
    userId: "sayan",
    name: "Sayan",
    memberCode: "VYBE-CORE-01",
    mis: "CORE-01",
    portfolios: ["Technical Lead", "Mentorship & Learning Lead", "Connections / Marketing"],
    track: "AI & Applied Intelligence",
  },
  {
    userId: "anubhav",
    name: "Anubhav",
    memberCode: "VYBE-CORE-02",
    mis: "CORE-02",
    portfolios: [
      "Technical Lead",
      "Professional Development (Startup Lead)",
      "Mentorship & Learning Lead",
      "Connections / Marketing",
      "Research & Opportunity",
    ],
    track: "Systems & Open Source",
  },
  {
    userId: "manasi",
    name: "Manasi",
    memberCode: "VYBE-CORE-03",
    mis: "CORE-03",
    portfolios: ["Innovation", "Documentation"],
    track: "Robotics, Embedded & IoT",
  },
  {
    userId: "ishwari",
    name: "Ishwari",
    memberCode: "VYBE-CORE-04",
    mis: "CORE-04",
    portfolios: ["Innovation", "Events & Operations (Research Lead)", "Documentation"],
    track: "Creative Coding & Product Design",
  },
  {
    userId: "aryan",
    name: "Aryan",
    memberCode: "VYBE-CORE-05",
    mis: "CORE-05",
    portfolios: ["Coding & Web", "Social Media"],
    track: "Full-Stack & Cloud Systems",
  },
  {
    userId: "shreyas",
    name: "Shreyas",
    memberCode: "VYBE-CORE-06",
    mis: "CORE-06",
    portfolios: ["Coding & Web", "Research & Opportunity"],
    track: "Cybersecurity & CTF Wing",
  },
  {
    userId: "rushil",
    name: "Rushil",
    memberCode: "VYBE-CORE-07",
    mis: "CORE-07",
    portfolios: ["Coding & Web"],
    track: "Full-Stack & Cloud Systems",
  },
  {
    userId: "shubham",
    name: "Shubham",
    memberCode: "VYBE-CORE-08",
    mis: "CORE-08",
    portfolios: ["Coding & Web"],
    track: "Full-Stack & Cloud Systems",
  },
  {
    userId: "aradhya",
    name: "Aradhya",
    memberCode: "VYBE-CORE-09",
    mis: "CORE-09",
    portfolios: ["Communication & Public Speaking", "Connections / Marketing"],
    track: "Creative Coding & Product Design",
  },
  {
    userId: "aditi",
    name: "Aditi",
    memberCode: "VYBE-CORE-10",
    mis: "CORE-10",
    portfolios: ["Social Media"],
    track: "Creative Coding & Product Design",
  },
  {
    userId: "gaurav",
    name: "Gaurav",
    memberCode: "VYBE-CORE-11",
    mis: "CORE-11",
    portfolios: ["Social Media"],
    track: "Creative Coding & Product Design",
  },
];

const ANNOUNCEMENTS_SEED = [
  {
    slug: "recruit-26",
    eyebrow: "RECRUITMENT DRIVE '26",
    title: "VYBE Core & Track Inductions",
    description:
      "Open to F.Y., S.Y., and T.Y. COEP students across all branches. Bring curiosity—no gatekeeping.",
    ctaLabel: "Register",
    targetSection: "#join",
    order: 1,
  },
  {
    slug: "tech-jam",
    eyebrow: "EVERY FRIDAY • 5:30 PM",
    title: "Weekly Tech Jam Sessions",
    description:
      "Lightning talks, open-source sprints, hardware teardowns, and chai at Academic Complex.",
    ctaLabel: "Register",
    targetSection: "#join",
    order: 2,
  },
];

const TRACKS_SEED = [
  { slug: "ai-ml", name: "AI & Applied Intelligence", accent: "coral", order: 1 },
  { slug: "web-cloud", name: "Full-Stack & Cloud Systems", accent: "amber", order: 2 },
  { slug: "robotics-iot", name: "Robotics, Embedded & IoT", accent: "cyan", order: 3 },
  { slug: "cybersec", name: "Cybersecurity & CTF Wing", accent: "crimson", order: 4 },
  { slug: "systems-oss", name: "Systems & Open Source", accent: "amber", order: 5 },
  { slug: "creative-ux", name: "Creative Coding & Product Design", accent: "coral", order: 6 },
];

const PORTFOLIOS_SEED = [
  { portfolio: "Technical Lead", members: ["Sayan", "Anubhav"], initials: "TL", order: 1 },
  { portfolio: "Innovation", members: ["Manasi", "Ishwari"], initials: "IN", order: 2 },
  { portfolio: "Coding & Web", members: ["Aryan", "Shreyas", "Rushil", "Shubham"], initials: "CW", order: 3 },
  { portfolio: "Communication & Public Speaking", members: ["Aradhya"], initials: "CP", order: 4 },
  { portfolio: "Professional Development (Startup Lead)", members: ["Anubhav"], initials: "PD", order: 5 },
  { portfolio: "Mentorship & Learning Lead", members: ["Sayan", "Anubhav"], initials: "ML", order: 6 },
  { portfolio: "Events & Operations (Research Lead)", members: ["Ishwari"], initials: "EO", order: 7 },
  { portfolio: "Connections / Marketing", members: ["Anubhav", "Aradhya", "Sayan"], initials: "CM", order: 8 },
  { portfolio: "Research & Opportunity", members: ["Shreyas", "Anubhav"], initials: "RO", order: 9 },
  { portfolio: "Documentation", members: ["Ishwari", "Manasi"], initials: "DC", order: 10 },
  { portfolio: "Social Media", members: ["Aditi", "Gaurav", "Aryan"], initials: "SM", order: 11 },
];

const FAQS_SEED = [
  {
    q: "Do I need prior coding or hardware experience to join VYBE?",
    a: "Not at all! First-year and beginner builders start with our Friday Tech Jams and guided Track Bootcamps. Curiosity and consistency matter far more than your current resume.",
    order: 1,
  },
  {
    q: "Can students from Mechanical, Civil, Metallurgy, or Electrical join?",
    a: "Yes—some of VYBE's strongest builders come from non-CS branches! Hardware prototyping, CAD, robotics kinematics, product design, and computational engineering thrive on interdisciplinary teams.",
    order: 2,
  },
  {
    q: "How much weekly time commitment is expected?",
    a: "Track sessions run 90 minutes once a week, plus optional weekend build sprints. You scale up around hackathons or project launches and pace down cleanly during end-sem exams.",
    order: 3,
  },
  {
    q: "Where do VYBE meetups happen on the COEP campus?",
    a: "Most workshops happen in Academic Complex (AC-204 / AC-108), hardware sprints in the Robotics Bay, and flagship events in the COEP Main & Mini Auditoriums.",
    order: 4,
  },
];

/**
 * Idempotently seeds MongoDB with core team accounts, tracks, announcements, portfolios, and FAQs.
 */
async function seedDatabase() {
  const corePasscodeHash = await Member.hashPasscode(env.coreSeedPasscode);

  for (const core of CORE_MEMBERS_SEED) {
    await Member.updateOne(
      { userId: core.userId },
      {
        $setOnInsert: {
          memberId: core.memberCode,
          memberCode: core.memberCode,
          userId: core.userId,
          name: core.name,
          mis: core.mis,
          year: "Core Team",
          track: core.track,
          reason: "Leading VYBE Technical Wing initiatives at COEP Technological University.",
          passcodeHash: corePasscodeHash,
          role: "core",
          isCore: true,
          portfolios: core.portfolios,
          qrSeed: `${core.memberCode}|${core.userId}|${core.name}|${core.track}`,
          registeredAtLabel: "Founding Cohort '26",
        },
      },
      { upsert: true }
    );
  }

  for (const item of ANNOUNCEMENTS_SEED) {
    await Announcement.updateOne({ slug: item.slug }, { $set: item }, { upsert: true });
  }

  for (const track of TRACKS_SEED) {
    await Track.updateOne({ slug: track.slug }, { $set: track }, { upsert: true });
  }

  for (const p of PORTFOLIOS_SEED) {
    await Portfolio.updateOne({ portfolio: p.portfolio }, { $set: p }, { upsert: true });
  }

  for (const faq of FAQS_SEED) {
    await Faq.updateOne({ q: faq.q }, { $set: faq }, { upsert: true });
  }
}

if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      await seedDatabase();
      console.log("VYBE MongoDB database seeded successfully.");
      await disconnectDB();
      process.exit(0);
    } catch (err) {
      console.error("Failed to seed database:", err.message);
      process.exit(1);
    }
  })();
}

module.exports = {
  seedDatabase,
  CORE_MEMBERS_SEED,
  ANNOUNCEMENTS_SEED,
  TRACKS_SEED,
  PORTFOLIOS_SEED,
  FAQS_SEED,
};
