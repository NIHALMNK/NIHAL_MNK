import { ContactForm } from "@/components/contact/contact-form";
import { CopyButton } from "@/components/contact/copy-button";
import { Footer } from "@/components/site/footer";
import { formatPhone, waLink } from "@/lib/site";
import type { Service, SiteSettings } from "@/sanity/types";

export function Contact({ settings, services }: { settings: SiteSettings; services: Service[] }) {
  const wa = waLink(settings.whatsappNumber, settings.whatsappGreeting);
  const phone = formatPhone(settings.whatsappNumber);
  const needs = [...services.map((s) => s.title), "Not sure yet"];
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="wrap">
        <p className="mono rv mb-6 text-accent">{settings.sections.contact.label}</p>
        <h2 className="giant rv" id="contact-title">
          {settings.sections.contact.title}
        </h2>
        <div className="cgrid">
          <div className="cleft rv">
            <p className="lead">{settings.contactLead}</p>
            {wa && (
              <a className="btn btn-solid magnet" href={wa} target="_blank" rel="noopener">
                Chat on WhatsApp
              </a>
            )}
            {settings.contactEmail && (
              <div className="mail">
                <span>
                  Email{" "}
                  <a href={`mailto:${settings.contactEmail}`}>
                    <b>{settings.contactEmail}</b>
                  </a>
                </span>
                <CopyButton text={settings.contactEmail} label="Copy" ariaLabel="Copy email address" />
              </div>
            )}
            {phone && (
              <p className="mono text-muted">
                WhatsApp <a href={wa ?? undefined}>{phone}</a>
              </p>
            )}
          </div>
          <ContactForm needs={needs} whatsappNumber={settings.whatsappNumber} />
        </div>
        <Footer settings={settings} />
      </div>
    </section>
  );
}
