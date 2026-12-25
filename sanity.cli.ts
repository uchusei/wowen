import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./src/sanity/env";

export default defineCliConfig({
  api: { projectId, dataset },
  // The Studio at www.wowen.se/studio, as it is listed at Sanity.
  deployment: { appId: "d27v9bl3sk6tkedsdlyhblwn" },
  typegen: {
    path: "./src/**/*.{ts,tsx}",
    schema: "./src/sanity/extracted-schema.json",
    generates: "./src/sanity/types.ts",
  },
});
