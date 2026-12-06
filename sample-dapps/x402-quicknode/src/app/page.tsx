"use client";

import { Section } from "@/components/ui/section";
import { useCallback, useState } from "react";
import { useAccount, useWalletClient } from "wagmi";
import { CreditsPanel } from "@/components/credits-panel";
import { ExplorerPanel } from "@/components/explorer-panel";
import { LandingView } from "@/components/landing-view";
import { ResultsFeed } from "@/components/results-feed";
import { WalletPanel } from "@/components/wallet-panel";
import { useCredits } from "@/hooks/use-credits";
import { useX402Auth } from "@/hooks/use-x402-auth";
import { useX402Fetch } from "@/hooks/use-x402-fetch";
import type { Method } from "@/lib/types";

export default function Home() {
  const { isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();

  const {
    jwt,
    accountId,
    expiresAt,
    isAuthenticated,
    isAuthenticating,
    authError,
    authenticate,
  } = useX402Auth();

  const {
    credits,
    isLoading: creditsLoading,
    error: creditsError,
    refresh: refreshCredits,
  } = useCredits({ jwt, isAuthenticated });

  const { results, isExecuting, execute, clearResults } = useX402Fetch({
    walletClient,
    jwt,
  });

  const [executingMethodId, setExecutingMethodId] = useState<string | null>(
    null,
  );

  const handleExecute = useCallback(
    async (method: Method) => {
      setExecutingMethodId(method.id);
      await execute(method);
      void refreshCredits();
      setExecutingMethodId(null);
    },
    [execute, refreshCredits],
  );

  // The header, intro and footer are QnAppShell's (app/layout.tsx).
  return !isConnected ? (
    <LandingView />
  ) : (
    <Section>
      <div className="flex w-full flex-col gap-6">
        <WalletPanel
          jwt={jwt}
          isAuthenticated={isAuthenticated}
          isAuthenticating={isAuthenticating}
          authError={authError}
          accountId={accountId}
          expiresAt={expiresAt}
          onAuthenticate={authenticate}
        />

        {isAuthenticated && (
          <>
            <div className="grid items-start gap-6 lg:grid-cols-[1fr_2fr]">
              <CreditsPanel
                credits={credits}
                isLoading={creditsLoading}
                error={creditsError}
                onRefresh={refreshCredits}
              />
              <ExplorerPanel
                isExecuting={isExecuting}
                executingMethodId={executingMethodId}
                onExecute={(method) => void handleExecute(method)}
              />
            </div>

            <ResultsFeed results={results} onClear={clearResults} />
          </>
        )}
      </div>
    </Section>
  );
}
