import type { Metadata } from "next";
import Link from "next/link";
import { PostList } from "@/components/sections/post-list";
import { Footer } from "@/components/site/footer";
import { getPosts, getSettings } from "@/sanity/fetch";

export const metadata: Metadata = {
  title: "Engineering notes",
  description: "Notes on Next.js, React and building fast websites, by Mohammed Nihal K, web developer in Dubai.",
  alternates: { canonical: "/blogs" },
};

export default async function BlogsPage() {
  const [settings, posts] = await Promise.all([getSettings(), getPosts()]);
  const h = settings.sections.blogs;
  return (
    <div className="wrap min-h-[80vh] pt-8 pb-10">
      <Link className="visit mono" href="/">
        &larr; Back to home
      </Link>
      <div className="sec-h mt-8 rv">
        <p className="mono">{h.label}</p>
        <h1 className="h2">{h.title}</h1>
      </div>
      {posts.length ? <PostList posts={posts} headingLevel="h2" /> : <p className="text-muted">No posts yet.</p>}
      <Footer settings={settings} />
    </div>
  );
}
