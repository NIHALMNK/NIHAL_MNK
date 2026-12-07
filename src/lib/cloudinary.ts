/**
 * Cloudinary delivery helpers. Every image and video on the site is stored in Cloudinary and
 * picked in Studio through the Cloudinary Media Library (sanity-plugin-cloudinary), which saves
 * the asset's URL on the document. These helpers add delivery transformations to that URL, so
 * Cloudinary does the resizing, format choice and compression.
 */

export type MediaValue = {
  url: string;
  type: "image" | "video";
  width?: number | null;
  height?: number | null;
  alt?: string | null;
};

type RawAsset = {
  secure_url?: unknown;
  resource_type?: unknown;
  width?: unknown;
  height?: unknown;
  derived?: { secure_url?: unknown }[] | null;
};

/** Turns a stored `media` value ({asset, alt}) into what components need, or null if unusable. */
export function toMedia(raw: unknown): MediaValue | null {
  const v = raw as { asset?: RawAsset | null; alt?: unknown } | null | undefined;
  const a = v?.asset;
  if (!a) return null;
  // A transformation chosen in the Media Library is stored as a derived URL; prefer it.
  const derived = a.derived?.find((d) => typeof d?.secure_url === "string")?.secure_url;
  const url = typeof derived === "string" ? derived : a.secure_url;
  if (typeof url !== "string" || !/^https:\/\/res\.cloudinary\.com\//.test(url)) return null;
  const type = a.resource_type === "video" ? "video" : a.resource_type === "image" ? "image" : null;
  if (!type) return null;
  const num = (n: unknown) => (typeof n === "number" && n > 0 ? n : null);
  return { url, type, width: num(a.width), height: num(a.height), alt: typeof v?.alt === "string" ? v.alt : null };
}

/** Inserts a transformation into a Cloudinary delivery URL, after any the asset already has. */
export function cld(url: string, transform: string): string {
  const i = url.indexOf("/upload/");
  if (i < 0) return url;
  const head = url.slice(0, i + 8);
  const rest = url.slice(i + 8).split("/");
  const version = rest.findIndex((s) => /^v\d+$/.test(s));
  rest.splice(version >= 0 ? version : 0, 0, transform);
  return head + rest.join("/");
}

function withExt(url: string, ext: string): string {
  const [path, query] = url.split("?");
  const last = path.lastIndexOf("/");
  const file = path.slice(last + 1);
  const dot = file.lastIndexOf(".");
  const base = path.slice(0, last + 1) + (dot > 0 ? file.slice(0, dot) : file);
  return `${base}.${ext}${query ? `?${query}` : ""}`;
}

/** Resized image in the best format the browser supports. `aspect` (w/h) crops around the subject. */
export function imageUrl(url: string, width: number, aspect?: number): string {
  const crop = aspect ? `,ar_${aspect.toFixed(4)},c_fill,g_auto` : ",c_limit";
  return cld(url, `f_auto,q_auto,w_${Math.round(width)}${crop}`);
}

/** MP4 (H.264/H.265 chosen by Cloudinary) at most `width` wide. */
export function videoUrl(url: string, width: number): string {
  return withExt(cld(url, `q_auto,vc_auto,w_${Math.round(width)},c_limit`), "mp4");
}

/** First frame of a video as a JPEG, for the poster and share images. */
export function posterUrl(url: string, width: number, aspect?: number): string {
  const crop = aspect ? `,ar_${aspect.toFixed(4)},c_fill,g_auto` : ",c_limit";
  return withExt(cld(url, `so_0,q_auto,w_${Math.round(width)}${crop}`), "jpg");
}

/** A still image URL for any media: the image itself, or a video's first frame. */
export function stillUrl(m: MediaValue, width: number, aspect?: number): string {
  return m.type === "video" ? posterUrl(m.url, width, aspect) : imageUrl(m.url, width, aspect);
}
