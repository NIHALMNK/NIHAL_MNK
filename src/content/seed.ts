/**
 * Day-one content, taken only from the reference prototype
 * (docs/reference/Nihal-portfolio-reference.html).
 *
 * This file has two jobs:
 * 1. `npm run seed` uploads it to Sanity (scripts/seed.ts). After that, Sanity is the
 *    source of truth: edit content in /studio, not here.
 * 2. It is the last-resort fallback the site renders when Sanity is not configured or
 *    cannot be reached and no newer copy is cached, so the page is never blank.
 *
 * Anything marked TODO is something only Nihal can provide.
 */
import type { PortableTextBlock } from "next-sanity";
import type {
  Achievement,
  Education,
  Experience,
  Post,
  Project,
  Service,
  SiteSettings,
  SkillGroup,
  Stat,
} from "@/sanity/types";
import postBodies from "./post-bodies.json";

export const seedSettings: SiteSettings = {
  logoText: "MNK",
  name: "Mohammed Nihal K",
  location: "Dubai",
  availability: "Web developer in Dubai, open for projects",
  heroLines: ["Websites", "that make the", "phone ring."],
  heroText:
    "I build fast, mobile-first sites for restaurants, clinics, salons and trading companies, and set them up to be found on Google.",
  heroStack: "Next.js / React / Node.js / MongoDB / Sanity",
  marquee: [
    "Business websites",
    "Landing pages",
    "Local SEO",
    "Google Business Profile",
    "Web apps",
  ],
  // TODO(nihal): confirm this is your WhatsApp number (digits only, with country code).
  // The brief gave it as "[+971 567869483]". Change it in Studio > Site settings.
  whatsappNumber: "971567869483",
  whatsappGreeting: "Hi Nihal, I saw your portfolio and would like to talk about a website.",
  contactEmail: "nihal04x@gmail.com",
  contactLead: "Tell me about your business and what you need. I reply on WhatsApp.",
  socials: [{ label: "GitHub", url: "https://github.com/NIHALMNK" }],
  aboutText:
    "I'm Nihal, a full-stack developer from Kasaragod, Kerala, now based in Dubai. I've shipped stores, chat apps and brand sites with Next.js, React and Node. Now I'm adding SEO and Google Ads, so the sites I build get found as well as admired.",
  languages: ["Malayalam", "English"],
  // TODO(nihal): upload your photo in Studio > Site settings > Photo.
  photo: null,
  sections: {
    services: { label: "Services for small businesses in Dubai", title: "What I build for you" },
    work: { label: "Selected work", title: "Live projects, not mockups" },
    experience: { label: "Experience", title: "Where I've shipped" },
    skills: { label: "Technical skills", title: "Skills and tools" },
    process: { label: "Process", title: "From first call to launch" },
    achievements: { label: "Achievements", title: "Training and certificates" },
    blog: { label: "Blog", title: "Engineering notes" },
    about: { label: "About", title: "About" },
    contact: { label: "Contact", title: "Let's talk." },
    projects: { label: "All projects", title: "Everything I've built" },
    blogs: { label: "Blog", title: "Engineering notes" },
  },
  processSteps: [
    { title: "Talk", text: "We discuss your business, your customers and what a good month looks like." },
    { title: "Design", text: "You see the layout on phone and laptop before any code is written." },
    { title: "Build", text: "I code it and share a private link so you can review it as it grows." },
    { title: "Launch", text: "Domain, Google profile and visit tracking go live together." },
    { title: "Support", text: "Changes, fixes and a short monthly report." },
  ],
  seo: {
    title: "Mohammed Nihal K | Web developer in Dubai",
    description:
      "Web developer in Dubai building fast, mobile-first websites for small businesses: restaurants, clinics, salons and trading companies, set up to be found on Google.",
    keywords: [
      "web developer Dubai",
      "website for small business Dubai",
      "Next.js developer Dubai",
      "website for restaurant Dubai",
      "website for clinic Dubai",
      "website for salon Dubai",
      "local SEO Dubai",
    ],
    ogImage: null,
  },
};

