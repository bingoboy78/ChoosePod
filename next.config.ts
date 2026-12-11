import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The preview image reads its fonts from disk at request time
  outputFileTracingIncludes: {
    "/[locale]/opengraph-image": ["./assets/fonts/*.woff"],
  },
  images: {
    // Podcast artwork comes from Apple's image CDN
    remotePatterns: [{ protocol: "https", hostname: "**.mzstatic.com" }],
    qualities: [75],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
