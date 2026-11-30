/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  // mysql2 is only used by the contact API route; keep it out of the bundle.
  // Keep the admin area out of search engines and caches. Access is checked in src/app/admin/page.tsx.
  async headers() {
    const h = [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      { key: 'Cache-Control', value: 'no-store' },
    ];
    return [
      { source: '/admin', headers: h },
      { source: '/admin/:path*', headers: h },
      { source: '/api/admin/:path*', headers: h },
    ];
  },
  experimental: {
    serverComponentsExternalPackages: ['mysql2'],
  },
};

module.exports = nextConfig;
