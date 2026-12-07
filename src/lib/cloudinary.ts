/**
 * Cloudinary delivery helpers. Every image and video on the site is stored in Cloudinary; in
 * Studio you paste the asset's link (https://res.cloudinary.com/<cloud>/image|video/upload/...).
 * These helpers add delivery transformations to that link, so Cloudinary does the resizing,
 * format choice and compression.
 */

export type MediaValue = {
  url: string;
  type: "image" | "video";
  alt?: string | null;
};

const CLD = /^https?:\/\/res\.cloudinary\.com\/[^/]+\/(image|video)\/upload\/\S+$/;

/** "image" or "video" for a Cloudinary delivery link, or null if it is not one. */
export function mediaKind(url: string): "image" | "video" | null {
  const m = CLD.exec(url.trim());
  return m ? (m[1] as "image" | "video") : null;
}

/** Turns a stored `media` value ({url, alt}) into what components need, or null if unusable. */
export function toMedia(raw: unknown): MediaValue | null {
  const v = raw as { url?: unknown; alt?: unknown } | null | undefined;
  if (typeof v?.url !== "string") return null;
  const type = mediaKind(v.url);
  if (!type) return null;
  const url = v.url.trim().replace(/^http:/, "https:");
  return { url, type, alt: typeof v.alt === "string" ? v.alt : null };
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
