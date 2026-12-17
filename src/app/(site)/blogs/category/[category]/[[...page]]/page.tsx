import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogIndex, parsePage } from "@/components/site/BlogIndex";
import { getCategories } from "@/lib/posts";
import { blogMetadata, missingPage } from "@/lib/seo";

type Props = { params: Promise<{ category: string; page?: string[] }> };

/** "/blogs/category/gst" or "/blogs/category/gst/page/2" */
async function readAddress({ params }: Props) {
  const { category, page } = await params;
  if (!page) return { category, page: 1 };
  return page.length === 2 && page[0] === "page" ? { category, page: parsePage(page[1]) } : notFound();
}

export async function generateStaticParams() {
  return (await getCategories()).map(({ slug }) => ({ category: slug, page: [] }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category: slug, page } = await readAddress(props);
  const category = (await getCategories()).find((other) => other.slug === slug);
  if (!category) return missingPage;
  const path = `/blogs/category/${slug}`;
  return blogMetadata({ path: page > 1 ? `${path}/page/${page}` : path, page, category: category.name });
}

export default async function CategoryPage(props: Props) {
  return <BlogIndex {...await readAddress(props)} />;
}
