import type { Metadata } from "next";
import Link from "next/link";
import { siteName } from "@/lib/site";

export const metadata: Metadata = { title: `Page not found – ${siteName}`, robots: { index: false } };

export default function NotFound() {
  return (
    <main className="intro home">
      <h1 className="display">Page not found</h1>
      <div className="details"><p><Link className="text-link" href="/">Back to the start</Link></p></div>
    </main>
  );
}
