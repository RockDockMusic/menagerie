import type { Metadata } from 'next';
import { Syne, Albert_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const syne = Syne({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-syne',
  display: 'swap',
});

const albert = Albert_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-albert',
  display: 'swap',
});

const geistMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Menagerie : Holographic Specimen Cabinet',
  description:
    'Summon AI-forged creatures on GenLayer Bradbury Testnet. Each specimen is conjured through validator consensus and sealed into a living holographic cabinet.',
  openGraph: {
    title: 'Menagerie',
    description:
      'Summon AI-forged creatures on GenLayer. A holographic specimen cabinet powered by validator consensus.',
    type: 'website',
  },
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="%235fe6e0" stroke-width="2"/></svg>',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html lang="en" className={`${syne.variable} ${albert.variable} ${geistMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
