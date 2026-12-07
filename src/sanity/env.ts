export const projectId = (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "").trim();
export const dataset = (process.env.NEXT_PUBLIC_SANITY_DATASET || "production").trim();
export const apiVersion = "2025-10-01";

export const isSanityConfigured = Boolean(projectId && /^[a-z0-9-]+$/.test(projectId));
