import type { Metadata } from "next";
import { ViewTransition } from "react";
import { BackLink } from "@/components/back-link";
import { Content } from "@/components/content";
import { Drifting } from "@/components/drifting";
import { JsonLd } from "@/components/json-ld";
import { Missing } from "@/components/missing";
import { NextLink } from "@/components/next-link";
import { Picture } from "@/components/picture";
import { PostMeta } from "@/components/post-meta";
import { RichText } from "@/components/rich-text";
import { pageMetadata, shareImage, shorten } from "@/lib/metadata";
import { absolute, placeholder } from "@/lib/site";
import { breadcrumbs, person, personId } from "@/lib/structured-data";
import { getDeepScrolling, getPost, getPosts, getSettings } from "@/sanity/lib/content";
import { getVersion, published } from "@/sanity/lib/live";

const list = "/deep-scrolling";

/** An address is built whole before it is answered, so that a missing or moved page is told as such from the first visit. */
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const posts = await getPosts(published);
  return posts.length ? posts.map(({ slug }) => ({ slug })) : [{ slug: placeholder }];
}

export async function generateMetadata({ params }: PageProps<"/deep-scrolling/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const version = { ...await getVersion(), stega: false };
  const post = await getPost(version, slug);
  if (!post) return {};
  return pageMetadata({
    version,
    path: `${list}/${slug}`,
    title: post.title ?? "",
    description: shorten(post.summary),
    image: post.picture,
    seo: post.seo,
    article: { publishedTime: post.publishedAt ?? undefined, modifiedTime: post._updatedAt },
  });
}

export default function PostPage({ params }: PageProps<"/deep-scrolling/[slug]">) {
  return (
    <Content>
      {async (version) => {
        const { slug } = await params;
        const [post, posts, page, settings] = await Promise.all([getPost(version, slug), getPosts(version), getDeepScrolling(version), getSettings(version)]);
        if (!post) return <Missing version={version} path={`${list}/${slug}`} />;
        const title = post.title ?? "";
        const next = posts[posts.findIndex((item) => item.slug === slug) + 1];
        const blog = page?.title ?? "Deep Scrolling";
        return (
          <main className="blog">
            <JsonLd
              graph={[
                {
                  "@type": "BlogPosting",
                  headline: title,
                  description: post.seo?.description ?? shorten(post.summary),
                  image: post.picture?.asset ? shareImage(post.picture) : undefined,
                  url: absolute(`${list}/${slug}`),
                  mainEntityOfPage: absolute(`${list}/${slug}`),
                  datePublished: post.publishedAt ?? undefined,
                  dateModified: post._updatedAt,
                  wordCount: post.words ?? undefined,
                  inLanguage: "en",
                  isPartOf: { "@id": absolute(`${list}#blog`) },
                  author: { "@id": personId },
                  publisher: { "@id": personId },
                },
                person(settings),
                breadcrumbs([{ name: "WOWEN", path: "/" }, { name: blog, path: list }, { name: title, path: `${list}/${slug}` }]),
              ]}
            />
            <article className="post">
              <BackLink href={list}>{blog}</BackLink>
              <ViewTransition name={`title-${slug}`} share="moving-title" default="none"><h1 className="display">{title}</h1></ViewTransition>
              {post.picture?.asset && (
                <ViewTransition name={`picture-${slug}`} share="moving-picture" default="none">
                  <Drifting><Picture picture={post.picture} ratio={[16, 9]} sizes="100vw" isFirst /></Drifting>
                </ViewTransition>
              )}
              <div className="body">
                <div className="facts meta text-label-13"><PostMeta post={post} /></div>
                <RichText value={post.body} hasLead />
              </div>
              {next
                ? <NextLink href={`${list}/${next.slug}`} slug={next.slug} label="Next" text={next.title ?? ""} isLit />
                : <NextLink href={list} label={page?.ending?.label} text={page?.ending?.text ?? blog} isLit />}
            </article>
          </main>
        );
      }}
    </Content>
  );
}
