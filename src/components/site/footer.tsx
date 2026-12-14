import Link from "next/link";
import { trackingEnabled } from "@/lib/tracking-config";
import type { SiteSettings } from "@/sanity/types";
import { CookieSettingsButton } from "./consent-banner";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="foot mono">
      <span>
        &copy; {new Date().getFullYear()} {settings.name}
      </span>
      <nav aria-label="Footer">
        <Link href="/projects">Projects</Link>
        <Link href="/blogs">Blog</Link>
        <Link href="/privacy">Privacy</Link>
        {trackingEnabled && <CookieSettingsButton />}
        {settings.socials.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noopener me">
            {s.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
