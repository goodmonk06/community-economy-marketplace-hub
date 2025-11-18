import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Community Marketplace Hub',
  description: 'A platform for community members to exchange services, products, and talents',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <div className="min-h-screen flex flex-col">
          <header className="bg-blue-600 text-white shadow-md">
            <div className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">
                  <a href="/">Community Marketplace</a>
                </h1>
                <nav className="flex gap-4">
                  <a href="/" className="hover:underline">
                    Browse
                  </a>
                  <a href="/seller/dashboard" className="hover:underline">
                    Seller Dashboard
                  </a>
                </nav>
              </div>
            </div>
          </header>
          <main className="flex-1 container mx-auto px-4 py-8">{children}</main>
          <footer className="bg-gray-100 dark:bg-gray-800 mt-auto">
            <div className="container mx-auto px-4 py-6 text-center text-sm text-gray-600 dark:text-gray-400">
              <p>
                Community Marketplace Hub - Powered by{' '}
                <a
                  href="https://github.com/yourusername/community-currency-economy-core"
                  className="text-blue-600 hover:underline"
                >
                  community-currency-economy-core
                </a>
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
