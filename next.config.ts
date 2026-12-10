import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "iota.lizaland.de",
        pathname: "/wp-content/uploads/**",
      },
    ],
  },

  allowedDevOrigins: ["next.lizaland.de"],
  output: 'standalone',
};

export default nextConfig;
