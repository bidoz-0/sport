import type { Metadata, Viewport } from 'next';
import { ServiceWorker } from '@/components/ServiceWorker';
import './globals.css';

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const metadata: Metadata = {
  title: 'Allure',
  description: 'Coach de course à pied personnel.',
  manifest: `${base}/manifest.webmanifest`,
  appleWebApp: { capable: true, title: 'Allure', statusBarStyle: 'black-translucent' },
  robots: { index: false, follow: false },
  icons: { icon: `${base}/icon-192.png`, apple: `${base}/apple-touch-icon.png` },
};

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
