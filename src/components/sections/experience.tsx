import { formatMonth } from "@/lib/site";
import type { Education, Experience as Xp, SectionHeading, Stat } from "@/sanity/types";
import { SectionHead } from "./section-head";

type Props = { heading: SectionHeading; experience: Xp[]; stats: Stat[]; education: Education[] };

export function Experience({ heading, experience, stats, education }: Props) {
  // Defence in depth: the query already filters, but never show an unverified claim.
  const verified = stats.filter((s) => s.verified);
  return (
    <section className="sec" id="experience" aria-labelledby="experience-title">
      <div className="wrap">
        <SectionHead heading={heading} id="experience-title" />
        {verified.length > 0 && (
          <div className="stats rv">
            {verified.map((s) => (
              <div className="stat" key={s._id}>
                <b>{s.number}</b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        )}
        <div>
          {experience.map((x) => (
            <article className="xp rv" key={x._id}>
              <p className="when mono">
                {x.period || `${formatMonth(x.startDate)} to ${formatMonth(x.endDate)}`}
              </p>
              <div>
                <h3>{x.role}</h3>
                <p className="co">
                  {x.company}
                  {x.place ? `, ${x.place}` : ""}
                </p>
                {x.description && <p>{x.description}</p>}
                {x.bullets.length > 0 && (
                  <ul className="xp-list">
                    {x.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
        {education.length > 0 && (
          <>
            <h3 className="edu-h mono rv">Education</h3>
            <div>
              {education.map((e) => (
                <article className="xp rv" key={e._id}>
                  <p className="when mono">{e.years}</p>
                  <div>
                    <h4 className="font-display text-[clamp(1.4rem,3vw,2.2rem)] font-extrabold leading-[1.1] tracking-[-0.02em]">{e.title}</h4>
                    <p className="co">{e.institution}</p>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
