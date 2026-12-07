"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { apiVersion, dataset, projectId } from "./src/sanity/env";
import { schemaTypes, SINGLETONS } from "./src/sanity/schemas";

const singletonTypes = new Set<string>(Object.keys(SINGLETONS));

export default defineConfig({
  basePath: "/studio",
  name: "mnk-portfolio",
  title: "MNK. Portfolio",
  projectId: projectId || "missing-project-id",
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            S.listItem()
              .title("Site settings")
              .id("siteSettings")
              .child(S.document().schemaType("siteSettings").documentId(SINGLETONS.siteSettings).title("Site settings")),
            S.divider(),
            S.documentTypeListItem("project").title("Projects"),
            S.documentTypeListItem("service").title("Services"),
            S.documentTypeListItem("skillGroup").title("Skills"),
            S.divider(),
            S.documentTypeListItem("experience").title("Experience"),
            S.documentTypeListItem("stat").title("Experience stats"),
            S.documentTypeListItem("education").title("Education"),
            S.documentTypeListItem("achievement").title("Achievements"),
            S.divider(),
            S.documentTypeListItem("post").title("Blog posts"),
          ]),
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
