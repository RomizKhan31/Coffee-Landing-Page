import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Mosaic Coffee — Reserve Iced Coffee Experience',
  description:
    'A luxury scrollytelling experience for Mosaic Coffee Reserve. ' +
    'Discover the cinematic journey of our handcrafted iced coffee, ' +
    'from espresso pour to the final indulgent sip.',
  keywords: ['premium coffee', 'iced coffee', 'luxury beverage', 'artisan coffee', 'reserve'],
  openGraph: {
    title: 'Mosaic Coffee — Reserve Iced Coffee Experience',
    description: 'A cinematic iced coffee journey. Crafted for those who demand more from every sip.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="theme-color" content="#050505" />
        <meta name="color-scheme" content="dark" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body style={{ background: '#050505' }}>{children}</body>
    </html>
  );
}
