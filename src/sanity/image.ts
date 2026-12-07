import { createImageUrlBuilder } from "@sanity/image-url";
import { dataset, projectId } from "./env";
import type { SanityImageValue } from "./types";

const builder = createImageUrlBuilder({ projectId: projectId || "unset", dataset });

export function urlFor(source: SanityImageValue) {
  return builder.image(source as Parameters<typeof builder.image>[0]).auto("format");
}

export function hasImage(img?: SanityImageValue | null): img is SanityImageValue {
  return Boolean(img?.asset?._ref || img?.asset?._id);
}
