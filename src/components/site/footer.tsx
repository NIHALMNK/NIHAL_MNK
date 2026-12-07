import Link from "next/link";
import type { SiteSettings } from "@/sanity/types";

export function Footer({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="foot mono">
      <span>
        &copy; {new Date().getFullYear()} {settings.name}
      </span>
      <nav aria-label="Footer">
        <Link href="/projects">Projects</Link>
        <Link href="/blogs">Blog</Link>
        {settings.socials.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noopener me">
            {s.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
