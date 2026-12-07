import { config } from "dotenv";
import { defineCliConfig } from "sanity/cli";

// The Sanity CLI does not read .env.local itself; load it so it targets the same dataset as the site.
config({ path: ".env.local", quiet: true });
config({ quiet: true });

const clean = (v: string | undefined) => (v ?? "").trim().replace(/^["']|["']$/g, "").trim();

export default defineCliConfig({
  api: {
    projectId: clean(process.env.NEXT_PUBLIC_SANITY_PROJECT_ID),
    dataset: clean(process.env.NEXT_PUBLIC_SANITY_DATASET) || "production",
  },
});
