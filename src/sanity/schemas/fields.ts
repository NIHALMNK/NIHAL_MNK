import { defineField } from "sanity";

export const orderField = defineField({
  name: "order",
  title: "Order",
  type: "number",
  description: "Lower numbers show first. Leave gaps (10, 20, 30) so you can slot things in later.",
  initialValue: 100,
});

/** A Cloudinary image or video field (see ./media.ts). `imageOnly` rejects videos. */
export const mediaField = (name: string, title: string, description?: string, imageOnly = false) =>
  defineField({
    name,
    title,
    type: "media",
    description,
    validation: imageOnly
      ? (r) =>
          r.custom((v: { asset?: { resource_type?: string } } | undefined) =>
            !v?.asset || v.asset.resource_type === "image" ? true : "Choose an image here, not a video.",
          )
      : undefined,
  });

export const byOrder = [
  { title: "Order", name: "orderAsc", by: [{ field: "order", direction: "asc" as const }] },
];
