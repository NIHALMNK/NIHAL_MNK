import "server-only";
import {
  seedAchievements,
  seedEducation,
  seedExperience,
  seedPostsWithFlags,
  seedProjects,
  seedServices,
  seedSettings,
  seedSkills,
  seedStats,
} from "@/content/seed";
import { client } from "./client";
import {
  homeQuery,
  postBySlugQuery,
  postsQuery,
  projectBySlugQuery,
  projectsQuery,
  settingsQuery,
  slugsQuery,
} from "./queries";
import type { HomeData, Post, Project, SiteSettings } from "./types";

/** Pages are rebuilt at most hourly by time; publishing in Studio revalidates them within seconds. */
const REVALIDATE_SECONDS = 3600;

/**
 * Content resilience, in order:
 * 1. Next's Data Cache: a fetch that has been cached before keeps serving the stale copy while
 *    a background refresh runs, and keeps that copy if Sanity is down during the refresh.
 * 2. `lastGood`: the last successful response this server instance saw.
 * 3. The seed snapshot bundled with the code (src/content/seed.ts).
 */
const lastGood = new Map<string, unknown>();

async function load<T>(
  key: string,
  query: string,
  params: Record<string, string>,
  tags: string[],
  fallback: () => T,
): Promise<T> {
  if (!client) return fallback();
  try {
    const data = await client.fetch<T>(query, params, {
      next: { revalidate: REVALIDATE_SECONDS, tags: ["sanity", ...tags] },
    });
    lastGood.set(key, data);
    return data;
  } catch (error) {
    console.error(`[sanity] "${key}" failed, serving cached or bundled content.`, error);
    if (lastGood.has(key)) return lastGood.get(key) as T;
    return fallback();
  }
}

const seedHome = (): HomeData => ({
  services: seedServices,
  projects: seedProjects.filter((p) => p.featured),
  experience: seedExperience,
  stats: seedStats.filter((s) => s.verified),
  skills: seedSkills,
  achievements: seedAchievements,
  education: seedEducation,
  posts: seedPostsWithFlags.map(({ body: _body, ...p }) => p).slice(0, 4),
});

function compact<T extends object>(obj: T | null | undefined): Partial<T> {
  if (!obj) return {};
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== null && v !== undefined)) as Partial<T>;
}

export async function getSettings(): Promise<SiteSettings> {
  const data = await load<SiteSettings | null>("settings", settingsQuery, {}, ["siteSettings"], () => seedSettings);
  if (!data) return seedSettings;
  // Fill any field left empty in Studio from the defaults so the layout never breaks,
  // but respect deliberate removals of optional things (number, photo, OG image).
  return {
    ...seedSettings,
    ...compact(data),
    sections: { ...seedSettings.sections, ...compact(data.sections) },
    seo: { ...seedSettings.seo, ...compact(data.seo), ogImage: data.seo?.ogImage ?? null },
    whatsappNumber: data.whatsappNumber ?? null,
    photo: data.photo ?? null,
  };
}

export async function getHome(): Promise<HomeData> {
  return load<HomeData>(
    "home",
    homeQuery,
    {},
    ["service", "project", "experience", "stat", "skillGroup", "achievement", "education", "post"],
    seedHome,
  );
}

export async function getProjects(): Promise<Project[]> {
  return load<Project[]>("projects", projectsQuery, {}, ["project"], () => seedProjects);
}

export async function getProject(slug: string): Promise<Project | null> {
  return load<Project | null>(`project:${slug}`, projectBySlugQuery, { slug }, ["project"], () =>
    seedProjects.find((p) => p.slug === slug) ?? null,
  );
}

export async function getPosts(): Promise<Post[]> {
  return load<Post[]>("posts", postsQuery, {}, ["post"], () =>
    seedPostsWithFlags.map(({ body: _body, ...p }) => p),
  );
}

export async function getPost(slug: string): Promise<Post | null> {
  return load<Post | null>(`post:${slug}`, postBySlugQuery, { slug }, ["post"], () =>
    seedPostsWithFlags.find((p) => p.slug === slug) ?? null,
  );
}

type Slugs = {
  projects: { slug: string; updatedAt?: string }[];
  posts: { slug: string; updatedAt?: string; date?: string }[];
};

export async function getSlugs(): Promise<Slugs> {
  return load<Slugs>("slugs", slugsQuery, {}, ["project", "post"], () => ({
    projects: seedProjects.map((p) => ({ slug: p.slug })),
    posts: seedPostsWithFlags.map((p) => ({ slug: p.slug, date: p.date })),
  }));
}
