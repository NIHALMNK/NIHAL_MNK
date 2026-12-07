import Link from "next/link";
import { ProjectTile } from "@/components/project-tile";
import type { Project, SectionHeading } from "@/sanity/types";
import { SectionHead } from "./section-head";

export function Work({ heading, projects }: { heading: SectionHeading; projects: Project[] }) {
  return (
    <section className="sec" id="work" aria-labelledby="work-title">
      <div className="wrap">
        <SectionHead heading={heading} id="work-title" />
        <div className="stack">
          {projects.map((p, i) => (
            <article className="scard" key={p._id} style={{ "--i": i } as React.CSSProperties}>
              <ProjectTile project={p} sizes="(min-width: 900px) 640px, 100vw" />
              <div className="sbody">
                <p className="sk mono">{p.kind}</p>
                <h3>{p.name}</h3>
                <p>{p.description}</p>
                {p.tech.length > 0 && (
                  <ul className="tags mono" aria-label="Built with">
                    {p.tech.map((t) => (
                      <li key={t}>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex flex-wrap gap-x-6">
                  {p.liveUrl && (
                    <a className="visit" href={p.liveUrl} target="_blank" rel="noopener">
                      Visit site<span className="sr-only-text">: {p.name} (opens in a new tab)</span> ↗
                    </a>
                  )}
                  {p.codeUrl && (
                    <a className="visit" href={p.codeUrl} target="_blank" rel="noopener">
                      Code<span className="sr-only-text">: {p.name} source (opens in a new tab)</span> ↗
                    </a>
                  )}
                  <Link className="visit" href={`/projects/${p.slug}`}>
                    Details<span className="sr-only-text">: {p.name}</span> &rarr;
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="all-wrap rv">
          <Link className="btn btn-line" href="/projects">
            View all projects
          </Link>
        </div>
      </div>
    </section>
  );
}
