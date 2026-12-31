import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL)
  : null;
// Optional: private host/IP (e.g. Tailscale) used to open the dev server from another device
const devHost = process.env.DEV_HOST;
const isLocalSupabase =
  supabaseUrl?.hostname === "127.0.0.1" ||
  supabaseUrl?.hostname === "localhost" ||
  (!!devHost && supabaseUrl?.hostname === devHost);

const nextConfig: NextConfig = {
  // Self-contained server for the production Docker image
  output: "standalone",
  allowedDevOrigins: devHost ? [devHost] : [],
  images: {
    remotePatterns: [
      {
        protocol: supabaseUrl?.protocol === "http:" ? "http" : "https",
        hostname: supabaseUrl?.hostname ?? "",
        ...(supabaseUrl?.port ? { port: supabaseUrl.port } : {}),
        pathname: "/storage/v1/object/public/**",
      },
    ],
    // Local Supabase serves images from a private IP, which Next blocks by default.
    dangerouslyAllowLocalIP: isLocalSupabase,
  },
};

export default nextConfig;
