import type { Metadata } from 'next';
import Script from 'next/script';
import { Manrope } from 'next/font/google';
import './globals.css';
import Nav from '@/components/Nav';

const manrope = Manrope({ subsets: ['latin', 'cyrillic'], variable: '--font-manrope', display: 'swap' });

export const metadata: Metadata = { title: 'Neta — підготовка до НМТ', description: 'Твій прогрес, слабкі місця та курс підготовки до НМТ.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" className={manrope.variable} suppressHydrationWarning>
      <head><Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" /></head>
      <body className="font-sans antialiased">
        <Nav />
        <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
