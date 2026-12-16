import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Pages show per-user, permission-checked data, so they are rendered on each
  // request instead of being cached.
  cacheComponents: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Generic error pages in production; no framework fingerprint header.
  poweredByHeader: false,
};

export default nextConfig;
