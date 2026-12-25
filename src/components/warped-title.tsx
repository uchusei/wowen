"use client";

import { useEffect, useRef } from "react";
import { warpTitle } from "@/lib/warp-title";

/** The title of Deep Scrolling. While it moves, a canvas draws it in place of the text. */
export function WarpedTitle({ children }: { children: string }) {
  const title = useRef<HTMLHeadingElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!title.current || !canvas.current) return;
    const page = title.current.closest("section");
    return warpTitle(title.current, canvas.current, () => page?.querySelector(".titles")?.getBoundingClientRect().top ?? innerHeight);
  }, [children]);

  return <h1 ref={title} className="display warped">{children}<canvas ref={canvas} aria-hidden="true" /></h1>;
}
