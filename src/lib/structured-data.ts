import type { BreadcrumbList, Person, WebSite } from "schema-dts";
import type { SettingsQueryResult } from "@/sanity/types";
import { absolute, owner, siteName, siteUrl } from "./site";

export const personId = absolute("/#person");
export const websiteId = absolute("/#website");

export const person = (settings: SettingsQueryResult): Person => ({
  "@type": "Person",
  "@id": personId,
  name: owner,
  url: absolute("/behind-the-seams"),
  sameAs: settings?.contactLinks?.flatMap(({ url }) => (url?.startsWith("http") ? [url] : [])),
});

export const website = (settings: SettingsQueryResult): WebSite => ({
  "@type": "WebSite",
  "@id": websiteId,
  name: siteName,
  alternateName: "WOWEN",
  url: siteUrl,
  description: settings?.description ?? undefined,
  inLanguage: "en",
  publisher: { "@id": personId },
});

/** The way to a page, from the start of the site. */
export const breadcrumbs = (steps: { name: string; path: string }[]): BreadcrumbList => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map(({ name, path }, index) => ({ "@type": "ListItem", position: index + 1, name, item: absolute(path) })),
});
