import type { Metadata } from 'next';
import { AuthProvider } from '@/lib/firebase/AuthContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'TradeFXBook — The Ultimate Trading Journal Platform',
  description:
    'Auto-sync MT4/MT5 trades, AI-powered insights, strategy backtesting, and a social traders community. Everything you need to trade smarter.',
  keywords: 'trading journal, MT4, MT5, forex, trading analytics, AI trading, backtesting, trade journal',
  openGraph: {
    title: 'TradeFXBook — Trade Smarter, Not Harder',
    description: 'Auto-sync your broker, get AI-powered analysis, and join 10,000+ traders.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#0F172A" />
      </head>
      <body>
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
