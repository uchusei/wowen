import type { Metadata } from "next";
import { Content } from "@/components/content";
import { JsonLd } from "@/components/json-ld";
import { ProjectList } from "@/components/project-list";
import { PulledTitle } from "@/components/pulled-title";
import { pageMetadata } from "@/lib/metadata";
import { absolute } from "@/lib/site";
import { breadcrumbs, personId, websiteId } from "@/lib/structured-data";
import { getLooseThreads, getProjects } from "@/sanity/lib/content";
import { getVersion } from "@/sanity/lib/live";

const path = "/loose-threads";
const name = "Loose Threads";

export async function generateMetadata(): Promise<Metadata> {
  const version = { ...await getVersion(), stega: false };
  const page = await getLooseThreads(version);
  return pageMetadata({ version, path, title: page?.title ?? name, description: page?.intro, seo: page?.seo });
}

export default function LooseThreadsPage() {
  return (
    <Content>
      {async (version) => {
        const [page, projects] = await Promise.all([getLooseThreads(version), getProjects(version)]);
        const title = page?.title ?? name;
        return (
          <main className="blog threads">
            <JsonLd
              graph={[
                {
                  "@type": "CollectionPage",
                  url: absolute(path),
                  name: title,
                  description: page?.intro ?? undefined,
                  isPartOf: { "@id": websiteId },
                  author: { "@id": personId },
                  mainEntity: {
                    "@type": "ItemList",
                    itemListElement: projects.map((project, index) => ({ "@type": "ListItem", position: index + 1, name: project.name ?? "", url: absolute(`${path}/${project.slug}`) })),
                  },
                },
                breadcrumbs([{ name: "WOWEN", path: "/" }, { name: title, path }]),
              ]}
            />
            <section>
              <div className="intro">
                <PulledTitle>{title}</PulledTitle>
                <div className="details">{page?.intro && <p>{page.intro}</p>}</div>
              </div>
              {projects.length > 0 && <ProjectList projects={projects.map((project) => ({ slug: project.slug, name: project.name ?? "", line: project.line }))} />}
            </section>
          </main>
        );
      }}
    </Content>
  );
}
