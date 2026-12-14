import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PortableBody } from "@/components/portable-body";
import { Footer } from "@/components/site/footer";
import { formatDay, jsonLd, siteUrl } from "@/lib/site";
import { getPost, getSettings, getSlugs } from "@/sanity/fetch";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { posts } = await getSlugs();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    keywords: post.tags,
    alternates: { canonical: post.body?.length ? `/blogs/${post.slug}` : post.externalUrl || `/blogs/${post.slug}` },
    openGraph: { type: "article", url: `/blogs/${post.slug}`, title: post.title, description: post.summary, publishedTime: post.date, tags: post.tags },
    twitter: { card: "summary_large_image", title: post.title, description: post.summary },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [settings, post] = await Promise.all([getSettings(), getPost(slug)]);
  if (!post) notFound();
  if (!post.body?.length) {
    if (post.externalUrl) redirect(post.externalUrl);
    notFound();
  }

  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    keywords: post.tags.join(", "),
    url: `${siteUrl}/blogs/${post.slug}`,
    author: { "@type": "Person", name: settings.name, url: siteUrl },
  };

  return (
    <div className="wrap pt-8 pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <Link className="visit mono" href="/blogs">
        &larr; All notes
      </Link>
      <article className="mt-8">
        <header className="mb-10 flex max-w-[900px] flex-col gap-5">
          <p className="mono text-muted">
            <time dateTime={post.date}>{formatDay(post.date)}</time>
            {post.readTime ? ` / ${post.readTime}` : ""}
          </p>
          <h1 className="font-display text-[clamp(2rem,5.4vw,4rem)] leading-[1.02] font-extrabold tracking-[-0.03em] text-balance">
            {post.title}
          </h1>
          <p className="max-w-[640px] text-[18px] text-muted">{post.summary}</p>
          {post.tags.length > 0 && (
            <ul className="tags mono" aria-label="Tags">
              {post.tags.map((t) => (
                <li key={t}>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          )}
        </header>
        <PortableBody value={post.body} />
      </article>
      <div className="all-wrap">
        <Link className="btn btn-solid" href="/#contact">
          Need a fast website? Let&apos;s talk
        </Link>
      </div>
      <Footer settings={settings} />
    </div>
  );
}
