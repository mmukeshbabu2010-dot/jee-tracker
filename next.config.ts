import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export so the same build can be served from Vercel
  // and bundled into a Capacitor Android app later.
  // GitHub Pages serves project sites under /<repo>/.
  basePath: "/jee-tracker",
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
