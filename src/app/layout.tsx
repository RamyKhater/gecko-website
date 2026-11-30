import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/styles/globals.css';
import { NavBar } from '@/components/interactive';
import { Footer } from '@/components/ui';

export const metadata: Metadata = {
  metadataBase: new URL('https://gecko-website-lilac.vercel.app'), // Vercel production URL until a custom domain is attached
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
        {/* Google Fonts by link so the static build needs no network; switch to next/font/google when deploying if preferred. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=League+Spartan:wght@600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <NavBar />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
