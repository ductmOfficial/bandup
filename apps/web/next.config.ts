import type { NextConfig } from "next";

// Next.js reads .env files from apps/web; the shared settings live in the repository root .env.
try {
  process.loadEnvFile("../../.env");
} catch {
  // No root .env: rely on the environment.
}

const nextConfig: NextConfig = {
  // Database drivers load native or WebAssembly code; keep them out of the bundle.
  serverExternalPackages: ["@electric-sql/pglite", "pg"],
};

export default nextConfig;
