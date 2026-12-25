import { parseBody } from "next-sanity/webhook";
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { contentTag } from "@/sanity/lib/content";

/** Called by Sanity when something is published, changed, or removed. Every page is then built anew when it is next asked for. */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return new Response("SANITY_REVALIDATE_SECRET is missing", { status: 503 });
  // Waits a few seconds, until the new content has reached the fast copies that the site reads from.
  const { isValidSignature } = await parseBody(request, secret, true);
  if (!isValidSignature) return new Response("Invalid signature", { status: 401 });
  revalidateTag(contentTag, { expire: 0 });
  return Response.json({ revalidated: true });
}
