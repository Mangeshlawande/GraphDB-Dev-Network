// tailwind.config.ts
// Design tokens for the Developer Knowledge Graph dashboard.
//
// Direction: "wiring diagram" — an off-white paper background, near-black
// ink for text, a single cobalt "signal" accent standing in for an
// active graph edge, and muted node-category colors used only as small
// identifying dots on skill badges. Deliberately not the warm-cream/serif
// or near-black/neon defaults.

import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        graphite: {
          50: "#FAFAF9",
          100: "#F1F1EF",
          200: "#E3E3DF",
          300: "#CBCBC5",
          400: "#9C9C94",
          500: "#71716A",
          600: "#54544E",
          700: "#3A3A36",
          800: "#262623",
          900: "#1C1C1E",
        },
        signal: {
          50: "#EEF1FE",
          100: "#DCE3FD",
          300: "#A9B8F9",
          400: "#7A8FF5",
          500: "#4F6DF5",
          600: "#3852DB",
          700: "#2C40B0",
        },
        node: {
          lang: "#4F6DF5",
          framework: "#2FA37A",
          database: "#D9822B",
          cloud: "#9B5DE5",
          tool: "#6B7280",
        },
      },
      fontFamily: {
        display: ["Fraunces", "ui-serif", "Georgia", "serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        "2xl": "1rem",
      },
    },
  },
  plugins: [],
};

export default config;
