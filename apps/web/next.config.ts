import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  /**
   * Keep the runtime dependencies traceable so the Netlify adapter bundles
   * exactly what the server routes need (crypto, fs, path).
   */
  outputFileTracingRoot: __dirname,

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
