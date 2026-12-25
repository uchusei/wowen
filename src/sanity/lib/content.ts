import "server-only";
import type { QueryParams } from "next-sanity";
import { cacheLife } from "next/cache";
import { sanityFetch, type Version } from "./live";
import {
  behindTheSeamsQuery, deepScrollingQuery, homeQuery, looseThreadsQuery, postQuery, postsQuery, projectQuery, projectsQuery, redirectQuery,
  settingsQuery,
} from "./queries";

/** Everything from Sanity carries this tag, so that publishing anything updates every page it is shown on. */
export const contentTag = "sanity";

/** Kept until something is published. The hour is a safety net, for when Sanity cannot reach the site. */
async function read<const Query extends string>(query: Query, { perspective, stega }: Version, params: QueryParams = {}) {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600 });
  const { data } = await sanityFetch({ query, params, perspective, stega, tags: [contentTag] });
  return data;
}

export const getSettings = (version: Version) => read(settingsQuery, version);
export const getHome = (version: Version) => read(homeQuery, version);
export const getBehindTheSeams = (version: Version) => read(behindTheSeamsQuery, version);
export const getDeepScrolling = (version: Version) => read(deepScrollingQuery, version);
export const getPosts = (version: Version) => read(postsQuery, version);
export const getPost = (version: Version, slug: string) => read(postQuery, version, { slug });
export const getLooseThreads = (version: Version) => read(looseThreadsQuery, version);
export const getProjects = (version: Version) => read(projectsQuery, version);
export const getProject = (version: Version, slug: string) => read(projectQuery, version, { slug });
export const getRedirect = (version: Version, path: string) => read(redirectQuery, version, { path });
