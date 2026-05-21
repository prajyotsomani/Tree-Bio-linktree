// app/admin/tools/shortener/page.tsx
import React from "react";
import { getShortenedLinks } from "./actions";
import { ShortenerClient } from "./shortener-client";

export const dynamic = "force-dynamic";

export default async function ShortenerToolPage() {
  const initialLinks = await getShortenedLinks();

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Link Shortener</h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            Shorten long URLs into simple, tracked links. Manage redirects and view click statistics in real-time.
          </p>
        </div>

        <ShortenerClient initialLinks={initialLinks} />
      </div>
    </div>
  );
}
