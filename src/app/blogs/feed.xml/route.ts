import { getPosts } from "@/lib/posts";
import { site } from "@/lib/site";

export const revalidate = 3600;

const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapeXml = (text: string) => text.replace(/[&<>"]/g, (character) => entities[character] ?? character);

/** RSS feed of the newest posts, for feed readers and newsletters. */
export async function GET() {
  const posts = (await getPosts()).slice(0, 30);
  const items = posts.map((post) => {
    const url = `${site.url}/blogs/${post.slug}`;
    return `<item>
<title>${escapeXml(post.title)}</title>
<link>${url}</link>
<guid>${url}</guid>
<description>${escapeXml(post.excerpt)}</description>
<category>${escapeXml(post.category)}</category>
${post.publishedAt ? `<pubDate>${post.publishedAt.toUTCString()}</pubDate>` : ""}
</item>`;
  });

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${escapeXml(site.name)} Blogs</title>
<link>${site.url}/blogs</link>
<atom:link href="${site.url}/blogs/feed.xml" rel="self" type="application/rss+xml" />
<description>Guides to registration, certification and government approvals.</description>
<language>en-in</language>
${items.join("\n")}
</channel>
</rss>
`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
