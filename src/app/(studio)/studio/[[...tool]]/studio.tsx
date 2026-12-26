"use client";

import { NextStudio } from "next-sanity/studio";
import { useSyncExternalStore } from "react";
import config from "../../../../../sanity.config";

const prefersDark = "(prefers-color-scheme: dark)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(prefersDark);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** Sanity 7.1 can end up with dark text colours on a light background when the computer changes between them. Being told which one to use, it does not. */
export function Studio() {
  const isDark = useSyncExternalStore(subscribe, () => window.matchMedia(prefersDark).matches, () => false);
  return <NextStudio config={config} scheme={isDark ? "dark" : "light"} />;
}
