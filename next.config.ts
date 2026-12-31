import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Pages are prerendered, so scripts can't carry a per-request nonce and inline
// ones must be allowed. Scripts from any site other than ours and Meta's Pixel
// are blocked. A new third-party script or embed has to be added here.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' https://connect.facebook.net${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Any https image: share images set in the admin SEO panel can live elsewhere.
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  `connect-src 'self' https://*.facebook.com https://*.facebook.net${isDev ? " ws:" : ""}`,
  "frame-src 'self' https://www.facebook.com",
  "form-action 'self' https://www.facebook.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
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
