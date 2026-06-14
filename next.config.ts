import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'z-cdn.chatglm.cn' },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  allowedDevOrigins: [
    // Use ** wildcard to match all subdomains of space-z.ai
    '**.space-z.ai',
  ],
};

export default nextConfig;
