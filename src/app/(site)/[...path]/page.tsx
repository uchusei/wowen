import { Content } from "@/components/content";
import { Missing } from "@/components/missing";
import { placeholder } from "@/lib/site";

/** An address is built whole before it is answered, so that a missing or moved page is told as such from the first visit. */
export const ensureStatic = "navigation";

export const generateStaticParams = () => [{ path: [placeholder] }];

/** Every address without a page of its own ends up here, and is sent on if it has moved. */
export default function UnknownPage({ params }: PageProps<"/[...path]">) {
  return <Content>{async (version) => <Missing version={version} path={`/${(await params).path.map(decodeURIComponent).join("/")}`} />}</Content>;
}
