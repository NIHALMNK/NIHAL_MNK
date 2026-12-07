import type { Metadata } from "next";
import { Background } from "@/components/site/background";
import { Cursor } from "@/components/site/cursor";
import { Motion } from "@/components/site/motion";
import { Nav } from "@/components/site/nav";
import { siteUrl } from "@/lib/site";
import { getSettings } from "@/sanity/fetch";
import { imageUrl } from "@/lib/cloudinary";

/** Safety net: pages re-check Sanity at most once a minute, even without the publish webhook. */
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const ogImage = s.seo.ogImage
    ? { url: imageUrl(s.seo.ogImage.url, 1200, 1200 / 630), width: 1200, height: 630, alt: s.seo.ogImage.alt || s.seo.title }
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
