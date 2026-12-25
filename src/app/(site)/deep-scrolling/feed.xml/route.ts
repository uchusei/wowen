import { shorten } from "@/lib/metadata";
import { absolute, siteName } from "@/lib/site";
import { getDeepScrolling, getPosts } from "@/sanity/lib/content";
import { published } from "@/sanity/lib/live";

const escape = (text: string) => text.replace(/[<>&'"]/g, (character) => `&#${character.charCodeAt(0)};`);

/** The posts as RSS, for those who read in an app of their own. */
export async function GET() {
  const [page, posts] = await Promise.all([getDeepScrolling(published), getPosts(published)]);
  const items = posts.filter(({ isHidden }) => !isHidden).map((post) => {
    const url = absolute(`/deep-scrolling/${post.slug}`);
    const date = post.publishedAt && `<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>`;
    return `<item><title>${escape(post.title ?? "")}</title><link>${url}</link><guid>${url}</guid>${date ?? ""}<description>${escape(shorten(post.summary, 300) ?? "")}</description></item>`;
  });
  const title = page?.title ?? "Deep Scrolling";
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${escape(`${title} – ${siteName}`)}</title>
<link>${absolute("/deep-scrolling")}</link>
<description>${escape(page?.intro ?? title)}</description>
<language>en</language>
<atom:link href="${absolute("/deep-scrolling/feed.xml")}" rel="self" type="application/rss+xml"/>
${items.join("\n")}
</channel></rss>
`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
