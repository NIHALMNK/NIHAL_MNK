import type { Metadata } from "next";
import { Background } from "@/components/site/background";
import { Cursor } from "@/components/site/cursor";
import { Motion } from "@/components/site/motion";
import { Nav } from "@/components/site/nav";
import { Tracking } from "@/components/site/tracking";
import { siteUrl } from "@/lib/site";
import { getSettings } from "@/sanity/fetch";
import { imageUrl } from "@/lib/cloudinary";

/** Safety net: pages re-check Sanity at most once a minute, even without the publish webhook. */
export const revalidate = 60;

/** Search Console and Meta Business domain verification codes, from the environment (see README). */
function verification(): Metadata["verification"] {
  const clean = (v?: string) => (v ?? "").trim().replace(/[^A-Za-z0-9_-]/g, "") || undefined;
  const google = clean(process.env.GOOGLE_SITE_VERIFICATION);
  const meta = clean(process.env.META_DOMAIN_VERIFICATION);
  return { google, other: meta ? { "facebook-domain-verification": meta } : undefined };
}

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
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    verification: verification(),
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
      <Tracking />
    </>
  );
}
