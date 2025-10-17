import type {Metadata} from 'next';
import './globals.css';
import { Web3Provider } from '@/components/providers/web3-provider';

export const metadata: Metadata = {
  title: 'dDNS Vision',
  description: 'A Decentralized DNS Resolver',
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
        <link href="https://fonts.googleapis.com/css2?family=Inter&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  );
}
