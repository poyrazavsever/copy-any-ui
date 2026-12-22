import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The benchmark sites are static copies in public/benchmarks/live.
  rewrites: async () => [
    { source: "/benchmarks/live/:site", destination: "/benchmarks/live/:site/index.html" },
    {
      source: "/benchmarks/live/:site/:page([^.]+)",
      destination: "/benchmarks/live/:site/:page.html",
    },
  ],
  headers: async () => [
    { source: "/benchmarks/live/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
