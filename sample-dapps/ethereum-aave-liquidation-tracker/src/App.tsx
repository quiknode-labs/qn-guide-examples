import { lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { QnAppShell, QnConfigNotice, QnSkeletonRows } from '@/qn-kit/react';

// Loaded only once Supabase is configured: lib/supabase-frontend.ts throws at import without it.
const Dashboard = lazy(() =>
  import('@/components/Dashboard').then((m) => ({ default: m.Dashboard }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60, // 1 minute
    },
  },
});

// Public browser configuration (see .env.example). Only the names of missing variables are shown.
const missing = [
  ['VITE_SUPABASE_URL', import.meta.env.VITE_SUPABASE_URL],
  ['VITE_SUPABASE_PUBLISHABLE_KEY', import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY],
]
  .filter(([, value]) => !value)
  .map(([name]) => name as string);

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <QnAppShell
        appId="ethereum-aave-liquidation-tracker"
        name="Aave V3 liquidation tracker"
        description="Monitor and analyze Aave V3 liquidation events on Ethereum, streamed into Postgres by Quicknode Streams."
        chain={{ name: 'Ethereum', network: 'Mainnet', color: '#627eea' }}
        products={['Streams', 'Core RPC']}
        sourceUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/ethereum-aave-liquidation-tracker"
        width="wide"
      >
        {missing.length ? (
          <QnConfigNotice
            missing={missing}
            envFile=".env"
            title="Connect the Supabase project that your Stream writes to"
            docsUrl="https://github.com/quiknode-labs/qn-guide-examples/tree/main/sample-dapps/ethereum-aave-liquidation-tracker#getting-started"
          />
        ) : (
          <Suspense fallback={<QnSkeletonRows rows={8} />}>
            <Dashboard />
          </Suspense>
        )}
        <Toaster />
      </QnAppShell>
    </QueryClientProvider>
  );
}

export default App;
