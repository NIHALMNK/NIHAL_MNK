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
import { client, publicClient } from "./client";
import { dataset, projectId, sanityConfigProblem } from "./env";
import {
  homeQuery,
  postBySlugQuery,
  postsQuery,
  projectBySlugQuery,
  projectsQuery,
  settingsQuery,
  slugsQuery,
} from "./queries";
import { cleanHome, cleanPosts, cleanProjects, cleanSettings } from "./sanitize";
import type { HomeData, Post, Project, SiteSettings } from "./types";

/** Logs each distinct problem once per server process, as one short line. */
// Kept on globalThis because Next.js may load this module more than once per process.
const g = globalThis as typeof globalThis & { __sanityWarned?: Set<string> };
const warned = (g.__sanityWarned ??= new Set<string>());
function warnOnce(key: string, message: string) {
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[sanity] ${message} Showing cached or bundled content.`);
}

function describe(error: unknown): { key: string; message: string } {
  const e = error as { statusCode?: number; message?: string; response?: { body?: { error?: { description?: string } } } };
  const msg = (e?.response?.body?.error?.description || e?.message || String(error)).split("\n")[0];
  const where = `project ${projectId}, dataset "${dataset}"`;
  if (/dataset.*not found/i.test(msg) || e?.statusCode === 404)
    return { key: "dataset", message: `Dataset "${dataset}" not found in project ${projectId}. Create it in sanity.io/manage or fix NEXT_PUBLIC_SANITY_DATASET.` };
  if (e?.statusCode === 401 || e?.statusCode === 403)
    return { key: "auth", message: `SANITY_API_READ_TOKEN was rejected (${e.statusCode}) for ${where}. Create a Viewer token for this project.` };
  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|fetch failed|timed? ?out|network/i.test(msg))
    return { key: "network", message: `Could not reach Sanity (${where}).` };
  return { key: `other:${msg.slice(0, 80)}`, message: `Query failed for ${where}: ${msg.slice(0, 160)}.` };
}

if (sanityConfigProblem && process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) warnOnce("config", `${sanityConfigProblem}.`);

/**
 * Content is re-checked at most once a minute (only when someone visits), so a publish shows up
 * within a minute even if the webhook is missing or misconfigured; the webhook makes it instant.
 */
const REVALIDATE_SECONDS = 60;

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
  const options = { next: { revalidate: REVALIDATE_SECONDS, tags: ["sanity", ...tags] } };
  try {
    const data = await client.fetch<T>(query, params, options);
    lastGood.set(key, data);
    return data;
  } catch (error) {
    const { key: problem, message } = describe(error);
    // A rejected token: the dataset may be public, so try once without it.
    if (problem === "auth" && publicClient) {
      try {
        const data = await publicClient.fetch<T>(query, params, options);
        if (!warned.has("auth-public")) {
          warned.add("auth-public");
          console.warn(`[sanity] SANITY_API_READ_TOKEN was rejected for project ${projectId}; reading the public dataset without it. Remove or replace the token.`);
        }
        lastGood.set(key, data);
        return data;
      } catch {
        // fall through to the cached or bundled content
      }
    }
    warnOnce(problem, message);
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

export async function getSettings(): Promise<SiteSettings> {
  const data = await load<SiteSettings | null>("settings", settingsQuery, {}, ["siteSettings"], () => seedSettings);
  // Empty fields fall back to the defaults so the layout never breaks; optional things
  // removed on purpose (number, photo, share image) stay removed.
  return cleanSettings(data, seedSettings);
}

export async function getHome(): Promise<HomeData> {
  const data = await load<HomeData>(
    "home",
    homeQuery,
    {},
    ["service", "project", "experience", "stat", "skillGroup", "achievement", "education", "post"],
    seedHome,
  );
  const home = cleanHome(data);
  const seed = seedHome();
  // A list section with nothing usable in Sanity (empty, or only documents missing required
  // fields) shows the bundled CV content instead of an empty section. Stats stay as they are:
  // none verified means none shown.
  return {
    ...home,
    services: orSeed(home.services, seed.services),
    projects: orSeed(home.projects, seed.projects),
    experience: orSeed(home.experience, seed.experience),
    skills: orSeed(home.skills, seed.skills),
    achievements: orSeed(home.achievements, seed.achievements),
    education: orSeed(home.education, seed.education),
    posts: orSeed(home.posts, seed.posts),
  };
}

function orSeed<T>(list: T[], seed: T[]): T[] {
  return list.length ? list : seed;
}

/** True when Sanity has no usable projects, so pages use the bundled ones. */
const noSanityProjects = async () => (await getProjects(false)).length === 0;
const noSanityPosts = async () => (await getPosts(false)).length === 0;

export async function getProjects(withFallback = true): Promise<Project[]> {
  const list = cleanProjects(await load<Project[]>("projects", projectsQuery, {}, ["project"], () => seedProjects));
  return withFallback ? orSeed(list, seedProjects) : list;
}

export async function getProject(slug: string): Promise<Project | null> {
  const p = await load<Project | null>(`project:${slug}`, projectBySlugQuery, { slug }, ["project"], () =>
    seedProjects.find((x) => x.slug === slug) ?? null,
  );
  const found = cleanProjects(p ? [p] : [])[0];
  if (found) return found;
  return (await noSanityProjects()) ? (seedProjects.find((x) => x.slug === slug) ?? null) : null;
}

const seedPostList = () => seedPostsWithFlags.map(({ body: _body, ...p }) => p);

export async function getPosts(withFallback = true): Promise<Post[]> {
  const list = cleanPosts(await load<Post[]>("posts", postsQuery, {}, ["post"], seedPostList));
  return withFallback ? orSeed(list, seedPostList()) : list;
}

export async function getPost(slug: string): Promise<Post | null> {
  const p = await load<Post | null>(`post:${slug}`, postBySlugQuery, { slug }, ["post"], () =>
    seedPostsWithFlags.find((x) => x.slug === slug) ?? null,
  );
  const [clean] = cleanPosts(p ? [p] : []);
  if (clean) return { ...clean, body: Array.isArray(p?.body) ? p.body : null };
  if (!(await noSanityPosts())) return null;
  const seed = seedPostsWithFlags.find((x) => x.slug === slug);
  return seed ?? null;
}

type Slugs = {
  projects: { slug: string; updatedAt?: string }[];
  posts: { slug: string; updatedAt?: string; date?: string }[];
};

export async function getSlugs(): Promise<Slugs> {
  const data = await load<Slugs>("slugs", slugsQuery, {}, ["project", "post"], () => ({
    projects: seedProjects.map((p) => ({ slug: p.slug })),
    posts: seedPostsWithFlags.map((p) => ({ slug: p.slug, date: p.date })),
  }));
  const ok = (x: { slug?: unknown }) => typeof x?.slug === "string" && x.slug.length > 0;
  const projects = (data?.projects ?? []).filter(ok);
  const posts = (data?.posts ?? []).filter(ok);
  return {
    projects: (await noSanityProjects()) ? seedProjects.map((p) => ({ slug: p.slug })) : projects,
    posts: (await noSanityPosts()) ? seedPostsWithFlags.map((p) => ({ slug: p.slug, date: p.date })) : posts,
  };
}
