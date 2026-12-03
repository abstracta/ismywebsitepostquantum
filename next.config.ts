import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: path.resolve(__dirname),
  },
  async redirects() {
    return [
      {
        source: "/",
        has: [{ type: "query", key: "domain", value: "(?<domain>.+)" }],
        destination: "/:domain",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
