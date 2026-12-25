"use client";

import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { useListPosition } from "@/lib/list-position";
import { clamp, mix, onScroll } from "@/lib/motion";

/** The projects, one row each. The one in the middle of the screen is lit. */
export function ProjectList({ projects }: { projects: { slug: string; name: string; line: string | null }[] }) {
  const list = useRef<HTMLOListElement>(null);
  const [lit, setLit] = useState(0);
  useListPosition("/loose-threads");

  useEffect(() => {
    const element = list.current;
    if (!element) return;
    return onScroll(() => {
      const depth = document.documentElement.scrollHeight - innerHeight;
      const middle = innerHeight * mix(0.5, 0.62, depth > 0 ? clamp(scrollY / depth) : 0);
      const gaps = [...element.querySelectorAll("a")].map((link) => {
        const { top, bottom } = link.getBoundingClientRect();
        return Math.max(top - middle, middle - bottom, 0);
      });
      setLit(gaps.indexOf(Math.min(...gaps)));
    });
  }, []);

  return (
    <ol ref={list} className="projects">
      {projects.map(({ slug, name, line }, index) => (
        <li key={slug}>
          <Link href={`/loose-threads/${slug}`} prefetch className={index === lit ? "is-lit" : undefined} onPointerEnter={() => setLit(index)} onFocus={() => setLit(index)}>
            <ViewTransition name={`title-${slug}`} share="moving-title" default="none"><h2 className="project-name">{name}</h2></ViewTransition>
            {line && <p className="project-text text-copy-16">{line}</p>}
          </Link>
        </li>
      ))}
    </ol>
  );
}
