import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

type SiteLinkProps = ComponentPropsWithoutRef<"a"> & {
  href: string;
  /** Fetches the whole page ahead, so that what is shared between the pages can move from one to the other. */
  prefetch?: true;
};

/** A link to a page of the site, or out of it. Other sites open in a new tab. */
export function SiteLink({ href, prefetch, ...props }: SiteLinkProps) {
  if (href.startsWith("/")) return <Link href={href} prefetch={prefetch} {...props} />;
  return <a href={href} {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })} {...props} />;
}
