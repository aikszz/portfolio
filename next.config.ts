import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // If you host portfolio images remotely, allow the host here, for example:
    // remotePatterns: [{ protocol: "https", hostname: "YOUR-PROJECT.supabase.co" }],
  },
};

export default nextConfig;
