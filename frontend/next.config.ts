import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The repo root has its own lockfile, so name this app's root explicitly.
  turbopack: { root: __dirname },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
