import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,

  /**
   * In an npm workspace, server bundles must trace from the monorepo root so
   * hoisted dependencies (including Next's own compiled internals) are
   * included in the serverless function.
   *
   * Pointing this at `apps/web` instead caused Vercel functions to fail with
   * `Cannot find module 'next/dist/compiled/source-map'`.
   */
  outputFileTracingRoot: path.join(__dirname, "../.."),

  /**
   * The marketing site owns `/`. It is plain static HTML copied from the
   * repository's `site/` folder into `public/site` before dev/build.
   * The application keeps its existing routes (`/dashboard`, `/admin`, …).
   */
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/site/index.html" },
        { source: "/site", destination: "/site/index.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
