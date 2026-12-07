import Link from "next/link";
import { formatDay } from "@/lib/site";
import type { Post } from "@/sanity/types";

/** Internal posts open /blogs/[slug]; posts with only an external URL open that URL. */
export function postHref(p: Post): { href: string; external: boolean } {
  if (p.hasBody || !p.externalUrl) return { href: `/blogs/${p.slug}`, external: false };
  return { href: p.externalUrl, external: true };
}

export function PostList({ posts, headingLevel = "h3" }: { posts: Post[]; headingLevel?: "h2" | "h3" }) {
  const H = headingLevel;
  return (
    <div>
      {posts.map((p) => {
        const { href, external } = postHref(p);
        return (
          <article className="post rv" key={p._id}>
            <p className="d mono">
              <time dateTime={p.date}>{formatDay(p.date)}</time>
              {p.readTime ? ` / ${p.readTime}` : ""}
            </p>
            <div>
              <H className="post-title">
                {external ? (
                  <a href={href} target="_blank" rel="noopener">
                    {p.title}
                  </a>
                ) : (
                  <Link href={href}>{p.title}</Link>
                )}
              </H>
              <p>{p.summary}</p>
            </div>
            {external ? (
              <a className="visit" href={href} target="_blank" rel="noopener" aria-hidden="true" tabIndex={-1}>
                Read &nearr;
              </a>
            ) : (
              <Link className="visit" href={href} aria-hidden="true" tabIndex={-1}>
                Read &rarr;
              </Link>
            )}
          </article>
        );
      })}
    </div>
  );
}
