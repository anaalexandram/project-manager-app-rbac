import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

// ============================================================================
// Metadata global pentru întreaga aplicație.
// ----------------------------------------------------------------------------
// Next.js folosește acest obiect pentru:
//   - titlul paginii;
//   - descriere;
//   - metadatele de bază utile pentru browser și SEO.
// ============================================================================
export const metadata: Metadata = {
  title: 'Project Manager Demo',
  description: 'Aplicație simplă pentru management de proiecte și task-uri, cu autentificare.',
};

// ============================================================================
// RootLayout
// ----------------------------------------------------------------------------
// Aceasta este componenta rădăcină a aplicației.
// Tot conținutul tuturor paginilor va fi injectat prin prop-ul `children`.
// ============================================================================
export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    // Setăm limba documentului la română pentru accesibilitate și SEO.
    <html lang="ro">
      {/* Body-ul conține conținutul efectiv al fiecărei pagini. */}
      <body>{children}</body>
    </html>
  );
}
