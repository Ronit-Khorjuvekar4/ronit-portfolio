// RONIT — Concept D · root layout: fonts (next/font, self-hosted at build time), motion context, the .d wrapper.
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { IBM_Plex_Mono, Manrope, Space_Grotesk } from 'next/font/google';
import { MotionProvider } from '@/lib/motion';
import './globals.css';

const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], display: 'swap', variable: '--font-space-grotesk' }); // variable 300–700
const manrope = Manrope({ subsets: ['latin'], display: 'swap', variable: '--font-manrope' });                   // variable 200–800
const plexMono = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500'], display: 'swap', variable: '--font-ibm-plex-mono' });

export const metadata: Metadata = {
  title: 'Ronit Khorjuvekar — Creative Full-Stack Developer',
  description: 'Creative full-stack developer building distinctive websites, powerful web applications and intelligent automations for ambitious businesses.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${manrope.variable} ${plexMono.variable}`}>
      <body>
        {/* .d is the scope every rule in concept-d.css hangs off (same as #d-root in the prototype). */}
        <div id="d-root" className="d">
          <MotionProvider>{children}</MotionProvider>
        </div>
      </body>
    </html>
  );
}
