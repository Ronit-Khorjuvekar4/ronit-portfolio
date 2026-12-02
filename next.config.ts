import type { NextConfig } from 'next';
import { resolveSeoConfig } from './src/lib/seo/config';

const ENFORCED_STRUCTURAL_CSP = [
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const nextConfig: NextConfig = {
  images: {
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 512],
  },
  async headers() {
    const seo = resolveSeoConfig(process.env);
    const pageSecurityHeaders = [
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
      {
        key: 'X-Frame-Options',
        value: 'DENY',
      },
      {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
      },
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
      },
      {
        key: 'Cross-Origin-Opener-Policy',
        value: 'same-origin',
      },
      {
        key: 'Content-Security-Policy',
        value: ENFORCED_STRUCTURAL_CSP,
      },
      ...(!seo.indexingAllowed
        ? [
            {
              key: 'X-Robots-Tag',
              value: 'noindex, nofollow, noarchive',
            },
          ]
        : []),
    ];

    return [
      {
        source: '/:path*',
        headers: pageSecurityHeaders,
      },
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'X-Robots-Tag',
            value: 'noindex, nofollow, noarchive',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Cache-Control',
            value: 'no-store, max-age=0',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
