import type { SiteSettings } from "@/sanity/types";

export function Hero({ settings }: { settings: SiteSettings }) {
  const headline = settings.heroLines.join(" ");
  return (
    <section className="hero" id="hero" aria-labelledby="hero-title">
      <div className="wrap">
        <p className="eyebrow mono hero-fade" style={{ "--i": 0 } as React.CSSProperties}>
          <i className="dot" aria-hidden="true" /> {settings.availability}
        </p>
        <h1 className="h1" id="hero-title" aria-label={headline}>
          {settings.heroLines.map((line, i) => (
            <span className="line" key={i} aria-hidden="true">
              <span style={{ "--i": i } as React.CSSProperties}>{line}</span>
            </span>
          ))}
        </h1>
        <p className="hero-sub hero-fade" style={{ "--i": 1 } as React.CSSProperties}>
          I&apos;m <b>{settings.name}</b>. {settings.heroText}
        </p>
        <div className="cta-row hero-fade" style={{ "--i": 2 } as React.CSSProperties}>
          <a className="btn btn-solid magnet" href="#contact">
            Start a project
          </a>
          <a className="btn btn-line" href="#work">
            See the work
          </a>
        </div>
        <div className="hero-foot mono hero-fade" style={{ "--i": 3 } as React.CSSProperties}>
          <span>{settings.heroStack}</span>
          <span className="cue" aria-hidden="true">
            <i />
            Scroll
          </span>
        </div>
      </div>
    </section>
  );
}

export function Marquee({ items }: { items: string[] }) {
  if (!items.length) return null;
  // Two identical runs so the -50% translate loops seamlessly.
  const run = (copy: number) =>
    items.flatMap((w, i) => [<span key={`${copy}w${i}`}>{w}</span>, <span key={`${copy}s${i}`}>/</span>]);
  return (
    <div className="marq" aria-hidden="true">
      <div className="marq-track">
        {run(0)}
        {run(1)}
      </div>
    </div>
  );
}
