/** @type {import('next').NextConfig} */
const isStaticExport = process.env.STATIC_EXPORT === '1';

const nextConfig = {
  ...(isStaticExport
    ? {
        output: 'export',
        basePath: '/dubai-open-data-vercel-template',
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
