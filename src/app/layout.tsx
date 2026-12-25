import type { Metadata } from 'next';
import './globals.css';

const title = 'Dubai open data starter for Next.js: rental yields by area and the official price index';
const description =
  'A Next.js App Router starter that shows Dubai apartment rental yields by area, before and after the service charge, and the official quarterly home price index, from JSON files inside the project. No backend, no keys.';
const page = 'https://taza-ae.github.io/dubai-open-data-vercel-template/';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: page },
  openGraph: {
    title,
    description,
    url: page,
    type: 'website',
    images: ['https://raw.githubusercontent.com/taza-ae/dubai-open-data-vercel-template/main/.github/social-preview.png'],
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
