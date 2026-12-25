"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";
import { SiteLink } from "./site-link";

/** Marks the part of the site you are in. */
export function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  return <SiteLink href={href} aria-current={href === `/${segment}` ? "page" : undefined}>{children}</SiteLink>;
}
