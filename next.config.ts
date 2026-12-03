import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const baseConfig: NextConfig = {
  images: {
    formats: ["image/webp"],
    qualities: [75, 85, 90],
    deviceSizes: [375, 640, 750, 828, 1080, 1200, 1600, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        port: "",
        pathname: "/storage/v1/object/public/**",
        search: "",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        port: "",
        pathname: "/**",
        search: "",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "20mb",
    },
  },
};

/**
 * `*.dev.tsx` pages (e.g. app/dev/report-card/page.dev.tsx, the report card
 * preview) exist only under `next dev`; production builds never include them.
 */
export default function nextConfig(phase: string): NextConfig {
  const devOnly = phase === PHASE_DEVELOPMENT_SERVER ? ["dev.tsx"] : [];
  return { ...baseConfig, pageExtensions: [...devOnly, "tsx", "ts", "jsx", "js"] };
}
