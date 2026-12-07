import Link from "next/link";
import type { SiteSettings } from "@/sanity/types";
import { waLink } from "@/lib/site";
import { DubaiClock } from "./dubai-clock";
import { ThemeToggle } from "./theme-toggle";

const links = [
  { href: "/#work", label: "Work" },
  { href: "/#services", label: "Services" },
  { href: "/#process", label: "Process" },
  { href: "/#about", label: "About" },
  { href: "/blogs", label: "Blog" },
];

export function Nav({ settings }: { settings: SiteSettings }) {
  const wa = waLink(settings.whatsappNumber, settings.whatsappGreeting);
  return (
    <header className="nav">
      <div className="wrap nav-in">
        <Link className="logo" href="/">
          {settings.logoText}
          <span className="text-accent">.</span>
          <span className="sr-only-text"> {settings.name}, home</span>
        </Link>
        <nav className="nav-links" aria-label="Sections">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2.5">
          <DubaiClock label={settings.location.split(",")[0].trim()} />
          <ThemeToggle />
          {wa ? (
            <a className="btn-ghost is-accent" href={wa} target="_blank" rel="noopener">
              WhatsApp
            </a>
          ) : (
            <Link className="btn-ghost is-accent" href="/#contact">
              Contact
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
