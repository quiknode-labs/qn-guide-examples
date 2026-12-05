// src/components/Providers.tsx
"use client";

import React from "react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConnectKitProvider } from "connectkit";
import { MantineProvider } from "@mantine/core";
import { config } from "@/config/wagmiConfig";
import { qnMantineCssVariables, qnMantineTheme } from "@/qn-kit/adapters/mantine";
import { qnConnectKitTheme } from "@/qn-kit/adapters/connectkit";

// Create a client
const queryClient = new QueryClient();

// Mantine and ConnectKit themed with the Quicknode sample app kit (kit tokens only, so both follow
// the light/dark toggle). See src/qn-kit/adapters/mantine.ts and src/qn-kit/adapters/connectkit.ts.
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <ConnectKitProvider theme="minimal" customTheme={qnConnectKitTheme}>
          <MantineProvider
            theme={qnMantineTheme}
            cssVariablesResolver={qnMantineCssVariables}
            defaultColorScheme="light"
          >
            {children}
          </MantineProvider>
        </ConnectKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