export const seedServices: Service[] = [
  {
    _id: "service-business-website",
    title: "Business website",
    description:
      "A fast, clear site on your own domain with your services, prices and a WhatsApp button on every screen.",
  },
  {
    _id: "service-landing-page",
    title: "Landing page with lead form",
    description:
      "One focused page for an offer or an ad campaign. Enquiries arrive in your inbox and on your phone.",
  },
  {
    _id: "service-web-apps",
    title: "Web apps and automation",
    description:
      "Booking systems, order dashboards and internal tools that take work off your team. I built stores, marketplaces and chat apps like these.",
  },
  {
    _id: "service-local-seo",
    title: "Local SEO and Google profile",
    description:
      "Show up when people nearby search for what you sell: Google Business Profile, page titles and visit tracking.",
  },
  {
    _id: "service-care-plan",
    title: "Monthly care plan",
    description: "Hosting, updates, fixes and a short monthly report, so your site stays fast, safe and online.",
  },
];

// TODO(nihal): add screenshots in Studio (each project > Screenshot) and add your other
// projects there. Untick "Featured" to keep a project off the home page; it still shows on /projects.
export const seedProjects: Project[] = [
  {
    _id: "project-hydrops",
    name: "Hydrops",
    slug: "hydrops",
    kind: "Brand site",
    description:
      "Brand site for a pure coconut oil company. A CMS the owner edits himself, scroll animation and SEO built in.",
    tech: ["Next.js", "Sanity", "GSAP"],
    liveUrl: "https://hydropsindia.com",
    screenshot: null,
    gradientFrom: "#0F3D2E",
    gradientTo: "#7FD1A0",
    featured: true,
  },
  {
    _id: "project-kizuna-fitness",
    name: "Kizuna Fitness",
    slug: "kizuna-fitness",
    kind: "Marketplace",
    description: "A coaching marketplace where trainers and clients meet in real-time video consultations.",
    tech: ["Next.js", "TypeScript", "MongoDB"],
    liveUrl: "https://kizunafit.online",
    screenshot: null,
    gradientFrom: "#3B1D6E",
    gradientTo: "#FF8A5B",
    featured: true,
  },
  {
    _id: "project-tactics-store",
    name: "TACTICS Store",
    slug: "tactics-store",
    kind: "E-commerce",
    description: "A full online store with user roles, a checkout flow and deployment on AWS.",
    tech: ["Node.js", "Express", "MongoDB"],
    liveUrl: "https://tactics-a8ef.onrender.com",
    screenshot: null,
    gradientFrom: "#102A5C",
    gradientTo: "#4FB5FF",
    featured: true,
  },
  {
    _id: "project-chattify",
    name: "Chattify",
    slug: "chattify",
    kind: "Real-time app",
    description: "Real-time chat with live presence and media sharing.",
    tech: ["React", "Socket.IO", "Node.js"],
    liveUrl: "https://chattify-rho.vercel.app",
    screenshot: null,
    gradientFrom: "#5C1030",
    gradientTo: "#FFB347",
    featured: true,
  },
];

export const seedExperience: Experience[] = [
  {
    _id: "experience-hoja-techademy",
    role: "MERN Stack Developer",
    company: "Hoja Techademy",
    place: "Malappuram",
    startDate: "2026-05-01",
    endDate: "2026-09-01",
    description:
      "Built a production CRM that merged three internal tools into one, automated Meta Lead Ads intake, and handled CI/CD and AWS EC2 deployment.",
  },
  {
    _id: "experience-skilltrai",
    role: "MERN Stack Developer",
    company: "Skilltrai",
    place: "Malappuram",
    startDate: "2025-08-01",
    endDate: "2026-05-01",
    description:
      "Delivered full-stack and AI-integrated web apps for business clients, including e-commerce platforms and chatbot and workflow automation tools.",
  },
  {
    _id: "experience-freelance",
    role: "Freelance MERN Stack Developer",
    company: "Independent",
    place: "Kerala",
    startDate: "2024-08-01",
    endDate: "2025-07-01",
    description:
      "Built a fitness coaching marketplace with WebRTC video and Socket.IO messaging, and an e-commerce platform deployed on AWS.",
  },
];

