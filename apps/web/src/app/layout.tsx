import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AliGadgets - Flagship Tech, Design & Authentic Brands',
  description:
    'AliGadgets Bangladesh: Flagship smartphones, MacBooks, wearable tech, 36-month 0% EMI, instant trade-in, and priority express delivery.',
  applicationName: 'AliGadgets Bangladesh',
  openGraph: {
    title: 'AliGadgets - Flagship Tech, Design & Authentic Brands',
    description:
      'AliGadgets Bangladesh: Flagship smartphones, MacBooks, wearable tech, 36-month 0% EMI, instant trade-in, and priority express delivery.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AliGadgets - Flagship Tech, Design & Authentic Brands',
    description:
      'AliGadgets Bangladesh: Flagship smartphones, MacBooks, wearable tech, 36-month 0% EMI, instant trade-in, and priority express delivery.',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

const THEME_INIT_SCRIPT = `(function(){try{var saved=localStorage.getItem('aligadgets_theme_v1');var prefersDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;if(saved==='dark'||(!saved&&prefersDark)){document.documentElement.classList.add('dark');}}catch(e){}})();`;

const FAVICON_HREF =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23F26522'/%3E%3Cpath d='M16 6.5L7.5 24.5H12.1L16 15.8L19.9 24.5H24.5L16 6.5Z' fill='%23fff'/%3E%3Ccircle cx='16' cy='22.5' r='2.1' fill='%230F1115'/%3E%3C/svg%3E";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" type="image/svg+xml" href={FAVICON_HREF} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="bg-[#FAFAFA] dark:bg-[#0B0D11] text-[#111318] dark:text-[#F3F4F6] antialiased transition-colors duration-200 selection:bg-[#F26522]/20 selection:text-[#C84B0F] dark:selection:text-[#FF8A50]">
        {children}
      </body>
    </html>
  );
}
