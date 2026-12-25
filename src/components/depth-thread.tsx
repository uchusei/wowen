"use client";

import { useEffect, useRef } from "react";
import { distance } from "@/lib/length";
import { clamp, onScroll } from "@/lib/motion";

/** The WOWEN stitches along the edge of the page. They show how deep you are. */
export function DepthThread() {
  const thread = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => onScroll(() => {
    if (!thread.current || !label.current) return;
    const depth = document.documentElement.scrollHeight - innerHeight;
    thread.current.style.setProperty("--thread", `${(depth > 0 ? clamp(scrollY / depth) : 0) * (innerHeight - 96)}px`);
    thread.current.classList.toggle("is-down", scrollY > 40);
    label.current.textContent = distance(Math.max(0, scrollY));
  }), []);

  return (
    <div ref={thread} className="thread" aria-hidden="true">
      <span className="thread-line" />
      <span ref={label} className="thread-depth text-label-12" />
    </div>
  );
}
