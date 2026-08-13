// next.config.ts
// Production-safe defaults. Environment variables (COGNODB_URI,
// COGNODB_USERNAME, COGNODB_PASSWORD) are read server-side only via
// process.env — none are exposed to the client bundle, since none are
// prefixed with NEXT_PUBLIC_.

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: false,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
