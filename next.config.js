const longCacheHeaders = [
    {
      source: '/:all*(svg|jpg|png|webp|avif)',
      locale: false,
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
    {
      source: '/:all*(js|css)',
      locale: false,
      headers: [
        {
          key: 'Cache-Control',
          value: 'public, max-age=31536000, immutable',
        },
      ],
    },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  output: 'standalone',
  compress: true,
  poweredByHeader: false,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [60, 75, 80],
    minimumCacheTTL: 2592000, // 30 days
  },
  webpack: (config, { isServer }) => {
    // Optimize bundle size
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
      
      // Tree shaking for production
      if (config.mode === 'production') {
        config.optimization.usedExports = true;
        config.optimization.sideEffects = false;
      }
    }
    
    return config;
  },
  headers: async () => [
    // Long-lived caching only for production builds, whose file names are hashed. In `next dev`
    // the script URLs never change, so a year-long "immutable" cache made browsers keep old
    // scripts after every edit (webpack: "Cannot read properties of undefined (reading 'call')").
    ...(process.env.NODE_ENV === 'production' ? longCacheHeaders : []),
    {
      source: '/(.*)',
      headers: [
        {
          key: 'X-Frame-Options',
          value: 'DENY',
        },
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff',
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block',
        },
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=31536000; includeSubDomains',
        },
        {
          key: 'Referrer-Policy',
          value: 'strict-origin-when-cross-origin',
        },
        {
          key: 'Permissions-Policy',
          value: 'camera=(), microphone=(), geolocation=()',
        },
        {
          key: 'Content-Security-Policy',
          value: "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://images.unsplash.com https://va.vercel-scripts.com https://vitals.vercel-analytics.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://images.unsplash.com https://assets.calendly.com; font-src 'self' data:; connect-src 'self' https://images.unsplash.com https://*.supabase.co https://assets.calendly.com https://vitals.vercel-analytics.com;",
        },
      ],
    },
  ],
  redirects: async () => [
    {
      source: '/case-study/ai-automation-opportunity-finder',
      destination: '/case-study/ai-automation-opportunity-finder-website-ai-audit-tool',
      permanent: true,
    },
    {
      source: '/case-study/ai-lead-qualification-staffing-company',
      destination: '/case-study/ai-lead-generation',
      permanent: true,
    },
  ],
};

module.exports = nextConfig;
