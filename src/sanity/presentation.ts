import { defineDocuments, defineLocations, type PresentationPluginOptions } from "sanity/presentation";

const page = (title: string, href: string) => defineLocations({ locations: [{ title, href }] });

/** Which page of the site a document is shown on, and the other way around. */
export const resolve: PresentationPluginOptions["resolve"] = {
  mainDocuments: defineDocuments([
    { route: "/", type: "home" },
    { route: "/behind-the-seams", type: "behindTheSeams" },
    { route: "/deep-scrolling", type: "deepScrolling" },
    { route: "/loose-threads", type: "looseThreads" },
    { route: "/deep-scrolling/:slug", filter: `_type == "post" && slug.current == $slug` },
    { route: "/loose-threads/:slug", filter: `_type == "project" && slug.current == $slug` },
  ]),
  locations: {
    home: page("Startsidan", "/"),
    behindTheSeams: page("Behind the Seams", "/behind-the-seams"),
    deepScrolling: page("Deep Scrolling", "/deep-scrolling"),
    looseThreads: page("Loose Threads", "/loose-threads"),
    settings: defineLocations({ message: "Syns på alla sidor", tone: "positive" }),
    post: defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (post) => ({
        locations: [
          ...(post?.slug ? [{ title: post.title || "Utan titel", href: `/deep-scrolling/${post.slug}` }] : []),
          { title: "Deep Scrolling", href: "/deep-scrolling" },
        ],
      }),
    }),
    project: defineLocations({
      select: { title: "name", slug: "slug.current" },
      resolve: (project) => ({
        locations: [
          ...(project?.slug ? [{ title: project.title || "Utan namn", href: `/loose-threads/${project.slug}` }] : []),
          { title: "Loose Threads", href: "/loose-threads" },
        ],
      }),
    }),
  },
};
