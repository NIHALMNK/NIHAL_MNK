import type { SectionHeading, SkillGroup } from "@/sanity/types";
import { SectionHead } from "./section-head";

export function Skills({ heading, groups }: { heading: SectionHeading; groups: SkillGroup[] }) {
  if (!groups.length) return null;
  return (
    <section className="sec" id="skills" aria-labelledby="skills-title">
      <div className="wrap">
        <SectionHead heading={heading} id="skills-title" />
        <div>
          {groups.map((g) => (
            <div className="sg rv" key={g._id}>
              <h3>{g.name}</h3>
              <ul className="chips">
                {g.chips.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
