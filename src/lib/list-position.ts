import { useLayoutEffect } from "react";
import { onScroll } from "./motion";

const positions = new Map<string, number>();
let returning: string | null = null;

/** Tells the list that it is reached by the way back, and not from its beginning. */
export function returnToList(path: string) {
  returning = path;
}

/** Remembers how far down a list you were, for when you come back to it. */
export function useListPosition(path: string) {
  useLayoutEffect(() => {
    if (returning === path) scrollTo({ top: positions.get(path) ?? 0, behavior: "instant" });
    returning = null;
    // Leaving the list scrolls the page too, so the place is kept as it was one frame ago.
    return onScroll(() => positions.set(path, scrollY));
  }, [path]);
}
