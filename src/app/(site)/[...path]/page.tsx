import { Content } from "@/components/content";
import { handleMissing, placeholder } from "@/lib/missing";

/** An address is built whole before it is answered, so that a missing or moved page is told as such from the first visit. */
export const ensureStatic = "navigation";

export const generateStaticParams = () => [{ path: [placeholder] }];

/** Every address without a page of its own ends up here, and is sent on if it has moved. */
export default function MissingPage({ params }: PageProps<"/[...path]">) {
  return <Content>{async (version) => handleMissing(version, `/${(await params).path.map(decodeURIComponent).join("/")}`)}</Content>;
}
