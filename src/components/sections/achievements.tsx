import type { Achievement, SectionHeading } from "@/sanity/types";
import { SectionHead } from "./section-head";

export function Achievements({ heading, items }: { heading: SectionHeading; items: Achievement[] }) {
  if (!items.length) return null;
  return (
    <section className="sec" id="achievements" aria-labelledby="achievements-title">
      <div className="wrap">
        <SectionHead heading={heading} id="achievements-title" />
        <div className="ach-grid">
          {items.map((a) => (
            <article className="ach rv" key={a._id}>
              <p className="yr mono">{a.date}</p>
              <h3>{a.title}</h3>
              <p className="iss">{a.issuer}</p>
              {a.description && <p>{a.description}</p>}
              {a.credentialId && <p className="cred mono">Credential ID {a.credentialId}</p>}
              {a.certificateUrl && (
                <a className="visit" href={a.certificateUrl} target="_blank" rel="noopener">
                  View certificate<span className="sr-only-text">: {a.title} (opens in a new tab)</span> ↗
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
