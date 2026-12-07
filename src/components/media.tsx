"use client";

import Image, { type ImageLoaderProps } from "next/image";
import { useEffect, useRef, useState } from "react";
import { imageUrl, posterUrl, videoUrl, type MediaValue } from "@/lib/cloudinary";

type Props = {
  media: MediaValue;
  alt?: string;
  /** next/image sizes, e.g. "(min-width: 900px) 600px, 100vw". */
  sizes: string;
  priority?: boolean;
  /** Crop images to this aspect ratio (width / height). Videos fill their box with object-fit. */
  aspect?: number;
  className?: string;
};

/** An image or a video from Cloudinary, filling its positioned parent. */
export function Media(props: Props) {
  return props.media.type === "video" ? <MediaVideo {...props} /> : <MediaImage {...props} />;
}

function MediaImage({ media, alt, sizes, priority, aspect, className }: Props) {
  const loader = ({ width }: ImageLoaderProps) => imageUrl(media.url, width, aspect);
  return (
    <Image
      loader={loader}
      src={media.url}
      alt={alt ?? media.alt ?? ""}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      style={{ objectFit: "cover" }}
    />
  );
}

/**
 * Muted looping video. Nothing is downloaded until it scrolls into view; it plays only while
 * visible and pauses off screen. With reduced motion it shows the first frame and the player
 * controls instead of autoplaying.
 */
function MediaVideo({ media, alt, className }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [reduce, setReduce] = useState(false);
  const [poster, setPoster] = useState<string>(() => posterUrl(media.url, 1280));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduce(reduced);
    const w = window.innerWidth < 760 ? 720 : 1280;
    setPoster(posterUrl(media.url, w));
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSrc((s) => s ?? videoUrl(media.url, w));
          if (!reduced) el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [media.url]);

  // Autoplay once the source is attached and the element is on screen.
  useEffect(() => {
    const el = ref.current;
    if (el && src && !reduce) el.play().catch(() => {});
  }, [src, reduce]);

  return (
    <video
      ref={ref}
      className={className}
      src={src ?? undefined}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      controls={reduce}
      aria-label={alt ?? media.alt ?? undefined}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
    />
  );
}
