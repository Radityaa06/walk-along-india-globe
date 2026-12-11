import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // WalkAbout currently uses static, source-backed discovery data, so Pages can
  // serve the generated routes without a Next.js server runtime.
  output: "export",
  trailingSlash: true,
  cacheComponents: true,
  images: {
    // Cloudflare Pages static hosting has no Next.js image-optimization server.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "thumb.wikimedia.org",
        pathname: "/wikipedia/commons/thumb/**",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
        pathname: "/wikipedia/commons/**",
      },
    ],
  },
  partialPrefetching: true,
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
