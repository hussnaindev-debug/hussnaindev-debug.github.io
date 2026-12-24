import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Videos and images are served as plain public files, which browsers would
  // otherwise re-check on every visit. Not "immutable": a clip can be
  // re-encoded under the same name, so a visitor may see the old one for a week.
  async headers() {
    return [{
      source: "/media/:path*",
      headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=2592000" }],
    }];
  },
  // CSS/Tailwind handled via PostCSS (postcss.config.mjs). The old Turbopack
  // *.css rule was removed: on Vercel's build image it collided with the
  // next/font/google loader (`@vercel/turbopack-next/internal/font/google/font`
  // not found). PostCSS works under both dev-Turbopack and the Vercel build.
};

export default nextConfig;
