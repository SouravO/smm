import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: { position: "bottom-right" }, // bottom-left covers Settings
  // The app imports ../agents, so the root is the repository.
  turbopack: { root: path.join(import.meta.dirname, "..") },
  // Creative uploads: 14 MB of files (lib/media.ts) plus the form around them.
  experimental: { serverActions: { bodySizeLimit: "15mb" }, proxyClientMaxBodySize: "15mb" },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
