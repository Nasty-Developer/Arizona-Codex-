import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "coverage/**", "functions/**", "scripts/**"] },
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    rules: {
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
    },
  },
  {
    // These components intentionally hydrate client-only state (theme, cart,
    // saved IDs) from storage after mount so server and client markup match.
    files: ["src/lib/store/demo-store.tsx", "src/components/brand/brand-intro.tsx", "src/components/search/search-view.tsx"],
    rules: { "react-hooks/set-state-in-effect": "off" },
  },
];

export default config;
