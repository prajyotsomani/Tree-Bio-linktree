// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'img.clerk.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.clerk.dev',
        port: '',
        pathname: '/**',
      },
      // Optional: Agar default fallback image hai
      {
        protocol: 'https',
        hostname: 'yourdomain.com',
        pathname: '/default-og.png',
      },
    ],
  },
  // Turbopack ke liye (Next.js 15+)
  experimental: {
    turbotrace: {
      logLevel: 'error',
    },
  },
};

export default nextConfig;
