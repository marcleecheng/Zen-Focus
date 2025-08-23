import { ReactNode } from 'react';
import Head from 'next/head';

interface ZenLayoutProps {
  children: ReactNode;
  title?: string;
  description?: string;
}

export default function ZenLayout({ 
  children, 
  title = 'Zen Focus',
  description = 'Pure focus through mindful attention' 
}: ZenLayoutProps) {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#ff6b35" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/favicon.ico" />
        
        {/* PWA meta tags */}
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Zen Focus" />
        <link rel="apple-touch-icon" href="/icon-192x192.png" />
      </Head>
      
      <div className="min-h-screen bg-zen-white">
        {/* Zen container with generous spacing */}
        <div className="container mx-auto px-6 py-zen">
          {children}
        </div>
      </div>
    </>
  );
}
