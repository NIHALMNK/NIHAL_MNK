import { defineField } from "sanity";

export const orderField = defineField({
  name: "order",
  title: "Order",
  type: "number",
  description: "Lower numbers show first. Leave gaps (10, 20, 30) so you can slot things in later.",
  initialValue: 100,
});

export const imageWithAlt = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: "image",
    description,
    options: { hotspot: true },
    fields: [
      defineField({
        name: "alt",
        title: "Alt text",
        type: "string",
        description: "Describe the image for screen readers and Google.",
        validation: (r) => r.max(160),
      }),
    ],
  });

export const byOrder = [
  { title: "Order", name: "orderAsc", by: [{ field: "order", direction: "asc" as const }] },
];