// These are Nihal's own claims. They stay hidden on the live site until he ticks
// "Verified" on each one in Studio.
export const seedStats: Stat[] = [
  { _id: "stat-daily-leads", number: "200+", label: "daily leads brought in automatically for one client", verified: false },
  { _id: "stat-aws-apps", number: "5+", label: "apps deployed on AWS", verified: false },
  { _id: "stat-less-manual-work", number: "40%+", label: "less manual work for clients", verified: false },
];

export const seedSkills: SkillGroup[] = [
  {
    _id: "skills-build",
    name: "Build",
    chips: ["Next.js", "React.js", "Node.js", "Express.js", "MongoDB", "TypeScript", "JavaScript ES6+", "SQL", "Tailwind CSS"],
  },
  { _id: "skills-realtime-cloud", name: "Real-time and cloud", chips: ["WebRTC", "Socket.IO", "AWS EC2", "Docker", "Git", "CI/CD"] },
  { _id: "skills-content-motion", name: "Content and motion", chips: ["Sanity CMS", "GSAP", "SEO basics"] },
  { _id: "skills-design", name: "Design", chips: ["Figma", "Adobe XD"] },
  {
    _id: "skills-working-method",
    name: "Working method",
    chips: ["Clean architecture", "Zero-to-one delivery", "AI-assisted coding (ChatGPT, Gemini, Claude)"],
  },
];

export const seedAchievements: Achievement[] = [
  {
    _id: "achievement-postman",
    title: "Postman API Student Expert",
    issuer: "Postman",
    date: "Nov 2025",
    description: "Certified in API testing, documentation and automation.",
    certificateUrl: null,
  },
  {
    _id: "achievement-namaste-js",
    title: "Namaste JavaScript",
    issuer: "NamasteDev",
    date: "2025",
    description: "Video course on how JavaScript works under the hood.",
    certificateUrl: null,
  },
  {
    _id: "achievement-brototype",
    title: "MERN Stack Development",
    issuer: "Brototype",
    date: "2024",
    description: "Professional full-stack training with real-world projects.",
    certificateUrl: null,
  },
];

export const seedEducation: Education[] = [
  { _id: "education-brototype", title: "MERN Stack Web Development Bootcamp", institution: "Brototype, Kerala", years: "2023 to 2024" },
  { _id: "education-higher-secondary", title: "Higher Secondary, Computer Science", institution: "Kerala State Board", years: "2021 to 2023" },
];

const bodies = postBodies as unknown as Record<string, PortableTextBlock[]>;

// Bodies are the articles already published on nihalmnk.site, converted to Portable Text.
export const seedPosts: Post[] = [
  {
    _id: "post-data-access-boundaries",
    title: "Building Production-Grade Data Access Boundaries in Next.js App Router",
    slug: "building-production-grade-data-access-boundaries-nextjs",
    date: "2026-02-10",
    readTime: "5 min",
    summary:
      "How to keep presentation logic apart from CMS and external data, with server-side data access mappers.",
    tags: ["Next.js", "TypeScript", "Architecture"],
    externalUrl: null,
    body: bodies["building-production-grade-data-access-boundaries-nextjs"],
  },
  {
    _id: "post-zero-fouc-theme",
    title: "Zero-FOUC Theme Architecture with CSS Variables and next-themes",
    slug: "zero-fouc-theme-architecture-css-variables-next-themes",
    date: "2026-01-28",
    readTime: "4 min",
    summary: "Removing dark mode flashes and layout jumps in Next.js with semantic CSS custom properties.",
    tags: ["CSS", "Next.js", "UX"],
    externalUrl: null,
    body: bodies["zero-fouc-theme-architecture-css-variables-next-themes"],
  },
];

export const seedPostsWithFlags: Post[] = seedPosts.map((p) => ({ ...p, hasBody: Boolean(p.body?.length) }));
