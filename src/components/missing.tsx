import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { Suspense } from "react";
import { siteName } from "@/lib/site";
import { getRedirect } from "@/sanity/lib/content";
import type { Version } from "@/sanity/lib/live";

const title = <title>{`Page not found – ${siteName}`}</title>;

const text = (
  <main className="intro home">
    <h1 className="display">Page not found</h1>
    <div className="details"><p><Link className="text-link" href="/">Back to the start</Link></p></div>
  </main>
);

/** What is shown at an address that does not exist. */
export const MissingPage = () => <>{title}{text}</>;

function NotFound(): never {
  notFound();
}

/** Sends an address without a page to where Sanity says it has moved, or tells that it does not exist. */
export async function Missing({ version, path }: { version: Version; path: string }) {
  const moved = await getRedirect(version, path);
  if (!moved?.destination) {
    // Without this boundary, Next.js answers 404 with an empty page that only JavaScript can fill.
    // The title stands outside of it, because React leaves out titles inside a fallback.
    return <>{title}<Suspense fallback={text}><NotFound /></Suspense></>;
  }
  if (moved.isPermanent === false) redirect(moved.destination);
  permanentRedirect(moved.destination);
}
