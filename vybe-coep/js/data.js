/**
 * VYBE — COEP Technological University Technical Club
 * Central editable data configuration.
 */

window.VYBE_DATA = window.VYBE_DATA || {};

window.VYBE_DATA.CLUB_INFO = {
  name: "VYBE",
  tagline: "A vibrant community of tech enthusiasts",
  college: "COEP Technological University, Pune",
  shortCollege: "COEP Tech",
  location: "Wellesley Rd, Shivajinagar, Pune 411005",
  edition: "26",
  email: "vybe.tech@coep.ac.in",
  stats: [
    { label: "Active Builders", value: 0, suffix: "" },
    { label: "Tech Tracks", value: 6, suffix: "" },
    { label: "Shipped Projects", value: 0, suffix: "" },
    { label: "Annual Workshops", value: 0, suffix: "" },
  ],
};

window.VYBE_DATA.ANNOUNCEMENTS = [
  {
    id: "recruit-26",
    eyebrow: "RECRUITMENT DRIVE '26",
    title: "VYBE Core & Track Inductions",
    description:
      "Open to F.Y., S.Y., and T.Y. COEP students across all branches. Bring curiosity—no gatekeeping.",
    ctaLabel: "Register",
    targetSection: "#join",
  },
  {
    id: "tech-jam",
    eyebrow: "EVERY FRIDAY • 5:30 PM",
    title: "Weekly Tech Jam Sessions",
    description:
      "Lightning talks, open-source sprints, hardware teardowns, and chai at Academic Complex.",
    ctaLabel: "Register",
    targetSection: "#join",
  },
];

window.VYBE_DATA.TRACKS = [
  { id: "ai-ml", name: "AI & Applied Intelligence", accent: "coral" },
  { id: "web-cloud", name: "Full-Stack & Cloud Systems", accent: "amber" },
  { id: "robotics-iot", name: "Robotics, Embedded & IoT", accent: "cyan" },
  { id: "cybersec", name: "Cybersecurity & CTF Wing", accent: "crimson" },
  { id: "systems-oss", name: "Systems & Open Source", accent: "amber" },
  { id: "creative-ux", name: "Creative Coding & Product Design", accent: "coral" },
];

window.VYBE_DATA.EVENTS = [];

window.VYBE_DATA.PROJECTS = [];

window.VYBE_DATA.GALLERY_FRAMES = [];

window.VYBE_DATA.TEAM = [
  {
    portfolio: "Technical Lead",
    members: ["Sayan", "Anubhav"],
    initials: "TL",
  },
  {
    portfolio: "Innovation",
    members: ["Manasi", "Ishwari"],
    initials: "IN",
  },
  {
    portfolio: "Coding & Web",
    members: ["Aryan", "Shreyas", "Rushil", "Shubham"],
    initials: "CW",
  },
  {
    portfolio: "Communication & Public Speaking",
    members: ["Aradhya"],
    initials: "CP",
  },
  {
    portfolio: "Professional Development (Startup Lead)",
    members: ["Anubhav"],
    initials: "PD",
  },
  {
    portfolio: "Mentorship & Learning Lead",
    members: ["Sayan", "Anubhav"],
    initials: "ML",
  },
  {
    portfolio: "Events & Operations (Research Lead)",
    members: ["Ishwari"],
    initials: "EO",
  },
  {
    portfolio: "Connections / Marketing",
    members: ["Anubhav", "Aradhya", "Sayan"],
    initials: "CM",
  },
  {
    portfolio: "Research & Opportunity",
    members: ["Shreyas", "Anubhav"],
    initials: "RO",
  },
  {
    portfolio: "Documentation",
    members: ["Ishwari", "Manasi"],
    initials: "DC",
  },
  {
    portfolio: "Social Media",
    members: ["Aditi", "Gaurav", "Aryan"],
    initials: "SM",
  },
];

window.VYBE_DATA.FAQS = [
  {
    q: "Do I need prior coding or hardware experience to join VYBE?",
    a: "Not at all! First-year and beginner builders start with our Friday Tech Jams and guided Track Bootcamps. Curiosity and consistency matter far more than your current resume.",
  },
  {
    q: "Can students from Mechanical, Civil, Metallurgy, or Electrical join?",
    a: "Yes—some of VYBE's strongest builders come from non-CS branches! Hardware prototyping, CAD, robotics kinematics, product design, and computational engineering thrive on interdisciplinary teams.",
  },
  {
    q: "How much weekly time commitment is expected?",
    a: "Track sessions run 90 minutes once a week, plus optional weekend build sprints. You scale up around hackathons or project launches and pace down cleanly during end-sem exams.",
  },
  {
    q: "Where do VYBE meetups happen on the COEP campus?",
    a: "Most workshops happen in Academic Complex (AC-204 / AC-108), hardware sprints in the Robotics Bay, and flagship events in the COEP Main & Mini Auditoriums.",
  },
];
