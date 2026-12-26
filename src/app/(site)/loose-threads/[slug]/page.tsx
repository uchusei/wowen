import type { Metadata } from "next";
import { ViewTransition } from "react";
import { ArrowAfter } from "@/components/arrow";
import { BackLink } from "@/components/back-link";
import { Content } from "@/components/content";
import { Drifting } from "@/components/drifting";
import { JsonLd } from "@/components/json-ld";
import { Missing } from "@/components/missing";
import { NextLink } from "@/components/next-link";
import { Picture } from "@/components/picture";
import { PulledTitle } from "@/components/pulled-title";
import { RichText } from "@/components/rich-text";
import { SiteLink } from "@/components/site-link";
import { pageMetadata, shareImage } from "@/lib/metadata";
import { absolute, placeholder } from "@/lib/site";
import { breadcrumbs, person, personId } from "@/lib/structured-data";
import { getLooseThreads, getProject, getProjects, getSettings } from "@/sanity/lib/content";
import { getVersion, published } from "@/sanity/lib/live";

const list = "/loose-threads";

/** An address is built whole before it is answered, so that a missing or moved page is told as such from the first visit. */
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  const projects = await getProjects(published);
  return projects.length ? projects.map(({ slug }) => ({ slug })) : [{ slug: placeholder }];
}

export async function generateMetadata({ params }: PageProps<"/loose-threads/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const version = { ...await getVersion(), stega: false };
  const project = await getProject(version, slug);
  if (!project) return {};
  return pageMetadata({ version, path: `${list}/${slug}`, title: project.name ?? "", description: project.line, image: project.picture, seo: project.seo });
}

export default function ProjectPage({ params }: PageProps<"/loose-threads/[slug]">) {
  return (
    <Content>
      {async (version) => {
        const { slug } = await params;
        const [project, projects, page, settings] = await Promise.all([getProject(version, slug), getProjects(version), getLooseThreads(version), getSettings(version)]);
        if (!project) return <Missing version={version} path={`${list}/${slug}`} />;
        const name = project.name ?? "";
        const next = projects[(projects.findIndex((item) => item.slug === slug) + 1) % projects.length];
        const collection = page?.title ?? "Loose Threads";
        return (
          <main className="blog threads">
            <JsonLd
              graph={[
                {
                  "@type": "CreativeWork",
                  name,
                  description: project.seo?.description ?? project.line ?? undefined,
                  image: project.picture?.asset ? shareImage(project.picture) : undefined,
                  url: absolute(`${list}/${slug}`),
                  dateModified: project._updatedAt,
                  creator: { "@id": personId },
                },
                person(settings),
                breadcrumbs([{ name: "WOWEN", path: "/" }, { name: collection, path: list }, { name, path: `${list}/${slug}` }]),
              ]}
            />
            <article className="post">
              <BackLink href={list}>{collection}</BackLink>
              <ViewTransition name={`title-${slug}`} share="moving-title" default="none"><PulledTitle hasGreenThread>{name}</PulledTitle></ViewTransition>
              {project.line && <p className="project-line">{project.line}</p>}
              {project.picture?.asset && <Drifting><Picture picture={project.picture} ratio={[16, 9]} sizes="100vw" isFirst /></Drifting>}
              {(project.facts?.length || project.body) && (
                <div className="body">
                  {project.facts?.length ? (
                    <dl className="facts labelled text-label-13">
                      {project.facts.map(({ _key, label, text, url }) => (
                        <div key={_key}>
                          <dt>{label}</dt>
                          <dd>{url ? <SiteLink className="out" href={url}>{text}<ArrowAfter /></SiteLink> : text}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                  <RichText value={project.body} hasLead />
                </div>
              )}
              {next && next.slug !== slug && <NextLink href={`${list}/${next.slug}`} slug={next.slug} label="Next" text={next.name ?? ""} />}
            </article>
          </main>
        );
      }}
    </Content>
  );
}
