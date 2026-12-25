import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Dubai Open Data & Net Yield Explorer — Next.js Template (Taza)',
  description:
    'Zero-backend Next.js App Router template exploring Dubai apartment net rental yields, DLD Mollak service charges, and DDSE quarterly residential property price indices.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
