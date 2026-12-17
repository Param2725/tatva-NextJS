import Image from "next/image";
import Link from "next/link";
import { Article } from "@/components/site/Article";
import { PageHero } from "@/components/site/PageHero";
import { PostDate } from "@/components/site/PostDate";
import { headingsIn } from "@/lib/post-body";
import type { Post } from "@/lib/post-schema";
import { toSlug } from "@/lib/slug";

type Props = { post: Post; service?: { slug: string; name: string; summary: string } };

/** A post from banner to last line. The admin preview draws the same thing. */
export function PostView({ post, service }: Props) {
  const contents = headingsIn(post.body, toSlug).filter(({ level, text }) => level === 2 && text);

  return (
    <article>
      <PageHero
        title={post.title}
        trail={[
          { name: "Blogs", href: "/blogs" },
          ...(post.category ? [{ name: post.category, href: `/blogs/category/${toSlug(post.category)}` }] : []),
        ]}
      >
        <p className="mt-5 text-sm text-white/80 md:text-base">
          By {post.author}, <PostDate date={post.publishedAt} />
        </p>
      </PageHero>
      <div className="bg-white py-12 lg:py-16">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            {post.cover ? (
              <Image
                {...post.cover}
                alt={post.cover.alt}
                preload
                sizes="(min-width: 1280px) 780px, 100vw"
                className="mb-10 h-auto w-full rounded-2xl"
              />
            ) : null}
            <Article body={post.body} />
          </div>
          <aside className="lg:col-span-4">
            <div className="space-y-8 lg:sticky lg:top-28">
              {contents.length > 2 ? (
                <nav aria-labelledby="contents" className="hidden lg:block">
                  <h2 id="contents" className="mb-3 text-lg font-bold text-navy">
                    In This Article
                  </h2>
                  <ul className="space-y-2.5">
                    {contents.map(({ id, text }) => (
                      <li key={id}>
                        <a href={`#${id}`} className="text-[15px] leading-snug text-gray-600 transition-colors hover:text-blue">
                          {text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}
              <div className="rounded-2xl bg-linear-135 from-navy to-blue-deep p-7 shadow-[0_20px_60px_rgba(3,4,94,0.25)]">
                <h2 className="mb-3 text-xl leading-snug font-bold text-white">
                  {service ? `Need Help with ${service.name}?` : "Need Help with Your Registration?"}
                </h2>
                <p className="mb-6 text-[15px] leading-relaxed text-white/80">
                  {service?.summary ?? "Our team handles registration, certification and government approvals for you."}
                </p>
                <Link
                  href={service ? `/services/${service.slug}` : "/contact"}
                  className="flex justify-center rounded-xl bg-orange px-6 py-3.5 text-[15px] font-bold text-white transition-colors duration-200 hover:bg-orange-deep"
                >
                  {service ? "See This Service" : "Request Free Consultation"}
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
