import { defineArrayMember, defineField, defineType } from "sanity";
import { byOrder, orderField } from "./fields";

export const skillGroup = defineType({
  name: "skillGroup",
  title: "Skill group",
  type: "document",
  fields: [
    defineField({ name: "name", title: "Group name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "chips", type: "array", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
    orderField,
  ],
  orderings: byOrder,
  preview: {
    select: { title: "name", chips: "chips" },
    prepare: ({ title, chips }) => ({ title, subtitle: Array.isArray(chips) ? chips.join(", ") : "" }),
  },
});

export const achievement = defineType({
  name: "achievement",
  title: "Achievement",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "issuer", type: "string", validation: (r) => r.required() }),
    defineField({ name: "date", type: "string", description: "As it should read, e.g. Nov 2025 or 2024." }),
    defineField({ name: "description", type: "text", rows: 2 }),
    defineField({ name: "certificateUrl", title: "Certificate URL", type: "url" }),
    orderField,
  ],
  orderings: byOrder,
  preview: { select: { title: "title", subtitle: "issuer" } },
});

export const education = defineType({
  name: "education",
  title: "Education",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "institution", type: "string" }),
    defineField({ name: "years", type: "string", description: "e.g. 2023 to 2024" }),
    orderField,
  ],
  orderings: byOrder,
  preview: { select: { title: "title", subtitle: "institution" } },
});
