import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Globe } from 'lucide-react';

export function Header() {
  return (
    <header className="absolute top-0 left-0 right-0 z-10 p-4 sm:p-6 bg-black/10 backdrop-blur-sm">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Globe className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold text-foreground">dDNS Vision</h1>
        </div>
        <ConnectButton />
      </div>
    </header>
  );
}
