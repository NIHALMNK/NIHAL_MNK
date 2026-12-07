import { defineArrayMember, defineField, defineType } from "sanity";
import { byOrder, imageWithAlt, orderField } from "./fields";

const HEX = /^#[0-9a-fA-F]{6}$/;

export const project = defineType({
  name: "project",
  title: "Project",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "slug", type: "slug", options: { source: "name", maxLength: 80 }, validation: (r) => r.required() }),
    defineField({ name: "kind", title: "Kind", type: "string", description: "Short label, e.g. Brand site, E-commerce.", validation: (r) => r.required() }),
    defineField({ name: "description", type: "text", rows: 3, validation: (r) => r.required().max(320) }),
    defineField({ name: "tech", title: "Tech tags", type: "array", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" } }),
    defineField({ name: "liveUrl", title: "Live URL", type: "url" }),
    defineField({ name: "codeUrl", title: "Code URL", type: "url", description: "Public repository, e.g. on GitHub." }),
    defineField({
      name: "highlights",
      title: "Highlights",
      type: "array",
      description: "Short points shown on the project page.",
      of: [defineArrayMember({ type: "string" })],
    }),
    imageWithAlt("screenshot", "Screenshot", "16:10 works best, at least 1600 px wide. Without one, the gradient below is shown."),
    defineField({ name: "gradientFrom", title: "Fallback gradient: from", type: "string", initialValue: "#102A5C", validation: (r) => r.regex(HEX, { name: "hex colour like #102A5C" }) }),
    defineField({ name: "gradientTo", title: "Fallback gradient: to", type: "string", initialValue: "#4FB5FF", validation: (r) => r.regex(HEX, { name: "hex colour like #102A5C" }) }),
    defineField({ name: "featured", title: "Featured on home page", type: "boolean", initialValue: false }),
    orderField,
  ],
  orderings: byOrder,
  preview: {
    select: { title: "name", kind: "kind", media: "screenshot", featured: "featured", order: "order", live: "liveUrl" },
    prepare: ({ title, kind, media, featured, order, live }) => ({
      title,
      subtitle: [order != null ? `#${order}` : null, kind, featured ? "on home" : "projects page only", live ? null : "no live URL"]
        .filter(Boolean)
        .join(" · "),
      media,
    }),
  },
});
