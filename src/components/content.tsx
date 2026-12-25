import { draftMode } from "next/headers";
import { Suspense, type ReactNode } from "react";
import { getVersion, published, type Version } from "@/sanity/lib/live";

type ContentProps = { children: (version: Version) => ReactNode | Promise<ReactNode> };

/** Shows what is published, ready before anyone asks for it. In Draft Mode, it shows the drafts from the Studio. */
export async function Content({ children }: ContentProps) {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return children(published);
  return <Suspense><Drafts>{children}</Drafts></Suspense>;
}

async function Drafts({ children }: ContentProps) {
  return children(await getVersion());
}
