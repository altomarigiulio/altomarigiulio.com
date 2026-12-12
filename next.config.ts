import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The home page is the static Becoming page in public/becoming.
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/becoming/index.html' }] };
  },
};

export default nextConfig;
