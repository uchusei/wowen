"use client";

import { useEffect, useRef } from "react";
import { isCalm, onScroll } from "@/lib/motion";

/** The WOWEN grain: behind everything, and once more at the top, where the page sinks into it before the logotype. */
export function Ground() {
  const ground = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);

  // The grain lives while you scroll, and is still while you read.
  useEffect(() => {
    if (isCalm()) return;
    let lastY = scrollY;
    let lastTime = 0;
    return onScroll(() => {
      const now = performance.now();
      if (scrollY === lastY || now - lastTime < 60) return;
      lastY = scrollY;
      lastTime = now;
      const position = `${Math.floor(Math.random() * 300)}px ${Math.floor(Math.random() * 300)}px`;
      for (const { current } of [ground, veil]) current?.style.setProperty("background-position", position);
    });
  }, []);

  return (
    <>
      <div ref={ground} className="ground" />
      <div ref={veil} className="veil" />
    </>
  );
}
