"use client";

import dynamic from "next/dynamic";

// Loaded when a preview is shown, and never by visitors.
export const VisualEditing = dynamic(() => import("next-sanity/visual-editing/client-component").then((module) => module.VisualEditing), { ssr: false });
export const LeavePreview = dynamic(() => import("./leave-preview").then((module) => module.LeavePreview), { ssr: false });
