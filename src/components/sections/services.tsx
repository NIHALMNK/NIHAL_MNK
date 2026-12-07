import type { SectionHeading, Service } from "@/sanity/types";
import { SectionHead } from "./section-head";

export function Services({ heading, services }: { heading: SectionHeading; services: Service[] }) {
  if (!services.length) return null;
  return (
    <section className="sec" id="services" aria-labelledby="services-title">
      <div className="wrap">
        <SectionHead heading={heading} id="services-title" />
        <div>
          {services.map((s) => (
            <article className="svc rv" key={s._id}>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
              <a className="quote" href="#contact" aria-label={`Get a quote for ${s.title}`}>
                Get a quote &rarr;
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
