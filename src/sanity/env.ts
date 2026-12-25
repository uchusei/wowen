/** Which Sanity project the site reads from. Neither value is secret: both are part of every picture address. */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "rzvrxdao";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";
export const apiVersion = "2026-12-01";
export const studioPath = "/studio";
