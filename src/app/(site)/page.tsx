import type { Metadata } from "next";
import { toPlainText } from "next-sanity";
import { Content } from "@/components/content";
import { JsonLd } from "@/components/json-ld";
import { ShortText } from "@/components/rich-text";
import { pageMetadata, shorten } from "@/lib/metadata";
import { owner, siteName } from "@/lib/site";
import { person, website } from "@/lib/structured-data";
import { getHome, getSettings } from "@/sanity/lib/content";
import { getVersion } from "@/sanity/lib/live";

export async function generateMetadata(): Promise<Metadata> {
  const version = { ...await getVersion(), stega: false };
  const [home, settings] = await Promise.all([getHome(version), getSettings(version)]);
  return pageMetadata({
    version,
    path: "/",
    title: `${siteName} – ${owner}`,
    fullTitle: `${siteName} – ${owner}`,
    description: settings?.description ?? shorten(home?.text && toPlainText(home.text)),
    seo: home?.seo,
  });
}

export default function HomePage() {
  return (
    <Content>
      {async (version) => {
        const [home, settings] = await Promise.all([getHome(version), getSettings(version)]);
        return (
          <main className="intro home">
            <JsonLd graph={[website(settings), person(settings)]} />
            <h1 className="display">{home?.heading}</h1>
            <div className="details"><ShortText value={home?.text} /></div>
          </main>
        );
      }}
    </Content>
  );
}
