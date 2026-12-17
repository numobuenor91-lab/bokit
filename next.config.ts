import type { NextConfig } from "next";

// Fully static site: deployable for free on Cloudflare Pages / Vercel / Netlify.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
};

export default nextConfig;
