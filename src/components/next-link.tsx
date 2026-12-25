import { ViewTransition } from "react";
import { Lit } from "./lit";
import { SiteLink } from "./site-link";
import { splitWords } from "./split-words";

type NextLinkProps = {
  href: string;
  label?: string | null;
  text: string;
  /** Lets the title move to the top of the next page. */
  slug?: string;
  isLit?: boolean;
};

/** The large link at the end of a page. */
export function NextLink({ href, label, text, slug, isLit = false }: NextLinkProps) {
  const title = isLit ? <Lit as="h2" className="display">{splitWords(text)}</Lit> : <h2 className="display">{text}</h2>;
  return (
    <SiteLink className="next" href={href} prefetch={slug ? true : undefined}>
      {label && <p className="meta text-label-13">{label}</p>}
      {slug ? <ViewTransition name={`title-${slug}`} share="moving-title" default="none">{title}</ViewTransition> : title}
    </SiteLink>
  );
}
