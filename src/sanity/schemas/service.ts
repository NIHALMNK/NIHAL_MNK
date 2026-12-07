import { defineField, defineType } from "sanity";
import { byOrder, orderField } from "./fields";

export const service = defineType({
  name: "service",
  title: "Service",
  type: "document",
  description: 'Every service shows a "Get a quote" button. There is deliberately no price field.',
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "description", type: "text", rows: 3, validation: (r) => r.required().max(260) }),
    orderField,
  ],
  orderings: byOrder,
  preview: {
    select: { title: "title", description: "description", order: "order" },
    prepare: ({ title, description, order }) => ({ title, subtitle: `${order != null ? `#${order} · ` : ""}${description ?? ""}` }),
  },
});
