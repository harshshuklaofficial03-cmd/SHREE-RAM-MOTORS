import type { Metadata } from 'next';
import { Manrope, Inter } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-manrope',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Shree Ram Motors — Multi-Brand Automotive Care | Shantipuram, Prayagraj',
    template: '%s | Shree Ram Motors',
  },
  description:
    'Multi-brand automotive repair, periodic maintenance, computerized diagnostics, and transparent digital job cards at Shantipuram, Phaphamau, Prayagraj.',
  keywords: [
    'Shree Ram Motors',
    'Car service Prayagraj',
    'Car repair Shantipuram Phaphamau',
    'Multi-brand car workshop',
    'Computerized car diagnostics',
    'Brake and clutch repair',
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-[#F8FAFC] text-[#111827] font-sans antialiased selection:bg-[#EA580C] selection:text-white">
        {children}
      </body>
    </html>
  );
}
