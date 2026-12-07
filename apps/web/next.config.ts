import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Workspace-Pakete liegen als TypeScript-Quelltext vor und werden von Next.js mitkompiliert.
  transpilePackages: ["@kiw/website-schema"],
};

export default nextConfig;
