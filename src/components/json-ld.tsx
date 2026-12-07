import { jsonLd, siteUrl } from "@/lib/site";
import type { Service, SiteSettings } from "@/sanity/types";
import { hasImage, urlFor } from "@/sanity/image";

/** Person + ProfessionalService structured data for the home page. */
export function HomeJsonLd({ settings, services }: { settings: SiteSettings; services: Service[] }) {
  const image = hasImage(settings.photo) ? urlFor(settings.photo).width(800).url() : `${siteUrl}/og`;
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
        jobTitle: "Web developer",
        email: settings.contactEmail ? `mailto:${settings.contactEmail}` : undefined,
        address: { "@type": "PostalAddress", addressLocality: settings.location, addressCountry: "AE" },
        knowsLanguage: settings.languages,
        sameAs: settings.socials.map((s) => s.url),
      },
      {
        "@type": "ProfessionalService",
        "@id": `${siteUrl}/#service`,
        name: `${settings.name}, web developer in ${settings.location}`,
        description: settings.seo.description,
        url: siteUrl,
        image,
        telephone: phone,
        email: settings.contactEmail || undefined,
        founder: { "@id": `${siteUrl}/#person` },
        address: { "@type": "PostalAddress", addressLocality: settings.location, addressCountry: "AE" },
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
