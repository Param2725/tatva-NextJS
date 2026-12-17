import type { Metadata } from "next";
import { BlogIndex } from "@/components/site/BlogIndex";
import { getPosts } from "@/lib/posts";
import { blogMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const metadata = blogMetadata({ path: "/blogs" });
  // An empty page is no use in search results.
  return (await getPosts()).length ? metadata : { ...metadata, robots: { index: false } };
}

export default function BlogsPage() {
  return <BlogIndex page={1} />;
}
