import "server-only";
import { defineLive, resolvePerspectiveFromCookies, type LivePerspective } from "next-sanity/live";
import { cookies, draftMode } from "next/headers";
import { client } from "./client";

// The token is only used in Draft Mode. The site is built and shown without it.
const token = process.env.SANITY_API_READ_TOKEN || false;

export const { sanityFetch, SanityLive } = defineLive({ client, serverToken: token, browserToken: token, strict: true });

/** Which version of the content to show: what is published, or the drafts seen from the Studio. */
export type Version = { perspective: LivePerspective; stega: boolean };

export const published: Version = { perspective: "published", stega: false };

export async function getVersion(): Promise<Version> {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return published;
  const perspective = await resolvePerspectiveFromCookies({ cookies: await cookies() });
  return { perspective: perspective ?? "drafts", stega: true };
}
