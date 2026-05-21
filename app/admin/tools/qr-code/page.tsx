// app/admin/tools/qr-code/page.tsx
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { QRCodeClient } from "./qr-code-client";
import React from "react";

export default async function QRCodeToolPage() {
  const user = await currentUser();

  const dbUser = await db.user.findUnique({
    where: { clerkId: user?.id },
    select: { username: true },
  });

  const username = dbUser?.username || user?.username || "";

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">QR Code Generator</h1>
          <p className="text-zinc-500 dark:text-zinc-400">
            Generate, customize, and download high-resolution QR codes for your TreeBio profile or any external link.
          </p>
        </div>

        <QRCodeClient username={username} />
      </div>
    </div>
  );
}
