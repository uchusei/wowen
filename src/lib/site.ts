export const siteUrl = "https://www.wowen.se";
export const siteName = "WOWEN®";
export const owner = "Emma Hager";

/** A path on the site as a whole address. */
export const absolute = (path: string) => new URL(path, siteUrl).href;

/** Next.js needs one address to build even when nothing is written yet. This one leads nowhere. */
export const placeholder = "__placeholder__";
