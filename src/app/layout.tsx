import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/lib/context/AppContext';
import { Toaster } from '@/components/ui/toaster';
import { AppLayout } from '@/components/AppLayout';

export const metadata: Metadata = {
  title: 'AI Interview: Mock Interviews',
  description: 'AI-powered mock interviews to build your confidence.',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
       <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/geist-font@1/dist/geist-font.css" />
      </head>
      <body className="font-body antialiased">
        <AppProvider>
          <AppLayout>
            {children}
          </AppLayout>
          <Toaster />
        </AppProvider>
      </body>
    </html>
  );
}
