// app/api/analytics/route.ts
import { currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  getAnalyticsSummary,
  getDailyProfileVisits,
  getTopLinks,
  getRecentProfileVisitors,
} from "@/modules/analytics/actions";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await currentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await db.user.findUnique({
      where: { clerkId: user.id },
      select: { id: true },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found in database" }, { status: 404 });
    }

    const userId = dbUser.id;

    // Fetch all analytics data in parallel
    const [summary, dailyVisits, topLinks, recentVisitors] = await Promise.all([
      getAnalyticsSummary(userId),
      getDailyProfileVisits(userId, 30),
      getTopLinks(userId, 5),
      getRecentProfileVisitors(userId, 10),
    ]);

    return NextResponse.json({
      summary,
      dailyVisits: dailyVisits ?? [],
      topLinks: topLinks ?? [],
      recentVisitors: recentVisitors ?? [],
    });
  } catch (error) {
    console.error("Error in analytics API route:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
