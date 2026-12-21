import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Old Wix addresses keep working (and keep their search ranking).
  redirects: async () => [
    { source: "/copy-of-co-hosting", destination: "/airbnb-management", permanent: true },
    { source: "/copy-of-airbnb-management", destination: "/guaranteed-rent", permanent: true },
    { source: "/home", destination: "/", permanent: true },
    // Wix property addresses (the commas arrive encoded as %2C).
    { source: "/properties/arbo", destination: "/properties/arbour-court", permanent: true },
    { source: "/properties/leyside-haven%2C-northampton-", destination: "/properties/leyside-haven", permanent: true },
    { source: "/properties/leyside-haven,-northampton-", destination: "/properties/leyside-haven", permanent: true },
    { source: "/properties/crescent-house%2C-bromley", destination: "/properties/crescent-house", permanent: true },
    { source: "/properties/crescent-house,-bromley", destination: "/properties/crescent-house", permanent: true },
  ],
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
