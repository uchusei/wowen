"use client";

import { svSELocale } from "@sanity/locale-sv-se";
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { apiVersion, dataset, projectId, studioPath } from "./src/sanity/env";
import { resolve } from "./src/sanity/presentation";
import { schemaTypes, singletons } from "./src/sanity/schema";
import { structure } from "./src/sanity/structure";

export default defineConfig({
  title: "WOWEN",
  projectId,
  dataset,
  basePath: studioPath,
  schema: { types: schemaTypes },
  document: { singletons },
  plugins: [
    structureTool({ structure, title: "Innehåll" }),
    presentationTool({
      title: "Förhandsvisning",
      resolve,
      previewUrl: { previewMode: { enable: "/api/draft-mode/enable" } },
    }),
    visionTool({ defaultApiVersion: apiVersion, title: "Frågor (GROQ)" }),
    svSELocale(),
  ],
});
