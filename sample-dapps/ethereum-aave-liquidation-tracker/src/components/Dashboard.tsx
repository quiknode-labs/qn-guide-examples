import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LiquidationsTable } from "./liquidations/LiquidationsTable";
import { MetricsPanel } from "./analytics/MetricsPanel";
import { LiquidationTrends } from "./analytics/LiquidationTrends";
import { AssetDistribution } from "./analytics/AssetDistribution";

// The title, lede and Quicknode links come from QnAppShell in App.tsx.
export function Dashboard() {
  return (
    <Tabs defaultValue="overview" className="space-y-6">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="liquidations">Liquidations</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-8">
        <MetricsPanel />
        <div className="grid gap-8">
          <LiquidationTrends />
          <AssetDistribution />
        </div>
      </TabsContent>

      <TabsContent value="liquidations">
        <LiquidationsTable />
      </TabsContent>
    </Tabs>
  );
}
