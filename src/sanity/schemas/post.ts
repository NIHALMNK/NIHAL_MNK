import { defineArrayMember, defineField, defineType } from "sanity";
import { orderField } from "./fields";

export const post = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "title", maxLength: 96 }, validation: (r) => r.required() }),
    defineField({ name: "date", type: "date", validation: (r) => r.required() }),
    defineField({ name: "readTime", title: "Read time", type: "string", description: "e.g. 5 min" }),
    defineField({ name: "summary", type: "text", rows: 3, validation: (r) => r.required().max(240) }),
    defineField({ name: "tags", type: "array", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
    defineField({
      name: "externalUrl",
      title: "External URL",
      type: "url",
      description: "Use this for posts published elsewhere (Medium, dev.to). Leave empty and write the Body below to publish here.",
    }),
    defineField({
      name: "body",
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "Heading", value: "h2" },
            { title: "Subheading", value: "h3" },
            { title: "Quote", value: "blockquote" },
          ],
        }),
        defineArrayMember({
          type: "object",
          name: "code",
          title: "Code block",
          fields: [
            defineField({ name: "language", type: "string", initialValue: "typescript" }),
            defineField({ name: "code", type: "text", rows: 10 }),
          ],
          preview: { select: { title: "language", subtitle: "code" } },
        }),
        defineArrayMember({ type: "image", options: { hotspot: true }, fields: [defineField({ name: "alt", type: "string" })] }),
      ],
      validation: (r) =>
        r.custom((body, ctx) => {
          const doc = ctx.document as { externalUrl?: string } | undefined;
          if (!doc?.externalUrl && (!Array.isArray(body) || body.length === 0)) {
            return "Add a Body, or an External URL for a post published elsewhere.";
          }
          return true;
        }),
    }),
    { ...orderField, description: "Only used to sort posts in Studio. The site lists posts newest first." },
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: {
    select: { title: "title", date: "date", external: "externalUrl" },
    prepare: ({ title, date, external }) => ({ title, subtitle: `${date ?? "No date"}${external ? " · external link" : ""}` }),
  },
});
