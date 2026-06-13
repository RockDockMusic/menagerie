/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  basePath: '/menagerie',
  trailingSlash: true,
};

module.exports = nextConfig;
