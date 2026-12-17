import type { Metadata } from "next";
import { BlogIndex, parsePage } from "@/components/site/BlogIndex";
import { blogMetadata } from "@/lib/seo";

type Props = { params: Promise<{ number: string }> };

/** Built when first opened. */
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = parsePage((await params).number);
  return blogMetadata({ path: `/blogs/page/${page}`, page });
}

export default async function BlogsNumberedPage({ params }: Props) {
  return <BlogIndex page={parsePage((await params).number)} />;
}
