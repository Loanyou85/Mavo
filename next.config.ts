import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

// Routes qui ouvrent le site à analyser dans Chromium : on y joint le binaire de @sparticuz/chromium.
const CHROMIUM_FILES = ["./node_modules/@sparticuz/chromium/bin/**"];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
  outputFileTracingIncludes: {
    "/api/audits": CHROMIUM_FILES,
    "/api/audits/[id]/relancer": CHROMIUM_FILES,
    "/api/webhooks/stripe": CHROMIUM_FILES,
    "/api/admin/audits/[id]/analyze": CHROMIUM_FILES,
    "/api/test-rendu": CHROMIUM_FILES,
  },
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
