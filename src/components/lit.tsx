"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, isCalm, onScroll } from "@/lib/motion";

type LitProps = { as: "blockquote" | "h2"; className?: string; children: ReactNode };

/** Large text that is lit word by word on the way down. The words come from `splitWords`. */
export function Lit({ as: Tag, className, children }: LitProps) {
  const element = useRef<HTMLQuoteElement & HTMLHeadingElement>(null);

  useEffect(() => {
    const text = element.current;
    if (!text || isCalm()) return;
    return onScroll(() => {
      const words = text.querySelectorAll<HTMLElement>(".word");
      const { top, height } = text.getBoundingClientRect();
      const reached = clamp((innerHeight * 0.86 - top) / (height + innerHeight * 0.3)) * (words.length + 3);
      words.forEach((word, index) => word.style.setProperty("--lit", `${clamp((reached - index) / 3) * 100}%`));
    });
  }, []);

  return <Tag ref={element} className={className}>{children}</Tag>;
}
