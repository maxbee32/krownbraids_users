import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api-dev.krownventures.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
