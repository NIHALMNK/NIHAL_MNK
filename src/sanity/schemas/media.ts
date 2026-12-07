import { defineField, defineType } from "sanity";
import { mediaKind } from "../../lib/cloudinary";

/**
 * An image or video stored in Cloudinary: paste its link (the asset's URL from the Cloudinary
 * console, e.g. https://res.cloudinary.com/<cloud>/video/upload/v123/name.mp4) plus alt text.
 * Whether it is an image or a video is read from the link.
 */
export const media = defineType({
  name: "media",
  title: "Image or video",
  type: "object",
  fields: [
    defineField({
      name: "url",
      title: "Cloudinary link",
      type: "url",
      description:
        "Paste the image or video link from Cloudinary (it starts with https://res.cloudinary.com/). Upload the file in Cloudinary first, then copy its URL.",
      validation: (r) =>
        r.uri({ scheme: ["https"] }).custom((v?: string) =>
          !v || mediaKind(v) ? true : "Use a Cloudinary image or video link: https://res.cloudinary.com/…/image/upload/… or …/video/upload/…",
        ),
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
    select: { alt: "alt", url: "url" },
    prepare: ({ alt, url }) => {
      const kind = typeof url === "string" ? mediaKind(url) : null;
      return {
        title: alt || (typeof url === "string" ? url.split("/").pop() : "") || "No link yet",
        subtitle: kind === "video" ? "Video" : kind === "image" ? "Image" : undefined,
      };
    },
  },
});
