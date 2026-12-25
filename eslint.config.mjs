import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "dist/**",
    ".sanity/**",
    "build/**",
    "next-env.d.ts",
    // Generated from the content types by npm run typegen.
    "src/sanity/types.ts",
  ]),
]);

export default eslintConfig;
