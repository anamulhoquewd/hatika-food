import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-10cbc60aa72e4055b07cead661fd90dc.r2.dev",
      },
      {
        protocol: "https",
        hostname: "pub-f61a9ffcc89c47199a10093b3545bacd.r2.dev",
      },
      {
        protocol: "https",
        hostname: "cdn.ghorerbazar.com",
        pathname: "/banner/**",
      },
    ],
  },
}

export default nextConfig
