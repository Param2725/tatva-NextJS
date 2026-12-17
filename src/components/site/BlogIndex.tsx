import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { PostCard, postGridClass } from "@/components/site/PostCard";
import { getCategories, getPosts, postsPerPage } from "@/lib/posts";
import { breadcrumbData } from "@/lib/structured-data";

const tabClass =
  "border-b-2 border-transparent py-2 text-[15px] font-semibold text-gray-600 transition-colors duration-200 hover:text-blue aria-[current]:border-orange aria-[current]:text-navy";
const pagerClass =
  "rounded-xl border-[1.5px] border-blue/30 bg-white px-6 py-3 text-sm font-bold text-blue transition-colors duration-200 hover:border-blue";

type Props = {
  /** Address of a category, to show only its posts. */
  category?: string;
  page: number;
};

/** One page of posts, for the whole blog or a single category. */
export async function BlogIndex({ category: slug, page }: Props) {
  const categories = await getCategories();
  const category = categories.find((other) => other.slug === slug);
  if (slug && !category) notFound();

  const posts = category?.posts ?? (await getPosts());
  const pageCount = Math.max(1, Math.ceil(posts.length / postsPerPage));
  if (page > pageCount) notFound();

  const base = category ? `/blogs/category/${category.slug}` : "/blogs";
  const pageHref = (number: number) => (number === 1 ? base : `${base}/page/${number}`);
  const blogs = { name: "Blogs", path: "/blogs" };

  return (
    <>
      <JsonLd data={breadcrumbData(...(category ? [blogs, { name: category.name, path: base }] : [blogs]))} />
      <PageHero
        title={category?.name ?? "Blogs"}
        intro={category ? undefined : "Guides to registration, certification and government approvals for startups and industries."}
        trail={category ? [{ name: "Blogs", href: "/blogs" }] : undefined}
        crumb={category?.name ?? "Blogs"}
      />
      <section aria-label="Posts" className="bg-ice py-12 lg:py-16">
        <div className="shell">
          {categories.length > 1 ? (
            <nav aria-label="Categories" className="mb-10 flex flex-wrap gap-x-7 gap-y-1">
              <Link href="/blogs" aria-current={category ? undefined : "true"} className={tabClass}>
                All Posts
              </Link>
              {categories.map((other) => (
                <Link
                  key={other.slug}
                  href={`/blogs/category/${other.slug}`}
                  aria-current={other === category ? "true" : undefined}
                  className={tabClass}
                >
                  {other.name}
                </Link>
              ))}
            </nav>
          ) : null}

          {posts.length ? (
            <div className={postGridClass}>
              {posts.slice((page - 1) * postsPerPage, page * postsPerPage).map((post) => (
                <PostCard key={post.slug} post={post} headingLevel="h2" />
              ))}
            </div>
          ) : (
            <div className="py-10 text-center">
              <h2 className="mb-3 text-2xl font-bold text-navy">No Posts Yet</h2>
              <p className="mx-auto mb-6 max-w-md text-gray-600">
                Our first guides will appear here. Until then, each service page explains its documents and steps.
              </p>
              <Link
                href="/services"
                className="inline-flex rounded-xl bg-orange px-6 py-3.5 text-[15px] font-bold text-white transition-colors duration-200 hover:bg-orange-deep"
              >
                See All Services
              </Link>
            </div>
          )}

          {pageCount > 1 ? (
            <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-5">
              {page > 1 ? (
                <Link href={pageHref(page - 1)} rel="prev" className={pagerClass}>
                  Newer Posts
                </Link>
              ) : null}
              <p className="text-sm text-gray-600">
                Page {page} of {pageCount}
              </p>
              {page < pageCount ? (
                <Link href={pageHref(page + 1)} rel="next" className={pagerClass}>
                  Older Posts
                </Link>
              ) : null}
            </nav>
          ) : null}
        </div>
      </section>
    </>
  );
}

/** Reads a page number from an address. Page 1 has no number, so it counts as unknown. */
export function parsePage(value: string | undefined) {
  const page = /^[1-9]\d{0,3}$/.test(value ?? "") ? Number(value) : 0;
  return page > 1 ? page : notFound();
}
