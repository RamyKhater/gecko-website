/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  // PREVIEW_ASSET_PREFIX is only used for the claude.ai preview build; leave unset for production.
  ...(process.env.PREVIEW_ASSET_PREFIX ? { assetPrefix: process.env.PREVIEW_ASSET_PREFIX } : {}),
};
export default nextConfig;
