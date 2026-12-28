import { withPostHogConfig } from '@posthog/nextjs-config';
import type { NextConfig } from 'next';

// Proxy to the region in NEXT_PUBLIC_POSTHOG_HOST: us.i.posthog.com or eu.i.posthog.com
const apiHost = new URL(process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com').hostname;
const assetHost = apiHost.replace('.i.posthog.com', '-assets.i.posthog.com');

const nextConfig: NextConfig = {
    typescript: {
        ignoreBuildErrors: true,
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'res.cloudinary.com',
            },
            {
                protocol: 'https',
                hostname: 'images.unsplash.com',
            },
        ],
    },
    /* config options here */
    async rewrites() {
        return [
            {
                source: '/ingest/static/:path*',
                destination: `https://${assetHost}/static/:path*`,
            },
            {
                source: '/ingest/array/:path*',
                destination: `https://${assetHost}/array/:path*`,
            },
            {
                source: '/ingest/:path*',
                destination: `https://${apiHost}/:path*`,
            },
        ];
    },
    // This is required to support PostHog trailing slash API requests
    skipTrailingSlashRedirect: true,
    reactCompiler: true,
    experimental: {
        agentFeedback: true,
        turbopackFileSystemCacheForDev: true,
    },
    cacheComponents: true,
    partialPrefetching: true,
    turbopack: {
        rules: {
            '*.css': {
                loaders: ['@tailwindcss/turbopack'],
                as: '*.css',
            },
        },
    },
};

// Source map upload runs only when POSTHOG_PROJECT_ID is set, so builds without it still pass.
// hog logs in itself (hog auth login locally, OIDC token in CI); host and project come from posthog.json.
export default withPostHogConfig(nextConfig, {
    projectId: process.env.POSTHOG_PROJECT_ID,
    sourcemaps: {
        enabled: Boolean(process.env.POSTHOG_PROJECT_ID),
    },
});
