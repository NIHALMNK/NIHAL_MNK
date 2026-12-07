/**
 * Fills a Sanity dataset with the content from the reference prototype (src/content/seed.ts).
 *
 *   npm run seed            create documents that don't exist yet (safe to re-run; never touches your edits)
 *   npm run seed -- --force overwrite the seeded documents with the original content
 *   npm run seed -- --dry-run print what would be written, without touching Sanity
 *
 * Needs NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET and a token with write access
 * (SANITY_API_WRITE_TOKEN, or SANITY_API_READ_TOKEN if that one is an Editor token) in .env.local.
 */
import { config } from "dotenv";
import { createClient, type SanityDocumentStub } from "@sanity/client";

config({ path: ".env.local" });
config();

async function main() {
  const {
    seedAchievements,
    seedEducation,
    seedExperience,
    seedPosts,
    seedProjects,
    seedServices,
    seedSettings,
    seedSkills,
    seedStats,
  } = await import("../src/content/seed");

  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
  const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN;
  const force = process.argv.includes("--force");
  const dryRun = process.argv.includes("--dry-run");

  if (!dryRun && (!projectId || !token)) {
    console.error(
      "Missing NEXT_PUBLIC_SANITY_PROJECT_ID or a write token.\n" +
        "Add them to .env.local (see README, 'Set up Sanity') and run again.",
    );
    process.exit(1);
  }

  const order = (i: number) => (i + 1) * 10;
  const slug = (current: string) => ({ _type: "slug", current });
  const key = (prefix: string, i: number) => `${prefix}${i}`;

  const docs: SanityDocumentStub[] = [
    {
      _id: "siteSettings",
      _type: "siteSettings",
      ...seedSettings,
      socials: seedSettings.socials.map((s, i) => ({ _key: key("social", i), _type: "socialLink", ...s })),
      processSteps: seedSettings.processSteps.map((s, i) => ({ _key: key("step", i), _type: "processStep", ...s })),
      photo: undefined, // TODO(nihal): upload in Studio
      seo: { ...seedSettings.seo, ogImage: undefined },
    },
    ...seedServices.map((s, i) => ({ ...s, _type: "service", order: order(i) })),
    ...seedProjects.map(({ slug: s, screenshot: _s, ...p }, i) => ({ ...p, _type: "project", slug: slug(s), order: order(i) })),
    ...seedExperience.map((e, i) => ({ ...e, _type: "experience", order: order(i) })),
    ...seedStats.map((s, i) => ({ ...s, _type: "stat", order: order(i) })),
    ...seedSkills.map((s, i) => ({ ...s, _type: "skillGroup", order: order(i) })),
    ...seedAchievements.map((a, i) => ({ ...a, _type: "achievement", order: order(i) })),
    ...seedEducation.map((e, i) => ({ ...e, _type: "education", order: order(i) })),
    ...seedPosts.map(({ slug: s, ...p }) => ({ ...p, _type: "post", slug: slug(s) })),
  ].map((d) => JSON.parse(JSON.stringify(d))); // drop undefined/null-only keys cleanly

  if (dryRun) {
    console.log(JSON.stringify(docs.map((d) => ({ ...d, body: d.body ? `[${d.body.length} blocks]` : undefined })), null, 2));
    console.log(`Dry run: ${docs.length} documents.`);
    return;
  }

  const client = createClient({ projectId, dataset, token, apiVersion: "2025-10-01", useCdn: false });
  const tx = client.transaction();
  for (const doc of docs) {
    for (const [k, v] of Object.entries(doc)) if (v === null) delete (doc as Record<string, unknown>)[k];
    if (force) tx.createOrReplace(doc as SanityDocumentStub & { _id: string });
    else tx.createIfNotExists(doc as SanityDocumentStub & { _id: string });
  }
  await tx.commit({ visibility: "async" });

  console.log(`${force ? "Wrote" : "Ensured"} ${docs.length} documents in ${projectId}/${dataset}.`);
  console.log("Next: open /studio, upload your photo and project screenshots, and confirm the WhatsApp number.");
  console.log("Stats are seeded as not verified and stay hidden until you tick Verified on each one.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
