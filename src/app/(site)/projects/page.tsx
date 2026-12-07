import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/site/footer";
import { getProjects, getSettings } from "@/sanity/fetch";

export const metadata: Metadata = {
  title: "Projects by a web developer in Dubai",
  description:
    "Websites and web apps built by Mohammed Nihal K, web developer in Dubai: brand sites, e-commerce, marketplaces and real-time apps.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const [settings, projects] = await Promise.all([getSettings(), getProjects()]);
  const h = settings.sections.projects;
  return (
    <div className="wrap min-h-[80vh] pt-8 pb-10">
      <Link className="visit mono" href="/#work">
        &larr; Back to home
      </Link>
      <div className="sec-h mt-8 rv">
        <p className="mono">{h.label}</p>
        <h1 className="h2">{h.title}</h1>
      </div>
      <div>
        {projects.map((p) => (
          <article className="prow rv" key={p._id}>
            <h2>
              <Link href={`/projects/${p.slug}`} className="hover:text-accent">
                {p.name}
              </Link>
            </h2>
            <p className="t mono">{p.kind}</p>
            <p className="st">{p.tech.join(", ")}</p>
            {p.liveUrl ? (
              <a className="visit" href={p.liveUrl} target="_blank" rel="noopener">
                Visit site<span className="sr-only-text">: {p.name} (opens in a new tab)</span> ↗
              </a>
            ) : (
              <span />
            )}
          </article>
        ))}
      </div>
      <Footer settings={settings} />
    </div>
  );
}
