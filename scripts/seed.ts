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

config({ path: ".env.local", quiet: true });
config({ quiet: true });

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

  // Imported after dotenv has loaded .env.local, so it sees the same values as the site.
  const { projectId, dataset, apiVersion, sanityConfigProblem } = await import("../src/sanity/env");
  const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN;
  const force = process.argv.includes("--force");
  const dryRun = process.argv.includes("--dry-run");

  if (!dryRun && (sanityConfigProblem || !token)) {
    console.error(
      `Cannot seed: ${sanityConfigProblem ?? "no SANITY_API_WRITE_TOKEN (or Editor SANITY_API_READ_TOKEN) in .env.local"}.\n` +
        "See README, 'Set up Sanity'.",
    );
    process.exit(1);
  }
  console.log(`Target: project ${projectId || "(unset)"}, dataset "${dataset}"${dryRun ? " (dry run)" : ""}`);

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

  const client = createClient({ projectId, dataset, token, apiVersion, useCdn: false });

  // Fail early with a clear reason instead of a long stack trace.
  try {
    await client.fetch("count(*[_type == $t])", { t: "siteSettings" });
  } catch (err) {
    console.error(`Cannot seed: ${explain(err, dataset)}`);
    process.exit(1);
  }

  const tx = client.transaction();
  for (const doc of docs) {
    for (const [k, v] of Object.entries(doc)) if (v === null) delete (doc as Record<string, unknown>)[k];
    if (force) tx.createOrReplace(doc as SanityDocumentStub & { _id: string });
    else tx.createIfNotExists(doc as SanityDocumentStub & { _id: string });
  }
  try {
    await tx.commit({ visibility: "async" });
  } catch (err) {
    console.error(`Seeding failed: ${explain(err, dataset)}`);
    process.exit(1);
  }

  console.log(`${force ? "Wrote" : "Ensured"} ${docs.length} documents in ${projectId}/${dataset}.`);
  console.log("Next: open /studio, upload your photo and project screenshots, and confirm the WhatsApp number.");
  console.log("Stats are seeded as not verified and stay hidden until you tick Verified on each one.");
}

function explain(err: unknown, dataset: string): string {
  const e = err as { statusCode?: number; message?: string; response?: { body?: { error?: { description?: string } } } };
  const msg = e?.response?.body?.error?.description || e?.message || String(err);
  if (/dataset.*not found/i.test(msg) || e?.statusCode === 404)
    return `dataset "${dataset}" does not exist in this project. Create it at sanity.io/manage > Datasets, or fix NEXT_PUBLIC_SANITY_DATASET.`;
  if (e?.statusCode === 401) return "the token is invalid or was deleted. Create a new one at sanity.io/manage > API > Tokens.";
  if (e?.statusCode === 403 || /permission|insufficient/i.test(msg))
    return "the token cannot write. Use a token with the Editor role (SANITY_API_WRITE_TOKEN).";
  if (/ENOTFOUND|ECONNREFUSED|fetch failed|network/i.test(msg)) return "could not reach Sanity (network or firewall).";
  return msg.split("\n")[0];
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
