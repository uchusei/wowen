import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { perspectiveChangeAction, variantChangeAction } from "next-sanity/visual-editing/server-actions";
import { draftMode } from "next/headers";
import Link from "next/link";
import { Content } from "@/components/content";
import { Footer } from "@/components/footer";
import { Ground } from "@/components/ground";
import { LeavePreview, VisualEditing } from "@/components/preview-tools";
import { siteUrl } from "@/lib/site";
import { SanityLive } from "@/sanity/lib/live";
import "@/styles/site.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "WOWEN",
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { isEnabled: isPreview } = await draftMode();
  return (
    <html lang="en" data-theme="dark">
      <body>
        <a className="skip-link text-label-13" href="#main-content">Skip to content</a>
        <Ground />
        <div className="page-shell">
          <header className="site-header">
            <Link className="wordmark" href="/" aria-label="WOWEN home">
              {/* eslint-disable-next-line @next/next/no-img-element -- A small vector that needs no resizing. */}
              <img src="/wowen-logo.svg" alt="" width={3133} height={960} />
            </Link>
          </header>
          {/* Not on the page itself: Next.js keeps the pages you have left, and an id may only stand in one place. */}
          <div id="main-content" tabIndex={-1} />
          {children}
          <Content>{(version) => <Footer version={version} />}</Content>
        </div>
        {isPreview ? (
          <>
            {/* Changes show while you write, and what you click on opens in the Studio. */}
            <SanityLive includeDrafts />
            <VisualEditing onPerspectiveChange={perspectiveChangeAction} onVariantChange={variantChangeAction} />
            <LeavePreview />
          </>
        ) : (
          <Analytics />
        )}
      </body>
    </html>
  );
}
