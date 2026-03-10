/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath: '/npi-report-reviewer',
  images: { unoptimized: true },
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
