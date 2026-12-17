import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { PostCard, postGridClass } from "@/components/site/PostCard";
import { PostView } from "@/components/site/PostView";
import { getPost, getPosts, getRelatedPosts } from "@/lib/posts";
import { redirectOrNotFound } from "@/lib/redirects";
import { missingPage, postMetadata } from "@/lib/seo";
import { getService } from "@/lib/services";
import { breadcrumbData, postData } from "@/lib/structured-data";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  return post ? postMetadata(post) : missingPage;
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return redirectOrNotFound(`/blogs/${slug}`);

  const related = await getRelatedPosts(post);
  const trail = [
    { name: "Blogs", path: "/blogs" },
    { name: post.title, path: `/blogs/${post.slug}` },
  ];

  return (
    <>
      <JsonLd data={[postData(post), breadcrumbData(...trail)]} />
      <PostView post={post} service={post.service ? await getService(post.service) : undefined} />
      {related.length ? (
        <section aria-labelledby="related" className="bg-ice py-16 lg:py-20">
          <div className="shell">
            <h2 id="related" className="mb-10 text-center text-3xl font-bold text-navy lg:text-4xl">
              More to Read
            </h2>
            <div className={postGridClass}>
              {related.map((other) => (
                <PostCard key={other.slug} post={other} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
