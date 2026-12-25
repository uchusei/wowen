import { NextStudio } from "next-sanity/studio";
import config from "../../../../../sanity.config";

export const generateStaticParams = () => [{ tool: [] }];

/** Sanity Studio, where the texts and pictures of the site are edited. */
export default function StudioPage() {
  return <NextStudio config={config} />;
}
