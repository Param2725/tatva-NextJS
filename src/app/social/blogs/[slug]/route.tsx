import { getPost, getPosts } from "@/lib/posts";
import { socialImage } from "@/lib/social-image";

export const revalidate = 3600;

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  return post ? socialImage(post.title) : new Response("Not found", { status: 404 });
}
