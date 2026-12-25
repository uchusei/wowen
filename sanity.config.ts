import { svSELocale } from "@sanity/locale-sv-se";
import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { siteUrl } from "./src/lib/site";
import { dataset, projectId } from "./src/sanity/env";
import { resolve } from "./src/sanity/presentation";
import { schemaTypes, singletons } from "./src/sanity/schema";
import { structure } from "./src/sanity/structure";
import { wording } from "./src/sanity/wording";

// Locally, the Studio shows the site that runs on the same computer.
const previewOrigin = process.env.NODE_ENV === "development" ? "http://localhost:3000" : siteUrl;

export default defineConfig({
  title: "WOWEN",
  projectId,
  dataset,
  schema: { types: schemaTypes },
  document: { singletons, comments: { enabled: false } },
  plugins: [
    structureTool({ structure, title: "Innehåll" }),
    presentationTool({
      title: "Förhandsvisning",
      resolve,
      previewUrl: { initial: previewOrigin, previewMode: { enable: "/api/draft-mode/enable" } },
    }),
    svSELocale(),
  ],
  i18n: { bundles: wording },
  // Made for teams that plan and approve together.
  releases: { enabled: false },
  scheduledDrafts: { enabled: false },
  tasks: { enabled: false },
});
