/**
 * The single place the Sanity project ID, dataset and API version are read.
 * Used by the site client, the fetch layer, the Studio (sanity.config.ts), the Sanity CLI
 * (sanity.cli.ts) and the seed script, so they can never point at different datasets.
 *
 * NEXT_PUBLIC_* values are inlined when Next.js starts: restart `npm run dev` after
 * changing them in .env.local.
 */
const clean = (v: string | undefined) => (v ?? "").trim().replace(/^["']|["']$/g, "").trim();

export const projectId = clean(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID);
export const dataset = clean(process.env.NEXT_PUBLIC_SANITY_DATASET) || "production";
export const apiVersion = "2025-10-01";

/** Sanity's own rules: project IDs are lowercase a-z0-9; datasets lowercase a-z0-9_- up to 64 chars. */
const validProjectId = /^[a-z0-9]+$/.test(projectId);
const validDataset = /^[a-z0-9][a-z0-9_-]{0,63}$/.test(dataset);

export const isSanityConfigured = validProjectId && validDataset;

/** Why Sanity is not used, for a one-line warning; null when configured. */
export const sanityConfigProblem: string | null = !projectId
  ? "NEXT_PUBLIC_SANITY_PROJECT_ID is not set"
  : !validProjectId
    ? `NEXT_PUBLIC_SANITY_PROJECT_ID "${projectId}" is not a valid project ID (lowercase letters and digits only)`
    : !validDataset
      ? `NEXT_PUBLIC_SANITY_DATASET "${dataset}" is not a valid dataset name (lowercase letters, digits, _ and -)`
      : null;
