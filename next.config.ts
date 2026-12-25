import type { NextConfig } from "next";
import { studioUrl } from "./src/sanity/env";

// The Studio shows the site inside itself, and Sanity can show the Studio inside its dashboard.
const mayShowTheSite = ["'self'", studioUrl, "https://www.sanity.io", ...(process.env.NODE_ENV === "development" ? ["http://localhost:3333"] : [])].join(" ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: `frame-ancestors ${mayShowTheSite}; base-uri 'self'; object-src 'none'` },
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
  redirects: async () => [{ source: "/studio/:path*", destination: studioUrl, permanent: false }],
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
};

export default nextConfig;
