import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/site/footer";
import { tracking } from "@/lib/tracking-config";
import { getSettings } from "@/sanity/fetch";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "What this site collects, why, and the choices you have.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "14 December 2026";

export default async function PrivacyPage() {
  const s = await getSettings();
  const google = Boolean(tracking.ga4Id || tracking.googleAdsId);
  const meta = Boolean(tracking.metaPixelId);
  const ads = google || meta;
  return (
    <div className="wrap pt-8 pb-10">
      <article className="mt-8">
        <header className="mb-10 flex max-w-[900px] flex-col gap-5">
          <p className="mono text-muted">Last updated {UPDATED}</p>
          <h1 className="font-display text-[clamp(2rem,5.4vw,4rem)] leading-[1.02] font-extrabold tracking-[-0.03em] text-balance">
            Privacy notice
          </h1>
          <p className="max-w-[640px] text-[18px] text-muted">
            What this site collects, why, and the choices you have. Questions:{" "}
            {s.contactEmail ? <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a> : "use the contact form"}.
          </p>
        </header>
        <div className="prose-body">
          <h2>Who runs this site</h2>
          <p>
            {s.name}, a software developer based in {s.location}. I decide what is collected here and what it is used
            for.
          </p>

          <h2>The contact form</h2>
          <p>
            When you send the form, your name, your email or phone number, your business, what you need and your message
            are emailed to me so I can reply. The email is delivered by Resend, an email service. I keep enquiries only as
            long as I need them to reply and follow up, and I do not sell or share them.
          </p>
          <p>
            The email also says how you found the site, for example a Google search or an ad campaign, so I know which
            ads work.
          </p>

          <h2>WhatsApp</h2>
          <p>If you message me on WhatsApp, that conversation is covered by WhatsApp&apos;s own privacy policy.</p>

          {ads ? (
            <>
              <h2>Cookies and ad measurement</h2>
              <p>
                These are used only if you choose <b>Accept</b> on the cookie banner. If you choose <b>Decline</b>, no
                cookies are stored for them.
              </p>
              <ul>
                {google && (
                  <li>
                    <b>Google Analytics and Google Ads</b> (Google): count visits and show which searches and ads lead to
                    enquiries. Without your consent, Google receives only basic signals without cookies or identifiers.{" "}
                    <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">
                      How Google uses this data
                    </a>
                    .
                  </li>
                )}
                {meta && (
                  <li>
                    <b>Meta Pixel</b> (Meta, for Facebook and Instagram): measures which ads lead to visits and enquiries,
                    and can show my ads to people who visited. It does not load at all until you accept.{" "}
                    <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener">
                      Meta&apos;s privacy policy
                    </a>
                    .
                  </li>
                )}
              </ul>
              <p>
                If you accepted and then send the form, a one-way encoded (hashed) copy of your email or phone number may
                be sent to {google && meta ? "Google and Meta" : google ? "Google" : "Meta"} so they can match the enquiry
                to an ad click. They cannot turn it back into your details.
              </p>
              <p>You can change your choice at any time with &ldquo;Cookie settings&rdquo; at the bottom of every page.</p>
            </>
          ) : (
            <>
              <h2>Cookies</h2>
              <p>This site does not use advertising or analytics cookies. It only remembers your light or dark theme.</p>
            </>
          )}

          <h2>Hosting and content</h2>
          <p>
            The site is hosted on Vercel, which keeps short-lived server logs (such as IP addresses) for security.
            Content is managed in Sanity, and images and videos are served by Cloudinary.
          </p>

          <h2>Your choices</h2>
          <p>
            You can ask me what I hold about you, or ask me to delete your messages, by emailing{" "}
            {s.contactEmail ? <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a> : "me"}.
          </p>
        </div>
      </article>
      <div className="all-wrap">
        <Link className="btn btn-line" href="/">
          Back to the home page
        </Link>
      </div>
      <Footer settings={s} />
    </div>
  );
}
