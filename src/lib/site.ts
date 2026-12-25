export const siteUrl = "https://www.wowen.se";
export const siteName = "WOWEN®";
export const owner = "Emma Hager";

/** A path on the site as a whole address. */
export const absolute = (path: string) => new URL(path, siteUrl).href;
