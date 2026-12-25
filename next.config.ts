import type { NextConfig } from "next";

const securityHeaders = [
  // The Studio shows the site inside itself, and Sanity can show the Studio inside its dashboard.
  // Sanity looks for its whole address here, and does not understand the wildcard.
  { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://www.sanity.io https://*.sanity.io; base-uri 'self'; object-src 'none'" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=()" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Pictures keep their grain. A lower quality would smooth it out.
  images: { qualities: [90] },
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
};

export default nextConfig;
