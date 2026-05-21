// app/admin/tools/analytics/page.tsx
import { OverviewClient } from "@/modules/analytics/components/overview-client";
import React from "react";

export default async function AnalyticsToolPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Analytics Tool</h1>
        <p className="text-zinc-500 dark:text-zinc-400">
          Monitor your real-time visitor logs and link click trends in a live environment.
        </p>
      </div>

      <OverviewClient />
    </div>
  );
}
