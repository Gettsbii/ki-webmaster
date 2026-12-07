import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Workspace-Pakete liegen als TypeScript-Quelltext vor und werden von Next.js mitkompiliert.
  transpilePackages: ["@kiw/ai", "@kiw/crawler", "@kiw/website-schema", "@kiw/website-renderer"],
};

export default nextConfig;
