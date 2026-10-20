import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Shree Ram Motors — Premium Multi-Brand Automotive Care',
  description:
    'Shree Ram Motors delivers precision vehicle maintenance, OEM spare parts, computerized diagnostics, and transparent car repair services in India.',
  keywords: [
    'Car service',
    'Automotive workshop',
    'Shree Ram Motors',
    'Car maintenance',
    'Brake repair',
    'Car diagnostics',
    'Engine overhaul',
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen selection:bg-orange-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
