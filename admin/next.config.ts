import type { NextConfig } from "next";

const BACKEND_URL = process.env.BACKEND_URL || "http://localhost:3001";
const NEXT_PUBLIC_API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const nextConfig: NextConfig = {
  output: 'standalone',
  basePath: "/admin",
  assetPrefix: "/admin",
  trailingSlash: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "l2l.portlinks.in",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/upload",
        destination: `${NEXT_PUBLIC_API_URL}/api/upload`,
        basePath: false,
      },
      {
        source: "/api/upload/:file",
        destination: `${BACKEND_URL}/api/upload/:file`,
        basePath: false,
      },
      {
        source: "/api/:path*",
        destination: `${BACKEND_URL}/api/:path*`,
        basePath: false,
      },
    ];
  },
};

export default nextConfig;