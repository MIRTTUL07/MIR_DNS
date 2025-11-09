"use client";

import '@rainbow-me/rainbowkit/styles.css';
import { getDefaultConfig, RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { mainnet, sepolia } from 'wagmi/chains';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';

const config = getDefaultConfig({
  appName: 'dDNS Vision',
  // =================================================================================================
  //
  // CRITICAL ACTION REQUIRED: YOU MUST REPLACE 'YOUR_PROJECT_ID' WITH A REAL WALLETCONNECT PROJECT ID
  //
  // =================================================================================================
  // You are seeing connection errors because this is a placeholder value.
  //
  // To fix this:
  // 1. Go to https://cloud.walletconnect.com and create a new project.
  // 2. Copy your new Project ID.
  // 3. Paste the Project ID below, replacing 'YOUR_PROJECT_ID'.
  // 4. In the WalletConnect project settings, add your app's domain to the allowlist.
  //    Your domain is: https://6000-firebase-studio-1760639124626.cluster-ancjwrkgr5dvux4qug5rbzyc2y.cloudworkstations.dev
  // =================================================================================================
  projectId: 'c48461f3e08ba39dd2b2789f5d691a20',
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
