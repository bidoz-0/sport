import type { NextConfig } from 'next';

/** Sur GitHub Pages l'appli vit sous /sport : le workflow passe PAGES_BASE_PATH=/sport. En local, aucune base. */
const basePath = process.env.PAGES_BASE_PATH ?? '';

const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    // Repère pour vérifier que la version installée est à jour (affiché dans Réglages).
    NEXT_PUBLIC_BUILD_TIME: new Date().toISOString(),
    NEXT_PUBLIC_BUILD_SHA: (process.env.GITHUB_SHA ?? '').slice(0, 7),
  },
};

export default nextConfig;
