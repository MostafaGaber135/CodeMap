import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Pages must not depend on the account service: it can be missing, down or replaced.
    files: ["src/**"],
    ignores: ["src/interview/account/supabase-backend.ts"],
    rules: { "no-restricted-imports": ["error", { patterns: [{ group: ["@supabase/*"], message: "Only account/supabase-backend.ts talks to Supabase." }] }] },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
