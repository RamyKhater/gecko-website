/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  images: { unoptimized: true },
  // PGlite (local dev database) ships WASM and must not be bundled.
  serverExternalPackages: ['@electric-sql/pglite'],
  // Cover images and portraits are uploaded through server actions.
  experimental: { serverActions: { bodySizeLimit: '5mb' } },
  // PREVIEW_ASSET_PREFIX is only used for the claude.ai preview build; leave unset for production.
  ...(process.env.PREVIEW_ASSET_PREFIX ? { assetPrefix: process.env.PREVIEW_ASSET_PREFIX } : {}),
};
export default nextConfig;
