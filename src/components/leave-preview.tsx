"use client";

import { useIsPresentationTool } from "next-sanity/hooks";

/** Outside the Studio, a preview of drafts needs a way out. */
export function LeavePreview() {
  if (useIsPresentationTool() !== false) return null;
  return <form action="/api/draft-mode/disable"><button className="leave-preview text-label-13">Leave preview</button></form>;
}
