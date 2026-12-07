import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectTile } from "@/components/project-tile";
import { Footer } from "@/components/site/footer";
import { Media } from "@/components/media";
import { stillUrl } from "@/lib/cloudinary";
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
  return {
    title: `${p.name}: ${p.kind}`,
    description: p.description,
    alternates: { canonical: `/projects/${p.slug}` },
    openGraph: p.media
      ? { images: [{ url: stillUrl(p.media, 1200, 1200 / 630), width: 1200, height: 630 }] }
      : undefined,
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const [settings, p] = await Promise.all([getSettings(), getProject(slug)]);
  if (!p) notFound();
  return (
    <div className="wrap pt-8 pb-10">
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
