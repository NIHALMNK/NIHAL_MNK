import { jsonLd, siteUrl } from "@/lib/site";
import type { Service, SiteSettings } from "@/sanity/types";
import { imageUrl } from "@/lib/cloudinary";

/** Person + ProfessionalService structured data for the home page. */
const city = (location: string) => location.split(",")[0].trim();

export function HomeJsonLd({ settings, services }: { settings: SiteSettings; services: Service[] }) {
  const image = settings.photo ? imageUrl(settings.photo.url, 800) : `${siteUrl}/og`;
  const phone = settings.whatsappNumber ? `+${settings.whatsappNumber.replace(/\D/g, "")}` : undefined;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${siteUrl}/#person`,
        name: settings.name,
        url: siteUrl,
        image,
        jobTitle: settings.jobTitle,
        email: settings.contactEmail ? `mailto:${settings.contactEmail}` : undefined,
        address: { "@type": "PostalAddress", addressLocality: city(settings.location), addressCountry: "AE" },
        knowsLanguage: settings.languages.map((l) => l.replace(/\s*\(.*\)$/, "")),
        sameAs: settings.socials.map((s) => s.url),
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#service`,
        name: `${settings.name}, ${settings.jobTitle.toLowerCase()} in ${city(settings.location)}`,
        description: settings.seo.description,
        url: siteUrl,
        image,
        telephone: phone,
        email: settings.contactEmail || undefined,
        founder: { "@id": `${siteUrl}/#person` },
        address: { "@type": "PostalAddress", addressLocality: city(settings.location), addressCountry: "AE" },
        areaServed: { "@type": "City", name: "Dubai" },
        knowsAbout: ["Web development", "Website for small business", "Local SEO", "Next.js", "React"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Web development services",
          itemListElement: services.map((s) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: s.title, description: s.description },
          })),
        },
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
