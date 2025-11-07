"use client";

import '@rainbow-me/rainbowkit/styles.css';
import { getDefaultConfig, RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { mainnet, sepolia } from 'wagmi/chains';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';

const config = getDefaultConfig({
  appName: 'dDNS Vision',
  // =================================================================================================
  // TODO: REPLACE 'YOUR_PROJECT_ID' WITH YOUR WALLETCONNECT PROJECT ID
  //
  // 1. Get a Project ID at https://cloud.walletconnect.com
  // 2. Allowlist your domain there. From the error, your domain is:
  //    https://6000-firebase-studio-1760639124626.cluster-ancjwrkgr5dvux4qug5rbzyc2y.cloudworkstations.dev
  // =================================================================================================
  projectId: 'YOUR_PROJECT_ID',
  chains: [mainnet, sepolia],
  ssr: true, 
});

const queryClient = new QueryClient();

export function Web3Provider({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={darkTheme({
            accentColor: 'hsl(var(--primary))',
            accentColorForeground: 'hsl(var(--primary-foreground))',
            borderRadius: 'medium',
          })}
        >
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
