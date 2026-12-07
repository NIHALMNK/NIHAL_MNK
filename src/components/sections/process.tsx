import type { ProcessStep, SectionHeading } from "@/sanity/types";
import { SectionHead } from "./section-head";

export function Process({ heading, steps }: { heading: SectionHeading; steps: ProcessStep[] }) {
  if (!steps.length) return null;
  return (
    <section className="sec" id="process" aria-labelledby="process-title">
      <div className="wrap">
        <SectionHead heading={heading} id="process-title" />
        <ol className="stack m-0 list-none p-0">
          {steps.map((s, i) => (
            <li className="pcard" key={s._key ?? i} style={{ "--i": i } as React.CSSProperties}>
              <p className="pn mono">
                {i + 1} / {steps.length}
              </p>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
