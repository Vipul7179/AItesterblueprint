import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

export default function nextConfig(phase: string): NextConfig {
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;

  return {
    // Isolate dev artifacts from production build (.next) to prevent cache corruption
    distDir: isDev ? ".next-dev" : ".next",
    images: {
      unoptimized: true,
    },
    eslint: {
      ignoreDuringBuilds: true,
    },
    webpack: (config, { dev }) => {
      if (dev) {
        // Avoid Windows filesystem cache file-locking errors during HMR
        config.cache = { type: "memory" };
      }
      return config;
    },
  };
}
