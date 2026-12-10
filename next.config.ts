import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mantém a Vercel como destino principal e também gera um artefato
  // autocontido para uma futura execução em ECS/EC2 ou outro provedor.
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "randomuser.me" },
      { protocol: "https", hostname: "i.pravatar.cc" },
    ],
  },
  experimental: {
    agentFeedback: true,
    agentUpgrade: "security",
  },
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];
    return [
      { source: "/v1/:path*", destination: "http://localhost:4000/v1/:path*" },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
