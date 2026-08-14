// eslint.config.mjs
// Flat-config ESLint setup (ESLint 9 / Next.js 16). FlatCompat bridges
// Next's classic "next/core-web-vitals" + "next/typescript" configs into
// the flat-config format `next lint` expects.

import { FlatCompat } from "@eslint/eslintrc";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    ignores: [".next/**", "node_modules/**", "public/**"],
  },
];

export default eslintConfig;
