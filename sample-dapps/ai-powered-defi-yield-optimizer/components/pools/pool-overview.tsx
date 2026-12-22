"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { DetailedPool } from "@/types/pool";
import { EnhancedPoolCard } from "./enhanced-pool-card";
import { aerodromeApi } from "@/lib/api";
import { mockPools } from "@/lib/mock-data";
import { hasAnyToken } from "@/lib/utils";
import { Shield, Filter } from "lucide-react";
import { QnAlert, QnEmptyState } from "../../qn-kit/react";

interface PoolOverviewProps {
  aiEnabled: boolean;
  onStartQuiz: () => void;
  onPoolsLoaded?: (pools: DetailedPool[]) => void;
}

export function PoolOverview({ aiEnabled, onStartQuiz, onPoolsLoaded }: PoolOverviewProps) {
  const initialDisplayCount = 8; // Initial number of pools to display
  const [allPools, setAllPools] = useState<DetailedPool[]>([]);
  const [filteredPools, setFilteredPools] = useState<DetailedPool[]>([]);
  const [sortBy, setSortBy] = useState<"tvl" | "apr" | "volume">("tvl");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [displayCount, setDisplayCount] = useState(initialDisplayCount);
  const [usingMockData, setUsingMockData] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMorePools, setHasMorePools] = useState(true);
  const [verificationStatus, setVerificationStatus] = useState<{
    totalFetched: number;
    verifiedCount: number;
    listedTokensCount: number;
  } | null>(null);
  const [rawApiOffset, setRawApiOffset] = useState(0);

  // Filter states
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    cbTokensOnly: false,
    stableOnly: false,
    volatileOnly: false,
    concentratedOnly: false,
  });



  useEffect(() => {
    const loadPools = async () => {
      setLoading(true);
      setError(null);
      setVerificationStatus(null);
      setRawApiOffset(0); // Reset offset when reloading

      try {
        // Try to fetch from real API first
        console.log("Loading pools with verification...");

        const result = await aerodromeApi.getPoolsDetailed({
          limit: 20, // Fetch more initially to account for filtering
          sort_by: sortBy,
          order: "desc",
          offset: 0,
        });

        if (!result.pools.length) throw new Error("No verified pools available");
        setAllPools(result.pools);
        setUsingMockData(false);
        setHasMorePools(result.hasMore);
        setRawApiOffset(result.nextOffset);
        
        // Notify parent component about loaded pools
        onPoolsLoaded?.(result.pools);

        // Get verification stats
        const listedTokens = await aerodromeApi.getListedTokens();
        setVerificationStatus({
          totalFetched: result.pools.length,
          verifiedCount: result.pools.length, // All returned pools are verified
          listedTokensCount: listedTokens.size,
        });
      } catch (err) {
        console.warn("Failed to fetch from API, using mock data:", err);

        // Fallback to mock data
        const sortedPools = [...mockPools].sort((a, b) => {
          switch (sortBy) {
            case "tvl":
              return b.liquidity.tvl - a.liquidity.tvl;
            case "apr":
              return b.trading.apr - a.trading.apr;
            case "volume":
              return b.trading.volume_24h - a.trading.volume_24h;
            default:
              return 0;
          }
        });

        setAllPools(sortedPools);
        setUsingMockData(true);
        setHasMorePools(false);
        setError(
          "No verified pools were returned. These example pools use simulated values."
        );
        
        // Notify parent component about loaded pools (even if mock)
        onPoolsLoaded?.(sortedPools);
      } finally {
        setLoading(false);
      }
    };

    loadPools();
  }, [sortBy]);

  // Apply filters whenever pools or filters change
  useEffect(() => {
    let filtered = [...allPools];

    // Apply CB token filter
    if (filters.cbTokensOnly) {
      filtered = filtered.filter((pool) => hasAnyToken(pool, ["cb"]));
    }

    // Apply pool type filters
    if (filters.stableOnly) {
      filtered = filtered.filter((pool) => pool.type_info.is_stable);
    }
    if (filters.volatileOnly) {
      filtered = filtered.filter(
        (pool) => !pool.type_info.is_stable && !pool.type_info.is_cl
      );
    }
    if (filters.concentratedOnly) {
      filtered = filtered.filter((pool) => pool.type_info.is_cl);
    }

    setFilteredPools(filtered);
  }, [allPools, filters]);

  const loadMorePools = async () => {
    if (usingMockData) {
      setDisplayCount((prev) => prev + initialDisplayCount);
      return;
    }

    setLoadingMore(true);
    try {
      const result = await aerodromeApi.getPoolsDetailed({
        limit: 10,
        offset: rawApiOffset,
        sort_by: sortBy,
        order: "desc",
      });

      if (result.pools.length > 0) {
        setAllPools((prev) => {
          // Create a Set of existing pool addresses to prevent duplicates
          const existingAddresses = new Set(prev.map(pool => pool.address));
          // Filter out any pools that already exist
          const newPools = result.pools.filter(pool => !existingAddresses.has(pool.address));
          return [...prev, ...newPools];
        });
        setHasMorePools(result.hasMore);
        setRawApiOffset(result.nextOffset);
      } else {
        setHasMorePools(false);
      }
    } catch (err) {
      console.error("Failed to load more pools:", err);
      setHasMorePools(false);
    } finally {
      setLoadingMore(false);
    }
  };

  const handleFilterChange = (
    filterKey: keyof typeof filters,
    checked: boolean
  ) => {
    setFilters((prev) => ({
      ...prev,
      [filterKey]: checked,
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      cbTokensOnly: false,
      stableOnly: false,
      volatileOnly: false,
      concentratedOnly: false,
    });
  };

  const activeFiltersCount = Object.values(filters).filter(Boolean).length;
  const poolsToShow = filteredPools.slice(0, displayCount);

  const filterOptions: { key: keyof typeof filters; id: string; label: string; hint: string }[] = [
    { key: "cbTokensOnly", id: "cbTokens", label: "CB tokens only", hint: "Pools with Coinbase tokens" },
    { key: "stableOnly", id: "stable", label: "Stable pools", hint: "Low volatility pairs" },
    { key: "volatileOnly", id: "volatile", label: "Volatile pools", hint: "Higher risk/reward pairs" },
    { key: "concentratedOnly", id: "concentrated", label: "Concentrated liquidity", hint: "Advanced LP strategies" },
  ];

  return (
    <section className="qn-section">
      <div className="qn-section__head">
        <div>
          <h2 className="qn-section__title">Top Aerodrome pools</h2>
          <p className="qn-section__desc">
            {usingMockData ? "Explore how the filters and sorting work with sample pools." : "Pools with two listed tokens from the Aerodrome Swap API."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            aria-expanded={showFilters}
          >
            <Filter className="w-4 h-4" />
            Filters
            {activeFiltersCount > 0 && (
              <Badge variant="outline">{activeFiltersCount}</Badge>
            )}
          </Button>

          <Select
            value={sortBy}
            onValueChange={(value: "tvl" | "apr" | "volume") =>
              setSortBy(value)
            }
          >
            <SelectTrigger className="w-40" aria-label="Sort pools">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="tvl">Sort by TVL</SelectItem>
              <SelectItem value="apr">Sort by APR</SelectItem>
              <SelectItem value="volume">Sort by volume</SelectItem>
            </SelectContent>
          </Select>

          {aiEnabled ? (
            <Button disabled={loading || usingMockData || !allPools.length} onClick={onStartQuiz}>
              Build my strategy
            </Button>
          ) : (
            <span className="text-sm text-muted-foreground">
              AI strategies require <code className="qn-mono">ANTHROPIC_API_KEY</code> in .env
            </span>
          )}
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="qn-card qn-card--app">
          <div className="qn-card__header flex flex-row items-center justify-between">
            <h3 className="qn-card__title">Filter pools</h3>
            {activeFiltersCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                Clear all
              </Button>
            )}
          </div>

          <div className="qn-card__content grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filterOptions.map((option) => (
              <div key={option.key} className="flex items-start gap-2">
                <Checkbox
                  id={option.id}
                  checked={filters[option.key]}
                  onCheckedChange={(checked) =>
                    handleFilterChange(option.key, checked as boolean)
                  }
                  className="mt-0.5"
                />
                <Label htmlFor={option.id} className="text-sm">
                  {option.label}
                  <span className="block mt-1 text-[13px] text-muted-foreground">
                    {option.hint}
                  </span>
                </Label>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* API Status Alerts */}
      {error && (
        <QnAlert tone="info" title="Demo mode">
          <p>{error}</p>
        </QnAlert>
      )}

      {!loading && !error && !usingMockData && allPools.length > 0 && (
        <QnAlert
          tone="success"
          title="Connected to the Quicknode Aerodrome API: live, verified pools"
          action={
            verificationStatus ? (
              <Badge variant="outline">
                <Shield className="w-3 h-3" />
                {verificationStatus.listedTokensCount} verified tokens
              </Badge>
            ) : undefined
          }
        />
      )}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" aria-busy="true" aria-label="Loading pools">
          {Array.from({ length: initialDisplayCount }).map((_, i) => (
            <div key={i} className="qn-card qn-card--app">
              <div className="qn-card__content space-y-4">
                <div className="flex justify-between items-start">
                  <span className="qn-skeleton h-4 w-24" />
                  <span className="qn-skeleton h-5 w-16" />
                </div>
                <div className="space-y-3">
                  <span className="qn-skeleton h-3 w-full" />
                  <span className="qn-skeleton h-3 w-3/4" />
                  <span className="qn-skeleton h-3 w-1/2" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <span className="qn-skeleton h-12" />
                  <span className="qn-skeleton h-12" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {!usingMockData && allPools.length === 0 && (
            <QnEmptyState
              title="No verified pools came back"
              description={
                <>
                  Check that <code className="qn-mono">QUICKNODE_ENDPOINT_URL</code> in{" "}
                  <code className="qn-mono">.env</code> points at a Base mainnet endpoint with the
                  Aerodrome Swap API add-on, then reload.
                </>
              }
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {poolsToShow.map((pool) => (
              <EnhancedPoolCard key={pool.address} pool={pool} />
            ))}
          </div>

          {filteredPools.length === 0 && allPools.length > 0 && (
            <QnEmptyState
              title="No pools match your filters"
              description="Turn off a filter, or try stable pools only."
              action={
                <Button variant="outline" size="sm" onClick={clearAllFilters}>
                  Clear all filters
                </Button>
              }
            />
          )}

          {hasMorePools && filteredPools.length > displayCount && (
            <div className="text-center">
              <Button
                variant="outline"
                onClick={() =>
                  setDisplayCount((prev) => prev + initialDisplayCount)
                }
              >
                Show more pools
              </Button>
            </div>
          )}

          {hasMorePools &&
            !usingMockData &&
            filteredPools.length <= displayCount && (
              <div className="text-center">
                <Button
                  variant="outline"
                  onClick={loadMorePools}
                  disabled={loadingMore}
                >
                  {loadingMore ? "Loading more…" : "Load more pools"}
                </Button>
              </div>
            )}

          {!hasMorePools && poolsToShow.length > 0 && (
            <p className="text-center text-[13px] text-muted-foreground">
              {usingMockData ? "All example pools loaded" : "All verified pools loaded"}
            </p>
          )}
        </>
      )}
    </section>
  );
}
