/**
 * Editors can publish half-filled documents (validation in Studio is a warning they can skip,
 * and drafts of older schemas linger). These helpers drop anything missing a required field
 * and fill harmless defaults, so one bad document can never crash a page.
 */
import { toMedia } from "@/lib/cloudinary";
import type { HomeData, Post, Project, SiteSettings, SectionKey } from "./types";

const str = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.filter(str) : []);
const hex = (v: unknown, d: string) => (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d);
const list = <T>(v: unknown): T[] => (Array.isArray(v) ? (v.filter((x) => x && typeof x === "object") as T[]) : []);

/** Photo and share image must be images; a video picked there is ignored. */
const imageOnly = <T extends { type: string }>(m: T | null) => (m?.type === "image" ? m : null);

export function cleanProjects(v: unknown): Project[] {
  return list<Project>(v)
    .filter((p) => str(p.name) && str(p.slug))
    .map((p) => ({
      ...p,
      kind: str(p.kind) ? p.kind : "",
      description: str(p.description) ? p.description : "",
      tech: strs(p.tech),
      highlights: strs(p.highlights),
      media: toMedia(p.media),
      gallery: (Array.isArray(p.gallery) ? p.gallery : []).map(toMedia).filter((m) => m !== null),
      gradientFrom: hex(p.gradientFrom, "#102A5C"),
      gradientTo: hex(p.gradientTo, "#4FB5FF"),
      featured: Boolean(p.featured),
    }));
}

export function cleanPosts(v: unknown): Post[] {
  return list<Post>(v)
    .filter((p) => str(p.title) && str(p.slug) && str(p.date))
    .map((p) => ({ ...p, summary: str(p.summary) ? p.summary : "", readTime: str(p.readTime) ? p.readTime : "", tags: strs(p.tags) }));
}

export function cleanHome(v: unknown): HomeData {
  const h = (v && typeof v === "object" ? v : {}) as Partial<Record<keyof HomeData, unknown>>;
  return {
    services: list<HomeData["services"][number]>(h.services).filter((s) => str(s.title)).map((s) => ({ ...s, description: str(s.description) ? s.description : "" })),
    projects: cleanProjects(h.projects),
    experience: list<HomeData["experience"][number]>(h.experience)
      .filter((x) => str(x.role) && str(x.company))
      .map((x) => ({ ...x, place: str(x.place) ? x.place : "", bullets: strs(x.bullets) })),
    stats: list<HomeData["stats"][number]>(h.stats).filter((s) => str(s.number) && str(s.label) && s.verified === true),
    skills: list<HomeData["skills"][number]>(h.skills).filter((g) => str(g.name)).map((g) => ({ ...g, chips: strs(g.chips) })),
    achievements: list<HomeData["achievements"][number]>(h.achievements).filter((a) => str(a.title)).map((a) => ({ ...a, issuer: str(a.issuer) ? a.issuer : "", date: str(a.date) ? a.date : "" })),
    education: list<HomeData["education"][number]>(h.education).filter((e) => str(e.title)).map((e) => ({ ...e, institution: str(e.institution) ? e.institution : "", years: str(e.years) ? e.years : "" })),
    posts: cleanPosts(h.posts),
  };
}

/** Fills empty settings fields from `defaults`, keeping deliberate removals of optional ones. */
export function cleanSettings(data: Partial<SiteSettings> | null | undefined, defaults: SiteSettings): SiteSettings {
  if (!data || typeof data !== "object") return defaults;
  const pick = <K extends keyof SiteSettings>(k: K, ok: (v: unknown) => boolean) => (ok(data[k]) ? data[k] : defaults[k]) as SiteSettings[K];
  const nonEmpty = (v: unknown) => strs(v).length > 0;
  const sections = { ...defaults.sections };
  for (const k of Object.keys(sections) as SectionKey[]) {
    const s = data.sections?.[k];
    sections[k] = { label: str(s?.label) ? s.label : sections[k].label, title: str(s?.title) ? s.title : sections[k].title };
  }
  const steps = list<SiteSettings["processSteps"][number]>(data.processSteps).filter((s) => str(s.title));
  return {
    ...defaults,
    logoText: pick("logoText", str),
    name: pick("name", str),
    jobTitle: pick("jobTitle", str),
    location: pick("location", str),
    availability: pick("availability", str),
    heroLines: nonEmpty(data.heroLines) ? strs(data.heroLines) : defaults.heroLines,
    heroText: pick("heroText", str),
    heroStack: pick("heroStack", str),
    marquee: Array.isArray(data.marquee) ? strs(data.marquee) : defaults.marquee,
    whatsappNumber: str(data.whatsappNumber) ? data.whatsappNumber : null,
    whatsappGreeting: pick("whatsappGreeting", str),
    contactEmail: pick("contactEmail", str),
    contactLead: pick("contactLead", str),
    socials: Array.isArray(data.socials) ? list<SiteSettings["socials"][number]>(data.socials).filter((s) => str(s.label) && str(s.url)) : defaults.socials,
    aboutText: pick("aboutText", str),
    languages: Array.isArray(data.languages) ? strs(data.languages) : defaults.languages,
    photo: imageOnly(toMedia(data.photo)),
    sections,
    processSteps: steps.length ? steps.map((s) => ({ ...s, text: str(s.text) ? s.text : "" })) : defaults.processSteps,
    seo: {
      title: str(data.seo?.title) ? data.seo.title : defaults.seo.title,
      description: str(data.seo?.description) ? data.seo.description : defaults.seo.description,
      keywords: nonEmpty(data.seo?.keywords) ? strs(data.seo?.keywords) : defaults.seo.keywords,
      ogImage: imageOnly(toMedia(data.seo?.ogImage)),
    },
  };
}
