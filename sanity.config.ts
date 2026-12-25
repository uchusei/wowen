"use client";

import { svSELocale } from "@sanity/locale-sv-se";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { dataset, projectId, studioPath } from "./src/sanity/env";
import { resolve } from "./src/sanity/presentation";
import { schemaTypes, singletons } from "./src/sanity/schema";
import { structure } from "./src/sanity/structure";
import { wording } from "./src/sanity/wording";

export default defineConfig({
  title: "WOWEN",
  projectId,
  dataset,
  basePath: studioPath,
  schema: { types: schemaTypes },
  document: { singletons, comments: { enabled: false } },
  plugins: [
    structureTool({ structure, title: "Innehåll" }),
    presentationTool({
      title: "Förhandsvisning",
      resolve,
      previewUrl: { previewMode: { enable: "/api/draft-mode/enable" } },
    }),
    svSELocale(),
  ],
  i18n: { bundles: wording },
  // Made for teams that plan and approve together.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
});
