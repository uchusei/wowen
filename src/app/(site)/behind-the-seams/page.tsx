import type { Metadata } from "next";
import { toPlainText } from "next-sanity";
import { notFound } from "next/navigation";
import { Content } from "@/components/content";
import { JsonLd } from "@/components/json-ld";
import { NextLink } from "@/components/next-link";
import { RichText } from "@/components/rich-text";
import { Seam } from "@/components/seam";
import { pageMetadata, shorten } from "@/lib/metadata";
import { absolute } from "@/lib/site";
import { breadcrumbs, person, personId, websiteId } from "@/lib/structured-data";
import { getBehindTheSeams, getSettings } from "@/sanity/lib/content";
import { getVersion } from "@/sanity/lib/live";

const path = "/behind-the-seams";

export async function generateMetadata(): Promise<Metadata> {
  const version = { ...await getVersion(), stega: false };
  const page = await getBehindTheSeams(version);
  const text = page?.opening?.filter((block) => block._type === "block");
  return pageMetadata({ version, path, title: page?.title ?? "Behind the Seams", description: shorten(text && toPlainText(text)), seo: page?.seo });
}

export default function BehindTheSeamsPage() {
  return (
    <Content>
      {async (version) => {
        const [page, settings] = await Promise.all([getBehindTheSeams(version), getSettings(version)]);
        if (!page?.title) notFound();
        const { title, facts, opening, body, ending } = page;
        return (
          <main className="blog seams">
            <JsonLd
              graph={[
                { "@type": "ProfilePage", url: absolute(path), name: title, dateModified: page._updatedAt, isPartOf: { "@id": websiteId }, mainEntity: { "@id": personId } },
                person(settings),
                breadcrumbs([{ name: "WOWEN", path: "/" }, { name: title, path }]),
              ]}
            />
            <Seam title={title}>
              <div className="body">
                {facts?.length ? <ul className="facts meta text-label-13">{facts.map((fact) => <li key={fact}>{fact}</li>)}</ul> : null}
                <RichText value={opening} hasLead />
              </div>
            </Seam>
            {body && <div className="body"><RichText value={body} /></div>}
            {ending?.text && ending.link?.href && <NextLink href={ending.link.href} label={ending.label} text={ending.text} isLit />}
          </main>
        );
      }}
    </Content>
  );
}
