import { defineCliConfig } from "sanity/cli";
import { dataset, projectId } from "./src/sanity/env";

export default defineCliConfig({
  api: { projectId, dataset },
  // Sanity keeps the hosted Studio on the latest version.
  deployment: { appId: "q0rxr6oug8sj3kcf40rmuc5d", autoUpdates: true },
  typegen: {
    path: "./src/**/*.{ts,tsx}",
    schema: "./src/sanity/extracted-schema.json",
    generates: "./src/sanity/types.ts",
  },
});
