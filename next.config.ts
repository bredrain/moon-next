import type { NextConfig } from "next";
const WORDPRESS_HOSTNAME =
  process.env.WORDPRESS_HOSTNAME || "iota.lizaland.de";
const NEXT_HOSTNAME =
  process.env.NEXT_HOSTNAME || "next.lizaland.de";  
const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: WORDPRESS_HOSTNAME,
        pathname: "/wp-content/uploads/**",
      },
    ],
  },

  allowedDevOrigins: [NEXT_HOSTNAME],
  output: 'standalone',
};

export default nextConfig;
