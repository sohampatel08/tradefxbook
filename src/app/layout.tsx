import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/firebase/AuthContext';
import { ThemeProvider } from '@/components/common/ThemeProvider';
import CustomCursor from '@/components/common/CustomCursor';
import './globals.css';

export const metadata: Metadata = {
  title: 'TradeFXBook — The Ultimate Trading Journal Platform',
  description:
    'Auto-sync MT4/MT5 trades, AI-powered insights, and a social traders community. Everything you need to trade smarter.',
  keywords: 'trading journal, MT4, MT5, forex, trading analytics, AI trading, trade journal',
  openGraph: {
    title: 'TradeFXBook — Trade Smarter, Not Harder',
    description: 'Auto-sync your broker, get AI-powered analysis, and join 10,000+ traders.',
    type: 'website',
  },
};

const themeScript = `
(function() {
  try {
    var t = localStorage.getItem('tfx-theme');
    if (t === 'light' || t === 'dark') {
      document.documentElement.setAttribute('data-theme', t);
    } else if (window.matchMedia('(prefers-color-scheme: light)').matches) {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch(e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#080B16" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <CustomCursor />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
