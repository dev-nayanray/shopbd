import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'z-cdn.chatglm.cn',
      },
    ],
  },
  allowedDevOrigins: [
    'https://preview-chat-9fc487a1-48aa-421d-8e07-012436444006.space-z.ai',
    '.space-z.ai',
  ],
};

export default nextConfig;
