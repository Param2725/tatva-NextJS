import Image from "next/image";
import Link from "next/link";
import { PostDate } from "@/components/site/PostDate";
import type { PostSummary } from "@/lib/post-schema";

type Props = { post: PostSummary; headingLevel?: "h2" | "h3" };

export function PostCard({ post, headingLevel: Heading = "h3" }: Props) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-[#e2f4fb] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.05)] transition duration-250 hover:-translate-y-1 hover:border-orange hover:shadow-[0_16px_48px_rgba(0,119,182,0.14),0_2px_8px_rgba(0,0,0,0.06)]"
    >
      <div className="relative aspect-16/9 bg-linear-135 from-navy to-blue-deep">
        {post.cover ? (
          <Image
            src={post.cover.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 bg-[radial-gradient(#48cae4_1px,transparent_1px)] bg-size-[30px_30px] opacity-10"
            aria-hidden
          />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="mb-2 text-[13px] font-semibold text-blue">{post.category}</p>
        <Heading className="mb-2 text-[19px] leading-[1.35] font-bold break-words text-navy">{post.title}</Heading>
        <p className="mb-5 line-clamp-3 text-[14.5px] leading-[1.65] break-words text-gray-600">{post.excerpt}</p>
        <p className="mt-auto text-[13px] text-gray-500">
          <PostDate date={post.publishedAt} />
        </p>
      </div>
    </Link>
  );
}

export const postGridClass = "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3";
