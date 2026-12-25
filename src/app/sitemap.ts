import type { MetadataRoute } from "next";
import { absolute } from "@/lib/site";
import { getBehindTheSeams, getDeepScrolling, getHome, getLooseThreads, getPosts, getProjects } from "@/sanity/lib/content";
import { published } from "@/sanity/lib/live";

type Entry = { _updatedAt: string; isHidden?: boolean | null; seo?: { isHidden?: boolean } | null };

const latest = (...entries: (Entry | null)[]) => entries.flatMap((entry) => entry?._updatedAt ?? []).sort().at(-1);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [home, seams, deep, threads, posts, projects] = await Promise.all([
    getHome(published), getBehindTheSeams(published), getDeepScrolling(published), getLooseThreads(published), getPosts(published), getProjects(published),
  ]);
  const pages = [
    { path: "/", entry: home, lastModified: latest(home) },
    { path: "/behind-the-seams", entry: seams, lastModified: latest(seams) },
    { path: "/deep-scrolling", entry: deep, lastModified: latest(deep, ...posts) },
    { path: "/loose-threads", entry: threads, lastModified: latest(threads, ...projects) },
    ...posts.map((entry) => ({ path: `/deep-scrolling/${entry.slug}`, entry, lastModified: latest(entry) })),
    ...projects.map((entry) => ({ path: `/loose-threads/${entry.slug}`, entry, lastModified: latest(entry) })),
  ];
  const isHidden = (entry: Entry | null) => entry?.isHidden ?? entry?.seo?.isHidden;
  return pages.filter(({ entry }) => !isHidden(entry)).map(({ path, lastModified }) => ({ url: absolute(path), lastModified }));
}
