import type { SanityImageSource } from "@sanity/image-url";
import type { Metadata } from "next";
import { getSettings } from "@/sanity/lib/content";
import { urlFor } from "@/sanity/lib/image";
import type { Version } from "@/sanity/lib/live";
import type { Seo } from "@/sanity/types";
import { absolute, siteName } from "./site";

const size = { width: 1200, height: 630 };

/** A picture from Sanity in the size that is shown when a page is shared. */
export const shareImage = (image: SanityImageSource) => urlFor(image).width(size.width).height(size.height).fit("crop").format("jpg").quality(90).url();

type PageMetadata = {
  version: Version;
  path: string;
  title: string;
  /** The whole browser title, where it is not the page title followed by the site name. */
  fullTitle?: string;
  /** Used when nothing is written under "Sök och delning" in the Studio. */
  description?: string | null;
  image?: (SanityImageSource & { asset?: unknown; alt?: string }) | null;
  seo?: Seo | null;
  article?: { publishedTime?: string; modifiedTime?: string };
};

/** Next.js replaces nested metadata objects per route, so every page needs its complete social metadata. */
export async function pageMetadata({ version, path, title, fullTitle, description, image, seo, article }: PageMetadata): Promise<Metadata> {
  const settings = await getSettings(version);
  const wholeTitle = seo?.title ? `${seo.title} – ${siteName}` : fullTitle ?? `${title} – ${siteName}`;
  const summary = seo?.description ?? description?.trim() ?? settings?.description ?? undefined;
  const source = [seo?.image, image, settings?.image].find((candidate) => candidate?.asset);
  const images = [{ url: source ? shareImage(source) : "/wowen-og-1200x630.png", ...size, alt: (source && "alt" in source && source.alt) || title }];
  const social = { title: seo?.title ?? title, description: summary, images };
  return {
    title: { absolute: wholeTitle },
    description: summary,
    alternates: { canonical: path },
    robots: seo?.isHidden ? { index: false } : undefined,
    openGraph: { ...social, url: path, siteName, locale: "en_US", ...(article ? { type: "article", authors: [absolute("/behind-the-seams")], ...article } : { type: "website" }) },
    twitter: { ...social, card: "summary_large_image" },
  };
}

/** The first sentences of a longer text, without cutting a word in two. */
export function shorten(text: string | null | undefined, longest = 160) {
  const line = text?.replace(/\s+/g, " ").trim();
  if (!line || line.length <= longest) return line;
  return `${line.slice(0, longest).replace(/\s+\S*$/, "").replace(/[,;:–-]$/, "")} …`;
}
