/**
 * Writes the content in src/content/seed.ts to Sanity.
 *
 *   npm run seed              create or update every seeded document, delete retired starter documents
 *   npm run seed -- --dry-run print what would be written and deleted, without touching Sanity
 *   npm run seed -- --clean   also delete every other document of the site's content types,
 *                             e.g. leftovers from an earlier portfolio, plus stale drafts of seeded
 *                             documents. Combine with --dry-run to list them first.
 *
 * Idempotent: every document has a fixed _id, so running it again updates the same documents and
 * never creates duplicates. It DOES overwrite Studio edits to the fields it writes (text, links,
 * tags); fields it does not write, such as images and videos added from Cloudinary, are kept.
 * Documents you created yourself in Studio are not touched (unless you pass --clean).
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
    retiredIds,
  } = await import("../src/content/seed");

  // Imported after dotenv has loaded .env.local, so it sees the same values as the site.
  const { projectId, dataset, apiVersion, sanityConfigProblem } = await import("../src/sanity/env");
  const token = process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN;
  const dryRun = process.argv.includes("--dry-run");
  const clean = process.argv.includes("--clean");

  if ((!dryRun || clean) && (sanityConfigProblem || !token)) {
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

  type Doc = SanityDocumentStub & { _id: string };
  const docs: Doc[] = [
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
    ...seedProjects.map(({ slug: s, media: _m, gallery: _g, ...p }, i) => ({ ...p, _type: "project", slug: slug(s), order: order(i) })),
    ...seedExperience.map((e, i) => ({ ...e, _type: "experience", order: order(i) })),
    ...seedStats.map((s, i) => ({ ...s, _type: "stat", order: order(i) })),
    ...seedSkills.map((s, i) => ({ ...s, _type: "skillGroup", order: order(i) })),
    ...seedAchievements.map((a, i) => ({ ...a, _type: "achievement", order: order(i) })),
    ...seedEducation.map((e, i) => ({ ...e, _type: "education", order: order(i) })),
    ...seedPosts.map(({ slug: s, ...p }, i) => ({ ...p, _type: "post", slug: slug(s), order: order(i) })),
  ]
    .map((d) => JSON.parse(JSON.stringify(d)) as Doc) // drops undefined keys
    .map((d) => {
      // Sanity stores "no value" as an absent field, not null.
      for (const [k, v] of Object.entries(d)) if (v === null) delete (d as Record<string, unknown>)[k];
      return d;
    });

  const ids = new Set(docs.map((d) => d._id));
  if (ids.size !== docs.length) throw new Error("Duplicate _id in src/content/seed.ts");
  const toDelete = retiredIds.filter((id) => !ids.has(id));

  const counts = docs.reduce<Record<string, number>>((acc, d) => ((acc[d._type] = (acc[d._type] ?? 0) + 1), acc), {});
  const summary = Object.entries(counts)
    .map(([t, n]) => `  ${t.padEnd(12)} ${n}`)
    .join("\n");

  const client = !sanityConfigProblem && token ? createClient({ projectId, dataset, token, apiVersion, useCdn: false }) : null;

  // With --clean: every other document of these types (and drafts), not just the known retired IDs.
  let extra: { _id: string; _type: string; label?: string }[] = [];
  if (clean && client) {
    const types = [...new Set(docs.map((d) => d._type))];
    const keep = [...ids];
    const keepDrafts = keep.map((id) => `drafts.${id}`);
    try {
      extra = await client.fetch(
        `*[_type in $types && !(_id in $keep) && !(_id in $keepDrafts) && !(_id in $toDelete)]{_id, _type, "label": coalesce(name, title, role, label, heading, _id)}`,
        { types, keep, keepDrafts, toDelete },
      );
      // Stale drafts of seeded documents would hide the new published version in Studio.
      const drafts: { _id: string; _type: string }[] = await client.fetch(`*[_id in $keepDrafts]{_id, _type}`, { keepDrafts });
      extra = [...extra, ...drafts.map((d) => ({ ...d, label: "stale draft" }))];
    } catch (err) {
      console.error(`Cannot read the dataset: ${explain(err, dataset)}`);
      process.exit(1);
    }
  }
  const extraSummary = extra.map((d) => `  ${d._type.padEnd(12)} ${d._id}  (${d.label ?? ""})`).join("\n");

  if (dryRun) {
    if (process.argv.includes("--verbose")) {
      console.log(JSON.stringify(docs.map((d) => ({ ...d, body: d.body ? `[${d.body.length} blocks]` : undefined })), null, 2));
    }
    console.log(`Would create or update ${docs.length} documents:\n${summary}`);
    console.log(`Would delete (if present) ${toDelete.length} retired starter documents: ${toDelete.join(", ")}`);
    if (clean) console.log(`--clean would also delete ${extra.length} other documents:\n${extraSummary || "  (none)"}`);
    return;
  }
  if (!client) return; // unreachable: checked above

  // Fail early with a clear reason instead of a long stack trace.
  try {
    await client.fetch("count(*[_type == $t])", { t: "siteSettings" });
  } catch (err) {
    console.error(`Cannot seed: ${explain(err, dataset)}`);
    process.exit(1);
  }

  const tx = client.transaction();
  // Create if missing, then set only the seeded fields, so media added in Studio is kept.
  for (const { _id, _type, ...fields } of docs) {
    tx.createIfNotExists({ _id, _type });
    tx.patch(_id, (p) => p.set(fields));
  }
  // Retired starter documents, and any unpublished drafts of them.
  for (const id of toDelete) tx.delete(id).delete(`drafts.${id}`);
  for (const d of extra) tx.delete(d._id);
  try {
    await tx.commit({ visibility: "async" });
  } catch (err) {
    console.error(`Seeding failed: ${explain(err, dataset)}`);
    process.exit(1);
  }

  console.log(`Created or updated ${docs.length} documents in ${projectId}/${dataset}:\n${summary}`);
  console.log(`Deleted retired starter documents (where present): ${toDelete.length}`);
  if (clean) console.log(`Deleted other documents (--clean): ${extra.length}`);
  console.log("Next: open /studio, add your photo and project images or videos (from Cloudinary).");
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
