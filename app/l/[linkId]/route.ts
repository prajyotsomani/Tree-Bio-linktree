// app/l/[linkId]/route.ts
import { db } from "@/lib/db";
import { logLinkClick } from "@/modules/analytics/actions";
import { NextRequest, NextResponse } from "next/server";
import { redisGet, redisSet } from "@/lib/redis";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ linkId: string }> }
) {
  try {
    const { linkId } = await params;

    if (!linkId) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    const cacheKey = `shortlink:${linkId}`;
    let destinationUrl = await redisGet(cacheKey);

    if (!destinationUrl) {
      // Look up the link destination URL from DB
      const link = await db.link.findUnique({
        where: { id: linkId },
        select: { url: true },
      });

      if (!link) {
        return NextResponse.redirect(new URL("/404", request.url));
      }

      destinationUrl = link.url;

      // Cache destination url in Redis for 10 minutes (600 seconds)
      await redisSet(cacheKey, destinationUrl, 600);
    }

    // Log the click event asynchronously to not block the browser redirect
    try {
      await logLinkClick(linkId);
    } catch (logError) {
      console.error(`Analytics tracking failed for link redirect ${linkId}:`, logError);
    }

    // Securely redirect user browser to target destination
    return NextResponse.redirect(destinationUrl);
  } catch (error) {
    console.error("Critical error in short link redirect route:", error);
    return NextResponse.redirect(new URL("/", request.url));
  }
}
