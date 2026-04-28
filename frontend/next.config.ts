import type { NextConfig } from "next";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3001";
console.log(BACKEND_URL)
const nextConfig: NextConfig = {
  // images
  images: {
    remotePatterns: [
      new URL("https://images.unsplash.com/**"),
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "l2l.portlinks.in",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001", // ✅ ADD THIS
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
