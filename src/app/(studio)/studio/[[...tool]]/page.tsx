import { Studio } from "./studio";

export const generateStaticParams = () => [{ tool: [] }];

/** Sanity Studio, where the texts and pictures of the site are edited. */
export default function StudioPage() {
  return <Studio />;
}
