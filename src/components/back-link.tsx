"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { returnToList } from "@/lib/list-position";

/** Leads back to a list, at the place where it was left. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link className="back text-label-13 text-color-tertiary" href={href} scroll={false} onNavigate={() => returnToList(href)}>
      <svg aria-hidden="true" viewBox="0 0 12 12"><path d="M7.5 2.5 4 6l3.5 3.5" /></svg>
      {children}
    </Link>
  );
}
