"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { cloudinarySchemaPlugin } from "sanity-plugin-cloudinary";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes, SINGLETONS } from "./src/sanity/schemas";

const singletonTypes = new Set<string>(Object.keys(SINGLETONS));

type Ordering = { field: string; direction: "asc" | "desc" }[];
const BY_ORDER: Ordering = [{ field: "order", direction: "asc" }, { field: "_createdAt", direction: "asc" }];
const BY_DATE: Ordering = [{ field: "date", direction: "desc" }];

export default defineConfig({
  basePath: "/studio",
  name: "mnk-portfolio",
  title: "MNK. Portfolio",
  projectId: projectId || "missing-project-id",
  dataset,
  plugins: [
    // Adds the cloudinary.asset type and the Media Library picker. The cloud name and API key
    // are entered once in Studio (the plugin stores them privately in the dataset).
    cloudinarySchemaPlugin(),
    structureTool({
      structure: (S) => {
        // Each content type is its own list, sorted the same way the site shows it.
        const list = (type: string, title: string, ordering: Ordering = BY_ORDER) =>
          S.listItem()
            .title(title)
            .schemaType(type)
            .child(S.documentTypeList(type).title(title).defaultOrdering(ordering));
        return S.list()
          .title("Content")
          .items([
            S.listItem()
              .title("Site settings")
              .id("siteSettings")
              .child(S.document().schemaType("siteSettings").documentId(SINGLETONS.siteSettings).title("Site settings")),
            S.divider(),
            list("project", "Projects"),
            list("service", "Services"),
            list("skillGroup", "Skills"),
            S.divider(),
            list("experience", "Experience"),
            list("stat", "Experience stats"),
            list("education", "Education"),
            list("achievement", "Achievements"),
            S.divider(),
            list("post", "Blog posts", BY_DATE),
          ]);
      },
    }),
    visionTool({ defaultApiVersion: apiVersion }),
  ],
  schema: {
    types: schemaTypes,
    // Site settings is a single document: hide it from "Create new".
    templates: (templates) => templates.filter(({ schemaType }) => !singletonTypes.has(schemaType)),
  },
  document: {
    actions: (input, context) =>
      singletonTypes.has(context.schemaType)
        ? input.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : input,
  },
});
