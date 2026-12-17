import { PreviewFrame } from "@/components/admin/editor/PreviewFrame";
import { PostCard } from "@/components/site/PostCard";
import { PostView } from "@/components/site/PostView";
import type { Post } from "@/lib/post-schema";

type Props = { post: Post; service?: { slug: string; name: string; summary: string } };

/** Draws the post with the same components as the website. */
export function PostPreview({ post, service }: Props) {
  const shown = { ...post, title: post.title || "Untitled post" };

  return (
    <div className="space-y-8">
      <PreviewFrame title="Blog post">
        <div inert>
          <PostView post={shown} service={service} />
        </div>
      </PreviewFrame>

      <section aria-labelledby="preview-card">
        <h2 id="preview-card" className="mb-3 text-lg font-bold text-navy">
          Card on the blog page
        </h2>
        <div inert className="max-w-sm">
          <PostCard post={shown} />
        </div>
      </section>
    </div>
  );
}
