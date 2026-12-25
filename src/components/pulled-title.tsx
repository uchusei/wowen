"use client";

import { useEffect, useRef } from "react";
import { pullTitle } from "@/lib/pull-title";

/** The title of Loose Threads and of each project. On the way down it is pulled apart into threads. */
export function PulledTitle({ children, hasGreenThread = false }: { children: string; hasGreenThread?: boolean }) {
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const element = title.current;
    const page = element?.closest("main");
    if (!element || !page) return;
    // Up to the text beside it, or to the edge of the page.
    const edge = () => {
      const { left, right } = page.getBoundingClientRect();
      const beside = element.nextElementSibling?.matches(".details") && element.nextElementSibling.getBoundingClientRect();
      return beside && beside.left > left + 10 ? beside.left - parseFloat(getComputedStyle(element.parentElement ?? page).columnGap) : right;
    };
    return pullTitle(element, { edge, hasGreenThread });
  }, [children, hasGreenThread]);

  return <h1 ref={title} className="display pullable">{children}</h1>;
}
