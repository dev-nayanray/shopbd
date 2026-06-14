import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";
import importPlugin from "eslint-plugin-import";

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    plugins: {
      import: importPlugin,
    },
    rules: {
      // ─── Strict TypeScript rules ───────────────────────────────
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/no-non-null-assertion": "warn",
      "@typescript-eslint/ban-ts-comment": "warn",
      "@typescript-eslint/prefer-as-const": "error",

      // ─── General JavaScript strict rules ───────────────────────
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-debugger": "error",
      "no-unused-vars": "off", // handled by @typescript-eslint/no-unused-vars
      "no-undef": "off", // TypeScript compiler handles this; avoids false positives for React/NodeJS globals
      "no-unreachable": "error",
      "no-empty": "warn",
      "no-irregular-whitespace": "error",
      "no-case-declarations": "off",
      "no-fallthrough": "warn",
      "no-mixed-spaces-and-tabs": "error",
      "no-redeclare": ["error", { builtinGlobals: false }],
      "no-useless-escape": "warn",
      "prefer-const": "error",

      // ─── React rules ───────────────────────────────────────────
      "react-hooks/exhaustive-deps": "warn",
      "react-hooks/purity": "off",
      "react/no-unescaped-entities": "off",
      "react/display-name": "off",
      "react/prop-types": "off",
      "react-compiler/react-compiler": "off",

      // ─── Next.js rules ─────────────────────────────────────────
      "@next/next/no-img-element": "off",
      "@next/next/no-html-link-for-pages": "off",

      // ─── Import ordering rules ─────────────────────────────────
      "import/order": [
        "error",
        {
          groups: [
            "builtin",   // Node built-ins
            "external",  // npm packages
            "internal",  // alias imports (@/*)
            "parent",    // ../  imports
            "sibling",   // ./   imports
            "index",     // ./index imports
            "type",      // type-only imports
          ],
          "newlines-between": "never",
          alphabetize: {
            order: "asc",
            caseInsensitive: true,
          },
        },
      ],
      "import/no-duplicates": "error",
    },
  },
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "examples/**",
      "skills",
      "prisma/**",
      "mini-services/**",
      "tailwind.config.ts",
    ],
  },
];

export default eslintConfig;
