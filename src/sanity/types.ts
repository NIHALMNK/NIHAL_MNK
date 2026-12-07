import type { PortableTextBlock } from "next-sanity";

/** A Sanity image field value (asset reference plus optional crop/hotspot and alt text). */
export type SanityImageValue = {
  _type?: "image";
  asset?: { _ref?: string; _id?: string; url?: string };
  crop?: { top: number; bottom: number; left: number; right: number };
  hotspot?: { x: number; y: number; height: number; width: number };
  alt?: string;
  /** Resolved by GROQ: intrinsic size and blur placeholder. */
  dimensions?: { width: number; height: number } | null;
  lqip?: string | null;
};

export type SocialLink = { label: string; url: string };

export type SectionKey =
  | "services"
  | "work"
  | "experience"
  | "skills"
  | "process"
  | "achievements"
  | "blog"
  | "about"
  | "contact"
  | "projects"
  | "blogs";

export type SectionHeading = { label: string; title: string };

export type ProcessStep = { _key?: string; title: string; text: string };

export type SiteSettings = {
  logoText: string;
  name: string;
  /** Job title, e.g. "Software Developer". Used in structured data and the About section. */
  jobTitle: string;
  location: string;
  availability: string;
  heroLines: string[];
  heroText: string;
  heroStack: string;
  marquee: string[];
  whatsappNumber?: string | null;
  whatsappGreeting: string;
  contactEmail: string;
  contactLead: string;
  socials: SocialLink[];
  aboutText: string;
  languages: string[];
  photo?: SanityImageValue | null;
  sections: Record<SectionKey, SectionHeading>;
  processSteps: ProcessStep[];
  seo: {
    title: string;
    description: string;
    keywords?: string[];
    ogImage?: SanityImageValue | null;
  };
};

export type Service = { _id: string; title: string; description: string };

export type Project = {
  _id: string;
  name: string;
  slug: string;
  kind: string;
  description: string;
  tech: string[];
  liveUrl?: string | null;
  /** Public source code, e.g. a GitHub repo. */
  codeUrl?: string | null;
  /** Longer points for the project page. */
  highlights: string[];
  screenshot?: SanityImageValue | null;
  gradientFrom: string;
  gradientTo: string;
  featured: boolean;
};

export type Experience = {
  _id: string;
  role: string;
  company: string;
  place: string;
  startDate: string;
  endDate?: string | null;
  description?: string | null;
  bullets: string[];
};

export type Stat = { _id: string; number: string; label: string; verified: boolean };

export type SkillGroup = { _id: string; name: string; chips: string[] };

export type Achievement = {
  _id: string;
  title: string;
  issuer: string;
  date: string;
  description?: string | null;
  certificateUrl?: string | null;
  credentialId?: string | null;
};

export type Education = { _id: string; title: string; institution: string; years: string };

export type Post = {
  _id: string;
  title: string;
  slug: string;
  date: string;
  readTime: string;
  summary: string;
  tags: string[];
  externalUrl?: string | null;
  hasBody?: boolean;
  body?: PortableTextBlock[] | null;
};

export type HomeData = {
  services: Service[];
  projects: Project[];
  experience: Experience[];
  stats: Stat[];
  skills: SkillGroup[];
  achievements: Achievement[];
  education: Education[];
  posts: Post[];
};
