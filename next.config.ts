import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // output: "export", // Commented out for Vercel deployment support (enables serverless API routes)
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
