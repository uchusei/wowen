import type { Metadata } from "next";
import { Content } from "@/components/content";
import { JsonLd } from "@/components/json-ld";
import { Picture } from "@/components/picture";
import { PostList } from "@/components/post-list";
import { PostMeta } from "@/components/post-meta";
import { WarpedTitle } from "@/components/warped-title";
import { pageMetadata, shorten } from "@/lib/metadata";
import { absolute } from "@/lib/site";
import { breadcrumbs, person, personId, websiteId } from "@/lib/structured-data";
import { getDeepScrolling, getPosts, getSettings } from "@/sanity/lib/content";
import { getVersion } from "@/sanity/lib/live";

const path = "/deep-scrolling";
const name = "Deep Scrolling";

export async function generateMetadata(): Promise<Metadata> {
  const version = { ...await getVersion(), stega: false };
  const page = await getDeepScrolling(version);
  const metadata = await pageMetadata({ version, path, title: page?.title ?? name, description: page?.intro, seo: page?.seo });
  return { ...metadata, alternates: { ...metadata.alternates, types: { "application/rss+xml": [{ url: `${path}/feed.xml`, title: name }] } } };
}

export default function DeepScrollingPage() {
  return (
    <Content>
      {async (version) => {
        const [page, posts, settings] = await Promise.all([getDeepScrolling(version), getPosts(version), getSettings(version)]);
        const title = page?.title ?? name;
        return (
          <main className="blog">
            <JsonLd
              graph={[
                {
                  "@type": "Blog",
                  "@id": absolute(`${path}#blog`),
                  url: absolute(path),
                  name: title,
                  description: page?.intro ?? undefined,
                  isPartOf: { "@id": websiteId },
                  author: { "@id": personId },
                  blogPost: posts.map((post) => ({ "@type": "BlogPosting", headline: post.title ?? "", url: absolute(`${path}/${post.slug}`), datePublished: post.publishedAt ?? undefined })),
                },
                person(settings),
                breadcrumbs([{ name: "WOWEN", path: "/" }, { name: title, path }]),
              ]}
            />
            <section>
              <div className="intro">
                <WarpedTitle>{title}</WarpedTitle>
                <div className="details">{page?.intro && <p>{page.intro}</p>}</div>
              </div>
              {posts.length > 0 && (
                <PostList
                  posts={posts.map((post) => ({
                    slug: post.slug,
                    title: post.title ?? "",
                    summary: shorten(post.summary, 170) ?? "",
                    meta: <PostMeta post={post} />,
                    picture: post.picture && <Picture picture={post.picture} ratio={[16, 9]} sizes="(max-width: 900px) 1px, 25vw" isDecorative />,
                  }))}
                />
              )}
            </section>
          </main>
        );
      }}
    </Content>
  );
}
