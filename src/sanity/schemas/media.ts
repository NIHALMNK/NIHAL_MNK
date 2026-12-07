import { defineField, defineType } from "sanity";

/**
 * An image or video stored in Cloudinary, plus alt text. The asset is picked or uploaded through
 * the Cloudinary Media Library inside Studio (sanity-plugin-cloudinary).
 */
export const media = defineType({
  name: "media",
  title: "Image or video",
  type: "object",
  fields: [
    defineField({
      name: "asset",
      title: "Cloudinary asset",
      type: "cloudinary.asset",
      description: "Pick or upload an image or a video in Cloudinary.",
    }),
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describe it for screen readers and Google.",
      validation: (r) => r.max(160),
    }),
  ],
  preview: {
    select: { alt: "alt", type: "asset.resource_type", id: "asset.public_id" },
    prepare: ({ alt, type, id }) => ({
      title: alt || id || "No asset yet",
      subtitle: type === "video" ? "Video" : type === "image" ? "Image" : undefined,
    }),
  },
});
