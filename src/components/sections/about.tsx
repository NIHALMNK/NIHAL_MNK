import { SanityImage } from "@/components/sanity-image";
import { hasImage } from "@/sanity/image";
import type { SiteSettings } from "@/sanity/types";

export function About({ settings }: { settings: SiteSettings }) {
  const words = settings.aboutText.split(/\s+/).filter(Boolean);
  return (
    <section className="sec" id="about" aria-labelledby="about-title">
      <div className="wrap about">
        <div className="photo rv">
          {hasImage(settings.photo) ? (
            <SanityImage image={settings.photo} alt={settings.photo.alt || `Photo of ${settings.name}`} sizes="340px" aspect={4 / 5} />
          ) : (
            <span aria-hidden="true">{settings.logoText}</span>
          )}
        </div>
        <div>
          <h2 className="mono rv mb-5 text-accent" id="about-title">
            {settings.sections.about.label}
          </h2>
          {/* Words are separate spans so they can brighten as the text scrolls into view. */}
          <p className="about-text" data-fill>
            {words.map((w, i) => (
              <span key={i}>{w + (i < words.length - 1 ? " " : "")}</span>
            ))}
          </p>
          <p className="langs mono rv">
            {[settings.jobTitle, settings.location, ...settings.languages].filter(Boolean).join(" / ")}
          </p>
        </div>
      </div>
    </section>
  );
}
