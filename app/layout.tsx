import './globals.css';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Market Item Analytics',
  description: 'Item detail view with charting, metrics, and forecasts.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="container header" role="banner">
          <Link href="/" className="brand" aria-label="Go to homepage">Market AI</Link>
          <nav aria-label="Primary" className="row" role="navigation">
            <Link className="btn secondary" href="/">Home</Link>
          </nav>
        </header>
        <main className="container" role="main">{children}</main>
      </body>
    </html>
  );
}
