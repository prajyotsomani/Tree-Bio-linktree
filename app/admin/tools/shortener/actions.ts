// app/admin/tools/shortener/actions.ts
"use server";

import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function getShortenedLinks() {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) return [];

    const dbUser = await db.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: { id: true },
    });
    if (!dbUser) return [];

    return await db.link.findMany({
      where: { userId: dbUser.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        url: true,
        clickCount: true,
        isArchived: true,
        createdAt: true,
      },
    });
  } catch (error) {
    console.error("Error in getShortenedLinks server action:", error);
    return [];
  }
}

export async function createShortenedLink(data: {
  title: string;
  url: string;
  isArchived: boolean;
}) {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) return { success: false, error: "No authenticated user found" };

    const dbUser = await db.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: { id: true },
    });
    if (!dbUser) return { success: false, error: "Database user record not found" };

    const link = await db.link.create({
      data: {
        title: data.title,
        url: data.url,
        isArchived: data.isArchived,
        clickCount: 0,
        userId: dbUser.id,
      },
    });

    revalidatePath("/admin/tools/shortener");
    return { success: true, data: link };
  } catch (error) {
    console.error("Error in createShortenedLink server action:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to create shortened link.";
    return { success: false, error: errorMessage };
  }
}

export async function deleteShortenedLink(id: string) {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) return { success: false, error: "No authenticated user found" };

    const dbUser = await db.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: { id: true },
    });
    if (!dbUser) return { success: false, error: "Database user record not found" };

    await db.link.delete({
      where: { id, userId: dbUser.id },
    });

    revalidatePath("/admin/tools/shortener");
    return { success: true };
  } catch (error) {
    console.error("Error in deleteShortenedLink server action:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to delete link.";
    return { success: false, error: errorMessage };
  }
}

export async function toggleShortenedLinkArchive(id: string, isArchived: boolean) {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) return { success: false, error: "No authenticated user found" };

    const dbUser = await db.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: { id: true },
    });
    if (!dbUser) return { success: false, error: "Database user record not found" };

    await db.link.update({
      where: { id, userId: dbUser.id },
      data: { isArchived },
    });

    revalidatePath("/admin/tools/shortener");
    return { success: true };
  } catch (error) {
    console.error("Error in toggleShortenedLinkArchive server action:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to toggle link visibility.";
    return { success: false, error: errorMessage };
  }
}
