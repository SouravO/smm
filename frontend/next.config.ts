import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: { position: "bottom-right" }, // bottom-left covers Settings
  // The repo root has its own lockfile, so name this app's root explicitly.
  turbopack: { root: import.meta.dirname },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
