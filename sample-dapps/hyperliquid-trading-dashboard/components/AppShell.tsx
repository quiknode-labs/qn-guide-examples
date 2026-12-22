"use client";

import { useMemo, useState } from "react";
import Tabs from "@/components/Tabs";
import TimeRangePills, { TimeRangeMinutes } from "@/components/TimeRangePills";
import WhalePanel from "@/components/panels/WhalePanel";
import LiquidationsPanel from "@/components/panels/LiquidationsPanel";
import TrendingPanel from "@/components/panels/TrendingPanel";

const TABS = [
  { key: "whales", label: "Whales" },
  { key: "liquidations", label: "Liquidations" },
  { key: "trending", label: "Trending" }
] as const;

type TabKey = (typeof TABS)[number]["key"];

// The page chrome (header, intro, footer) comes from QnAppShell in app/layout.tsx.
// This is the dashboard itself: view tabs, the time window and the active panel.
export default function AppShell() {
  const [tab, setTab] = useState<TabKey>("whales");
  const [windowMin, setWindowMin] = useState<TimeRangeMinutes>(15);

  const subtitle = useMemo(() => {
    if (tab === "whales") return "Top 5 largest taker trades by notional value";
    if (tab === "liquidations") return "Trades with liquidation object (sorted by notional)";
    return "Top coins by trade count with buy/sell breakdown";
  }, [tab]);

  return (
    <div>
      <div className="hl-toolbar">
        <Tabs
          tabs={TABS.map(t => ({ key: t.key, label: t.label }))}
          value={tab}
          onChange={(k) => setTab(k as TabKey)}
        />
        <div className="hl-toolbar__window">
          <p className="hidden md:block text-[13px] text-muted-foreground">{subtitle}</p>
          <TimeRangePills value={windowMin} onChange={setWindowMin} />
        </div>
      </div>

      <div role="tabpanel">
        {tab === "whales" && <WhalePanel windowMin={windowMin} />}
        {tab === "liquidations" && <LiquidationsPanel windowMin={windowMin} />}
        {tab === "trending" && <TrendingPanel windowMin={windowMin} />}
      </div>
    </div>
  );
}
