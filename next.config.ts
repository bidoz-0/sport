import type { NextConfig } from 'next';

/** Sur GitHub Pages l'appli vit sous /sport : le workflow passe PAGES_BASE_PATH=/sport. En local, aucune base. */
const basePath = process.env.PAGES_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  poweredByHeader: false,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
