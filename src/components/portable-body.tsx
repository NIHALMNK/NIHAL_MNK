import { PortableText, type PortableTextBlock, type PortableTextComponents } from "next-sanity";
import { SanityImage } from "./sanity-image";
import type { SanityImageValue } from "@/sanity/types";

const components: PortableTextComponents = {
  types: {
    code: ({ value }: { value: { code?: string; language?: string } }) => (
      <pre data-language={value.language}>
        <code>{value.code}</code>
      </pre>
    ),
    image: ({ value }: { value: SanityImageValue }) => (
      <figure className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-line">
        <SanityImage image={value} sizes="(min-width: 760px) 700px, 100vw" aspect={16 / 9} />
      </figure>
    ),
  },
  marks: {
    link: ({ children, value }) => {
      const href = (value as { href?: string })?.href || "#";
      const external = /^https?:\/\//.test(href);
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
          {children}
        </a>
      );
    },
  },
};

export function PortableBody({ value }: { value: PortableTextBlock[] }) {
  return (
    <div className="prose-body">
      <PortableText value={value} components={components} />
    </div>
  );
}
