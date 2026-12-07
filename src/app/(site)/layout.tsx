import type { Metadata } from "next";
import { Background } from "@/components/site/background";
import { Cursor } from "@/components/site/cursor";
import { Motion } from "@/components/site/motion";
import { Nav } from "@/components/site/nav";
import { siteUrl } from "@/lib/site";
import { getSettings } from "@/sanity/fetch";
import { hasImage, urlFor } from "@/sanity/image";

/** Safety net: even if a build ran while Sanity was unreachable, pages refresh hourly. */
export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const ogImage = hasImage(s.seo.ogImage)
    ? { url: urlFor(s.seo.ogImage).width(1200).height(630).fit("crop").url(), width: 1200, height: 630, alt: s.seo.ogImage.alt || s.seo.title }
    : { url: "/og", width: 1200, height: 630, alt: s.seo.title };
  return {
    title: { default: s.seo.title, template: `%s | ${s.name}` },
    description: s.seo.description,
    keywords: s.seo.keywords,
    applicationName: `${s.logoText}.`,
    authors: [{ name: s.name, url: siteUrl }],
    creator: s.name,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "en_AE",
      url: siteUrl,
      siteName: s.name,
      title: s.seo.title,
      description: s.seo.description,
      images: [ogImage],
    },
    twitter: { card: "summary_large_image", title: s.seo.title, description: s.seo.description, images: [ogImage.url] },
    robots: { index: true, follow: true },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Background />
      <Cursor />
      <Nav settings={settings} />
      <main id="main" className="relative z-[1]">
        {children}
      </main>
      <Motion />
    </>
  );
}
