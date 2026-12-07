import { createClient } from "next-sanity";
import { apiVersion, dataset, isSanityConfigured, projectId } from "./env";

const token = process.env.SANITY_API_READ_TOKEN || undefined;

/** Read client for the site. Server-side only: the token never reaches the browser. */
export const client = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      token,
      // With a token we go to the live API; tag-based revalidation keeps it fresh and cached.
      useCdn: !token,
      perspective: "published",
      timeout: 8000,
    })
  : null;

/**
 * Token-free client for a public dataset. Used when the read token is rejected (for example a
 * token from another Sanity project), so a bad token never hides published content.
 */
export const publicClient =
  isSanityConfigured && token
    ? createClient({ projectId, dataset, apiVersion, useCdn: true, perspective: "published", timeout: 8000 })
    : null;
