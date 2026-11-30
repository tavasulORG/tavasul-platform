import type { NextConfig } from "next";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://auxdpgqqlcrpmdzjgnky.supabase.co";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The browser talks to Supabase through the site's own domain (see lib/supabase.ts and lib/assets.ts),
  // so networks that block *.supabase.co still load the content, the uploads and the admin login.
  async rewrites() {
    if (process.env.NEXT_PUBLIC_SUPABASE_PROXY === "off") return [];
    return [{ source: "/_sb/:path*", destination: `${SUPABASE_URL}/:path*` }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "molhamteam.com",
      },
      // Files uploaded from the admin panel live in Supabase Storage.
      {
        protocol: "https",
        hostname: "**.supabase.co",
      },
    ],
  },
  // The former "About" sub-pages are now sections of the unified /about page.
  async redirects() {
    return [
      { source: "/our-story", destination: "/about#story", permanent: true },
      { source: "/vision-mission", destination: "/about#vision", permanent: true },
      { source: "/goals-values", destination: "/about#goals", permanent: true },
      { source: "/governance", destination: "/about#governance", permanent: true },
      { source: "/partners", destination: "/about#partners", permanent: true },
    ];
  },
};

export default nextConfig;

