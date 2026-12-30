import type { NextConfig } from "next";

/**
 * Two build modes:
 * - default (dev / Vercel): Cache Components + Partial Prefetching + Image Optimization.
 * - GITHUB_PAGES=true: fully static export for GitHub Pages, served under /<repo>.
 *   (Cache Components and Partial Prefetching aren't supported with `output: "export"`.)
 */
const pages = process.env.GITHUB_PAGES === "true";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const turbopack: NextConfig["turbopack"] = {
  rules: {
    "*.css": {
      loaders: ["@tailwindcss/turbopack"],
      as: "*.css",
    },
  },
};

const nextConfig: NextConfig = pages
  ? {
      turbopack,
      output: "export",
      basePath,
      trailingSlash: true,
      images: { loader: "custom", loaderFile: "./src/lib/image-loader.ts" },
    }
  : {
      cacheComponents: true,
      partialPrefetching: true,
      images: {
        // Sample content imagery (Unsplash licence). Swap for your CDN later.
        remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com", pathname: "/**" }],
      },
      turbopack,
    };

export default nextConfig;
