/** @type {import('next').NextConfig} */
const nextConfig = {
  // Enable experimental features for better compatibility
  experimental: {
    // Enable server actions if needed
    serverActions: {
      allowedOrigins: ['localhost:3000', '127.0.0.1:3000']
    },
  },
  // Configure static file serving
  assetPrefix: process.env.NODE_ENV === 'production' ? '' : '',
  // Enable TypeScript during builds
  typescript: {
    // Dangerously allow production builds to successfully complete even if
    // your project has TypeScript errors.
    ignoreBuildErrors: false,
  },
  // Configure image optimization
  images: {
    domains: [],
  },
  // Configure redirects if needed
  async redirects() {
    return []
  },
  // Configure rewrites if needed
  async rewrites() {
    return []
  },
}

export default nextConfig