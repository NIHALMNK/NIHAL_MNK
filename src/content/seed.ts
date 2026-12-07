/**
 * Site content, from Nihal's CV (Dec 2026) and the reference prototype
 * (docs/reference/Nihal-portfolio-reference.html).
 *
 * This file has two jobs:
 * 1. `npm run seed` uploads it to Sanity (scripts/seed.ts). Every document has a fixed _id and
 *    is written with createOrReplace, so re-running updates documents instead of duplicating them.
 *    After seeding, edit content in /studio. Re-running the seed overwrites those same documents.
 * 2. It is the last-resort fallback the site renders when Sanity is not configured or
 *    cannot be reached and no newer copy is cached, so the page is never blank.
 *
 * Rules: only facts Nihal provided. No visa status anywhere. Stats stay unverified until ticked in Studio.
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
  jobTitle: "Software Developer",
  location: "Dubai, UAE",
  availability: "Software developer in Dubai, available immediately, onsite",
  heroLines: ["Websites", "that make the", "phone ring."],
  heroText:
    "I build fast, mobile-first sites for restaurants, clinics, salons and trading companies, and set them up to be found on Google.",
  heroStack: "React.js / Next.js / Node.js / TypeScript / Python",
  marquee: [
    "Business websites",
    "Landing pages",
    "Local SEO",
    "Google Business Profile",
    "Web apps",
  ],
  whatsappNumber: "971567869483",
  whatsappGreeting: "Hi Nihal, I saw your portfolio and would like to talk about a website.",
  contactEmail: "mohammednihal.dev@gmail.com",
  contactLead: "Tell me about your business and what you need. I reply on WhatsApp.",
  socials: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/mohammednihalk6061" },
    { label: "GitHub", url: "https://github.com/NIHALMNK" },
  ],
  aboutText:
    "Software developer who builds and ships production web applications, RESTful APIs, and AI-integrated solutions for real clients with React.js, Next.js, Node.js, TypeScript, and Python. Works with OpenAI API, LangChain, and RAG pipelines, secures systems with JWT and OAuth 2.0, integrates payments, and builds real-time features with Socket.IO and WebRTC. Deploys with Docker, AWS EC2, and CI/CD, and has shipped 3 live applications independently.",
  languages: ["English (Professional)", "Malayalam (Native)"],
  // TODO(nihal): upload your photo in Studio > Site settings > About > Photo.
  photo: null,
  sections: {
    services: { label: "Services for small businesses in Dubai", title: "What I build for you" },
    work: { label: "Selected work", title: "Live projects, not mockups" },
    experience: { label: "Experience", title: "Where I've shipped" },
    skills: { label: "Technical skills", title: "Skills and tools" },
    process: { label: "Process", title: "From first call to launch" },
    achievements: { label: "Certifications", title: "Training and certificates" },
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
    title: "Mohammed Nihal K | Software developer in Dubai",
    description:
      "Software developer in Dubai building fast websites, web apps and AI-integrated tools for small businesses: restaurants, clinics, salons and trading companies.",
    keywords: [
      "web developer Dubai",
      "software developer Dubai",
      "website for small business Dubai",
      "Next.js developer Dubai",
      "React developer Dubai",
      "MERN developer Dubai",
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

// TODO(nihal): add an image or video per project in Studio (Tile image or video, Gallery), from Cloudinary.
// Untick "Featured" to keep a project off the home page; it still shows on /projects.
export const seedProjects: Project[] = [
  {
    _id: "project-hydrops",
    name: "Hydrops",
    slug: "hydrops",
    kind: "Brand website",
    description:
      "Website for a Kerala coconut oil brand, with a Sanity CMS for dynamic content, automated inquiry forms and lead capture.",
    tech: ["Next.js", "TypeScript", "Sanity CMS"],
    // TODO(nihal): add the live URL in Studio once the site is public.
    liveUrl: null,
    codeUrl: null,
    highlights: [
      "Built and maintain the site as a freelance project",
      "Sanity CMS so the brand can update content without a developer",
      "Automated inquiry forms and lead capture",
    ],
    media: null,
    gallery: [],
    gradientFrom: "#0F3D2E",
    gradientTo: "#7FD1A0",
    featured: true,
  },
  {
    _id: "project-kizuna-fitness",
    name: "KizunaFit",
    slug: "kizunafit",
    kind: "Multi-role fitness marketplace",
    description:
      "A production marketplace for trainers, clients and admins, with real-time chat, WebRTC video calls and OpenAI-powered features.",
    tech: ["Next.js", "TypeScript", "MongoDB", "Socket.IO", "WebRTC", "OpenAI API", "Redis", "Razorpay", "Docker", "AWS EC2"],
    liveUrl: "https://kizunafit.online",
    codeUrl: "https://github.com/NIHALMNK/KIZUNA_FIT",
    highlights: [
      "Three roles (trainer, client, admin) built with Clean Architecture and DDD",
      "Socket.IO chat, WebRTC video calls and OpenAI-powered features",
      "Google OAuth 2.0 and Redis-backed JWT rotation",
      "Razorpay HMAC webhooks with idempotency, retry and an audit trail",
      "MongoDB compound indexes, $lookup and $facet aggregations",
      "Runs on AWS EC2 with Docker, NGINX and CI/CD; tested with Jest and Supertest",
      "Resolved 5+ production incidents under 100+ concurrent sessions",
    ],
    media: null,
    gallery: [],
    gradientFrom: "#3B1D6E",
    gradientTo: "#FF8A5B",
    featured: true,
  },
  {
    _id: "project-tactics-store",
    name: "TACTICS",
    slug: "tactics",
    kind: "MERN e-commerce platform",
    description:
      "A full online store with a Tailwind CSS storefront, order tracking, an admin dashboard, role-based access and Razorpay checkout.",
    tech: ["Node.js", "Express", "MongoDB", "PostgreSQL", "Tailwind CSS", "Razorpay", "AWS EC2", "NGINX"],
    liveUrl: "https://tactics-a8ef.onrender.com",
    codeUrl: "https://github.com/NIHALMNK/TACTICS",
    highlights: [
      "Tailwind CSS storefront with 4-state order tracking",
      "Admin dashboard with 6 analytics reports built on CTEs",
      "JWT and RBAC across 4 permission levels",
      "Razorpay checkout with refunds",
      "8-table PostgreSQL schema in third normal form",
      "Deployed on AWS EC2 with NGINX and SSL",
    ],
    media: null,
    gallery: [],
    gradientFrom: "#102A5C",
    gradientTo: "#4FB5FF",
    featured: true,
  },
  {
    _id: "project-chattify",
    name: "Chattify",
    slug: "chattify",
    kind: "Real-time chat application",
    description: "Real-time 1-to-1 messaging with live presence and media sharing.",
    tech: ["React", "Socket.IO", "Node.js", "Vercel"],
    liveUrl: "https://chattify-rho.vercel.app",
    codeUrl: "https://github.com/NIHALMNK/Chattify",
    highlights: [
      "Sub-100 ms 1-to-1 messaging with 50+ concurrent users",
      "Live presence and media sharing",
      "Deployed on Vercel",
    ],
    media: null,
    gallery: [],
    gradientFrom: "#5C1030",
    gradientTo: "#FFB347",
    featured: true,
  },
];

export const seedExperience: Experience[] = [
  {
    _id: "experience-freelance",
    role: "Freelance Software Developer",
    company: "Self-Employed",
    place: "",
    startDate: "2026-10-01",
    endDate: null,
    description: null,
    bullets: [
      "Take on freelance software projects for clients, delivering Next.js and TypeScript websites and applications",
      "Built and maintain the website for Hydrops, a Kerala coconut oil brand, with a Sanity CMS for dynamic content, automated inquiry forms, and lead capture",
      "Ran Google Ads campaigns for client lead generation, bringing in 100+ client inquiries",
    ],
  },
  {
    _id: "experience-hoja-techademy",
    role: "Software Developer",
    company: "Hoja",
    place: "Malappuram, Kerala, India",
    startDate: "2026-05-01",
    endDate: "2026-09-01",
    description: null,
    bullets: [
      "Architected a React.js and TypeScript dashboard application that unified 3 disconnected tools into one counsellor dashboard with lead management and real-time inquiry tracking",
      "Engineered an idempotent Meta Lead Ads webhook pipeline that removed 100% of manual data entry for 200+ daily leads; built 10+ shared UI components, cutting new-feature UI time by 60%",
      "Built a Node.js and Express.js REST API (20+ endpoints) with JWT, OAuth 2.0, and RBAC across 5 roles, on a PostgreSQL schema (8+ tables) with CTEs and aggregations",
      "Integrated Razorpay (HMAC webhook verification, idempotency keys, retry logic); cut latency by 40% with Redis caching",
      "Automated 3+ workflows with Python workers (saving 2+ hours a day); reached 80%+ test coverage with Jest and Supertest; kept 99%+ uptime over 4 months with Docker, CI/CD, and AWS EC2",
    ],
  },
  {
    _id: "experience-skilltrai",
    role: "Software Developer",
    company: "Skilltrai",
    place: "Malappuram, Kerala, India",
    startDate: "2025-08-01",
    endDate: "2026-05-01",
    description: null,
    bullets: [
      "Built AI-integrated applications (chatbots, virtual assistants, and workflow automation) with OpenAI API and LangChain, cutting client manual overhead by 40%+",
      "Delivered e-commerce, EdTech, and service applications for real clients, with checkout and payment gateway integration",
      "Deployed 5+ apps to AWS with Docker and GitHub Actions CI/CD, holding 95%+ on-time delivery across 5+ concurrent client projects",
    ],
  },
];

// Nihal's own claims: hidden on the live site until "Verified" is ticked on each one in Studio.
export const seedStats: Stat[] = [
  { _id: "stat-live-apps", number: "3", label: "live applications shipped independently", verified: false },
  { _id: "stat-daily-leads", number: "200+", label: "daily leads automated (Meta Lead Ads pipeline)", verified: false },
  { _id: "stat-google-ads-inquiries", number: "100+", label: "client inquiries from Google Ads", verified: false },
  { _id: "stat-uptime", number: "99%+", label: "uptime over 4 months", verified: false },
];

export const seedSkills: SkillGroup[] = [
  { _id: "skills-languages", name: "Languages", chips: ["JavaScript (ES6+)", "TypeScript", "Python", "SQL", "HTML5", "CSS3"] },
  {
    _id: "skills-frontend",
    name: "Frontend",
    chips: ["React.js", "Next.js", "Redux Toolkit", "Zustand", "TanStack Query", "Tailwind CSS", "shadcn/ui", "Material UI"],
  },
  {
    _id: "skills-backend",
    name: "Backend",
    chips: ["Node.js", "Express.js", "Mongoose", "RESTful APIs", "Socket.IO", "WebRTC", "JWT", "OAuth 2.0", "RBAC", "Zod"],
  },
  { _id: "skills-databases", name: "Databases", chips: ["MongoDB", "PostgreSQL", "Redis"] },
  {
    _id: "skills-ai-integrations",
    name: "AI & Integrations",
    chips: ["OpenAI API", "LangChain", "RAG Pipelines", "MCP", "Prompt Engineering", "GitHub Copilot", "Razorpay", "Cloudinary"],
  },
  {
    _id: "skills-devops-tools",
    name: "DevOps & Tools",
    chips: ["Git", "Docker", "AWS EC2", "GitHub Actions CI/CD", "NGINX", "Vercel", "Linux", "Jest", "Supertest"],
  },
];

export const seedAchievements: Achievement[] = [
  {
    _id: "achievement-hackerrank-frontend-react",
    title: "Frontend Developer (React)",
    issuer: "HackerRank",
    date: "Nov 2026",
    description: null,
    certificateUrl: null,
    credentialId: "E2648AE0EFC4",
  },
  {
    _id: "achievement-hackerrank-software-engineer",
    title: "Software Engineer",
    issuer: "HackerRank",
    date: "Nov 2026",
    description: null,
    certificateUrl: null,
    credentialId: "8A149BA2E351",
  },
  {
    _id: "achievement-google-generative-ai",
    title: "Generative AI with Google Cloud",
    issuer: "Google Tech Labs Initiative",
    date: "Oct 2023",
    description: null,
    certificateUrl: null,
    credentialId: null,
  },
  {
    _id: "achievement-namaste-js",
    title: "Namaste JavaScript",
    issuer: "NamasteDev.com (Akshay Saini)",
    date: "2024",
    description: null,
    certificateUrl: null,
    credentialId: null,
  },
];

export const seedEducation: Education[] = [
  {
    _id: "education-brototype",
    title: "Full-Stack MERN Development (Intensive Bootcamp)",
    institution: "Brototype (Brocamp), Kochi, Kerala",
    years: "Aug 2024 to Jul 2025",
  },
  {
    _id: "education-bba",
    title: "Bachelor of Business Administration (BBA)",
    institution: "MES Kalladi College, University of Calicut",
    years: "2021 to 2024",
  },
];

/**
 * Starter documents from earlier versions of the seed that are no longer used.
 * `npm run seed` deletes them (and any drafts of them). Documents you create in Studio
 * are never touched.
 */
export const retiredIds = [
  "stat-aws-apps",
  "stat-less-manual-work",
  "skills-build",
  "skills-realtime-cloud",
  "skills-content-motion",
  "skills-design",
  "skills-working-method",
  "achievement-postman",
  "achievement-brototype",
  "education-higher-secondary",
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
