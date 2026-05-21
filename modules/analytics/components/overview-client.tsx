"use client";

import React, { useState, useEffect } from "react";
import { OverviewCards } from "./overview-card";
import { ProfileVisitsChart } from "./profile-visit-chart";
import { TopLinksTable } from "./top-links-table";
import { RecentActivity } from "./recent-activity";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function OverviewClient() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchAnalytics = async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    try {
      const res = await fetch("/api/analytics");
      if (!res.ok) {
        throw new Error("Failed to fetch analytics");
      }
      const json = await res.json();
      setData(json);
      setError(null);
      setLastUpdated(new Date());
    } catch (err: any) {
      console.error("Error in real-time analytics fetch:", err);
      setError(err?.message || "Unable to sync real-time data.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();

    // Poll every 5 seconds for real-time synchronization
    const interval = setInterval(() => {
      fetchAnalytics();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      {/* Real-time Status Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm transition-all">
        <div className="flex items-center space-x-3">
          {/* Live pulsing dot */}
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
          </div>
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              Live Real-Time Syncing
              {isRefreshing && <Loader2 className="h-3 w-3 animate-spin text-emerald-500" />}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {lastUpdated 
                ? `Last synced at ${lastUpdated.toLocaleTimeString()}`
                : "Synchronizing with database..."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {error && (
            <span className="text-xs text-red-500 bg-red-50 dark:bg-red-950/20 px-2.5 py-1 rounded-md border border-red-200/50 dark:border-red-900/50">
              {error}
            </span>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchAnalytics(true)}
            disabled={isRefreshing || isLoading}
            className="border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 gap-1.5"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            Sync Now
          </Button>
        </div>
      </div>

      {/* METRIC CARDS */}
      <OverviewCards summary={data?.summary} isLoading={isLoading} />

      {/* CHARTS & TABLES */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="lg:col-span-2">
          {isLoading ? (
            <div className="h-[380px] bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl animate-pulse flex items-center justify-center">
              <div className="flex flex-col items-center space-y-2">
                <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
                <span className="text-sm text-zinc-400">Drawing real-time charts...</span>
              </div>
            </div>
          ) : (
            <ProfileVisitsChart data={data?.dailyVisits || []} />
          )}
        </div>

        <TopLinksTable topLinks={data?.topLinks} isLoading={isLoading} />
        <RecentActivity recentVisitors={data?.recentVisitors} isLoading={isLoading} />
      </div>
    </div>
  );
}
