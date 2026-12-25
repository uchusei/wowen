"use client";

import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition, type ReactNode } from "react";
import { useListPosition } from "@/lib/list-position";
import { clamp, isCalm, onScroll } from "@/lib/motion";

export type PostItem = { slug: string; title: string; summary: string; meta: ReactNode; picture: ReactNode };

/** The posts, to sink into. The one in the middle of the screen is lit, with its picture beside it. */
export function PostList({ posts }: { posts: PostItem[] }) {
  const dive = useRef<HTMLDivElement>(null);
  const [{ lit, direction }, setLit] = useState({ lit: 0, direction: "down" });
  const light = (index: number) => setLit((last) => (last.lit === index ? last : { lit: index, direction: index < last.lit ? "up" : "down" }));
  useListPosition("/deep-scrolling");

  useEffect(() => {
    const element = dive.current;
    if (!element) return;
    const beside = element.parentElement?.querySelector<HTMLElement>(".details");
    return onScroll(() => {
      const depth = document.documentElement.scrollHeight - innerHeight;
      const middle = innerHeight * (0.42 + (depth > 0 ? clamp(scrollY / depth) : 0) * 0.2);
      const gaps = [...element.querySelectorAll(".titles a")].map((link) => {
        const { top, bottom } = link.getBoundingClientRect();
        return Math.max(top - middle, middle - bottom, 0);
      });
      light(gaps.indexOf(Math.min(...gaps)));
      // On a phone the title is drawn out over the text below it, which makes way.
      if (!isCalm()) beside?.style.setProperty("--sunk", `${clamp(scrollY / (innerHeight * 0.045))}`);
    });
  }, []);

  return (
    <div ref={dive} className="dive">
      <ol className="titles">
        {posts.map(({ slug, title, meta }, index) => (
          <li key={slug}>
            <Link href={`/deep-scrolling/${slug}`} prefetch className={index === lit ? "is-lit" : undefined} onPointerEnter={() => light(index)} onFocus={() => light(index)}>
              <p className="meta text-label-13">{meta}</p>
              <ViewTransition name={`title-${slug}`} share="moving-title" default="none"><h2 className="large">{title}</h2></ViewTransition>
            </Link>
          </li>
        ))}
      </ol>
      <div className="panel" aria-hidden="true" data-direction={direction}>
        {posts.map(({ slug, summary, meta, picture }, index) => (
          <div key={slug} className={index === lit ? "panel-item is-lit" : "panel-item"}>
            {index === lit
              ? <ViewTransition name={`picture-${slug}`} share="moving-picture" default="none"><span className="picture">{picture}</span></ViewTransition>
              : <span className="picture">{picture}</span>}
            <p className="meta text-label-13">{meta}</p>
            <p className="text-copy-16">{summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
