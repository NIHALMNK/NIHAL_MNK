"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { urlFor } from "@/sanity/image";
import type { SanityImageValue } from "@/sanity/types";

type Props = {
  image: SanityImageValue;
  alt?: string;
  sizes: string;
  priority?: boolean;
  /** Crop to this aspect ratio (width / height) using the hotspot. */
  aspect?: number;
  className?: string;
};

/**
 * next/image backed by Sanity's image pipeline: Sanity does the resizing, cropping
 * (respecting the hotspot) and format negotiation, so Vercel does no image work.
 */
export function SanityImage({ image, alt, sizes, priority, aspect, className }: Props) {
  const loader = ({ width, quality }: ImageLoaderProps) => {
    let b = urlFor(image).width(width).quality(quality || 75).fit("crop");
    if (aspect) b = b.height(Math.round(width / aspect));
    return b.url();
  };
  return (
    <Image
      loader={loader}
      src={urlFor(image).width(1200).url()}
      alt={alt ?? image.alt ?? ""}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      placeholder={image.lqip ? "blur" : "empty"}
      blurDataURL={image.lqip ?? undefined}
    />
  );
}
