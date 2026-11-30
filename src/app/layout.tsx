// RONIT — Concept D · root layout: self-hosted OFL fonts via next/font/local, motion context, and the .d wrapper.
import type { Metadata } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { MotionProvider } from '@/lib/motion';
import './globals.css';

const spaceGrotesk = localFont({
  src: './fonts/space-grotesk-latin-wght-normal.woff2',
  weight: '300 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-space-grotesk',
});

const manrope = localFont({
  src: './fonts/manrope-latin-wght-normal.woff2',
  weight: '200 800',
  style: 'normal',
  display: 'swap',
  variable: '--font-manrope',
});

const plexMono = localFont({
  src: [
    {
      path: './fonts/ibm-plex-mono-latin-400-normal.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/ibm-plex-mono-latin-500-normal.woff2',
      weight: '500',
      style: 'normal',
    },
  ],
  display: 'swap',
  variable: '--font-ibm-plex-mono',
});

export const metadata: Metadata = {
  title: 'Ronit Khorjuvekar — Creative Full-Stack Developer',
  description:
    'Creative full-stack developer building distinctive websites, powerful web applications and intelligent automations for ambitious businesses.',
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${manrope.variable} ${plexMono.variable}`}
    >
      <body>
        {/* .d scopes Concept D base typography, colours, and reduced-motion rules */}
        <div id="d-root" className="d">
          <MotionProvider>{children}</MotionProvider>
        </div>
      </body>
    </html>
  );
}
