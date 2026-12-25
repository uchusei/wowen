import type { Graph } from "schema-dts";

/** Tells search engines what a page is about. */
export function JsonLd({ graph }: { graph: Graph["@graph"] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
