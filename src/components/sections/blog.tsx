import Link from "next/link";
import type { Post, SectionHeading } from "@/sanity/types";
import { PostList } from "./post-list";
import { SectionHead } from "./section-head";

export function Blog({ heading, posts }: { heading: SectionHeading; posts: Post[] }) {
  if (!posts.length) return null;
  return (
    <section className="sec" id="blog" aria-labelledby="blog-title">
      <div className="wrap">
        <SectionHead heading={heading} id="blog-title" />
        <PostList posts={posts} />
        <div className="all-wrap rv">
          <Link className="btn btn-line" href="/blogs">
            All notes
          </Link>
        </div>
      </div>
    </section>
  );
}
