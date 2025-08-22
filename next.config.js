/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true, // ignore ESLint errors during build
  },
  typescript: {
    ignoreBuildErrors: true, // ignore TypeScript errors during build
  },
}

module.exports = nextConfig
