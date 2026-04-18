import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Example for local images in /public/assets
    remotePatterns: [],
    localPatterns: [
      {
        // This pattern allows images from /public/assets/**
        pathname: "/api/**",
      },
    ],
  },
  // ...other config options
};

export default nextConfig;
