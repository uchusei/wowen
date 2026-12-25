"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { sewSeam } from "@/lib/sew-seam";

/** The page is sewn together through its title, and opens on what is behind it. */
export function Seam({ title, children }: { title: string; children: ReactNode }) {
  const seam = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const behind = useRef<HTMLDivElement>(null);
  const thread = useRef<SVGPathElement>(null);

  useEffect(() => {
    if (!seam.current || !stage.current || !heading.current || !behind.current || !thread.current) return;
    return sewSeam({ seam: seam.current, stage: stage.current, title: heading.current, behind: behind.current, thread: thread.current });
  }, [title]);

  return (
    <section ref={seam} className="seam">
      <div ref={stage} className="stage">
        <div className="seam-upper"><h1 ref={heading} className="display">{title}</h1></div>
        <div className="seam-lower" aria-hidden="true"><div className="display">{title}</div></div>
        <svg className="seam-thread" aria-hidden="true"><path ref={thread} /></svg>
        <div ref={behind} className="behind">{children}</div>
      </div>
    </section>
  );
}
