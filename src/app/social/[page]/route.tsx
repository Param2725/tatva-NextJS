import { socialPages } from "@/lib/seo";
import { getService, getServices } from "@/lib/services";
import { socialImage } from "@/lib/social-image";

export const revalidate = 3600;

export async function generateStaticParams() {
  const services = await getServices();
  return [...Object.keys(socialPages), ...services.map(({ slug }) => slug)].map((page) => ({ page }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const title = Object.hasOwn(socialPages, page)
    ? socialPages[page as keyof typeof socialPages]
    : (await getService(page))?.title;
  return title ? socialImage(title) : new Response("Not found", { status: 404 });
}
