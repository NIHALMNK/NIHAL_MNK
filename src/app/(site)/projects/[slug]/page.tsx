import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectTile } from "@/components/project-tile";
import { Footer } from "@/components/site/footer";
import { Media } from "@/components/media";
import { stillUrl } from "@/lib/cloudinary";
import { jsonLd, siteUrl } from "@/lib/site";
import { getProject, getSettings, getSlugs } from "@/sanity/fetch";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { projects } = await getSlugs();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProject(slug);
  if (!p) return {};
  const title = `${p.name}: ${p.kind}`;
  const images = p.media ? [{ url: stillUrl(p.media, 1200, 1200 / 630), width: 1200, height: 630, alt: p.media.alt || p.name }] : undefined;
  return {
    title,
    description: p.description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: { type: "article", url: `/projects/${p.slug}`, title, description: p.description, ...(images ? { images } : {}) },
    twitter: { card: "summary_large_image", title, description: p.description, ...(images ? { images: images.map((i) => i.url) } : {}) },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [settings, p] = await Promise.all([getSettings(), getProject(slug)]);
  if (!p) notFound();
  const url = `${siteUrl}/projects/${p.slug}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        name: p.name,
        headline: `${p.name}: ${p.kind}`,
        description: p.description,
        url,
        ...(p.media ? { image: stillUrl(p.media, 1200) } : {}),
        keywords: p.tech.join(", "),
        creator: { "@type": "Person", "@id": `${siteUrl}/#person`, name: settings.name },
        ...(p.liveUrl ? { sameAs: [p.liveUrl, ...(p.codeUrl ? [p.codeUrl] : [])] } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Projects", item: `${siteUrl}/projects` },
          { "@type": "ListItem", position: 3, name: p.name, item: url },
        ],
      },
    ],
  };
  return (
    <div className="wrap pt-8 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <Link className="visit mono" href="/projects">
        &larr; All projects
      </Link>
      <article className="mt-8 grid gap-10 md:grid-cols-[1.15fr_1fr] md:items-center">
        <ProjectTile project={p} sizes="(min-width: 768px) 700px, 100vw" priority />
        <div className="flex flex-col gap-4">
          <p className="mono text-accent">{p.kind}</p>
          <h1 className="h2">{p.name}</h1>
          <p className="max-w-[520px] text-muted">{p.description}</p>
          {p.tech.length > 0 && (
            <ul className="tags mono" aria-label="Built with">
              {p.tech.map((t) => (
                <li key={t}>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          )}
          {p.highlights.length > 0 && (
            <ul className="xp-list max-w-[560px]">
              {p.highlights.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          )}
          <div className="cta-row mt-2">
            {p.liveUrl && (
              <a className="btn btn-solid" href={p.liveUrl} target="_blank" rel="noopener">
                Visit site ↗
              </a>
            )}
            {p.codeUrl && (
              <a className="btn btn-line" href={p.codeUrl} target="_blank" rel="noopener">
                View code ↗
              </a>
            )}
            <Link className="btn btn-line" href="/#contact">
              Start a project
            </Link>
          </div>
        </div>
      </article>
      {p.gallery.length > 0 && (
        <section className="mt-16" aria-label={`${p.name} gallery`}>
          <ul className="grid gap-6 md:grid-cols-2">
            {p.gallery.map((m, i) => (
              <li key={i} className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-surface">
                <Media media={m} alt={m.alt || `${p.name}, image ${i + 1}`} sizes="(min-width: 768px) 640px, 100vw" aspect={16 / 10} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <Footer settings={settings} />
    </div>
  );
}
