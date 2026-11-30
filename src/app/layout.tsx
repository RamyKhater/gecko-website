import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/styles/globals.css';
import { SITE_URL } from '@/lib/site-url';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Gecko Solutions · Create. Build. Grow.', template: '%s · Gecko Solutions' },
  description: 'Creative, technology and marketing under one roof, for brands across the UAE and the wider GCC.',
  icons: { icon: '/favicon.svg' },
  openGraph: { type: 'website', siteName: 'Gecko Solutions', images: ['/og.svg'] },
};
export const viewport: Viewport = { themeColor: '#052E23' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" data-theme="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=League+Spartan:wght@600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
