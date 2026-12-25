"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, isCalm, onScroll } from "@/lib/motion";

/** The large picture at the top of a page. It moves a little slower than the page. */
export function Drifting({ children }: { children: ReactNode }) {
  const picture = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = picture.current;
    if (!element || isCalm()) return;
    return onScroll(() => {
      const { top, height } = element.getBoundingClientRect();
      element.style.setProperty("--drift", `${-13 * clamp((innerHeight - top) / (innerHeight + height))}%`);
    });
  }, []);

  return <span ref={picture} className="picture">{children}</span>;
}
