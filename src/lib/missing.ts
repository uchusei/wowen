import { notFound, permanentRedirect, redirect } from "next/navigation";
import { getRedirect } from "@/sanity/lib/content";
import type { Version } from "@/sanity/lib/live";

/** Next.js needs one address to build even when nothing is written yet. This one leads nowhere. */
export const placeholder = "__placeholder__";

/** Sends an address without a page to where Sanity says it has moved, or to the page that says it does not exist. */
export async function handleMissing(version: Version, path: string): Promise<never> {
  const moved = await getRedirect(version, path);
  if (!moved?.destination) notFound();
  if (moved.isPermanent === false) redirect(moved.destination);
  permanentRedirect(moved.destination);
}
