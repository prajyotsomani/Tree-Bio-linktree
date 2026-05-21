"use server";

import { db } from "@/lib/db";
import { currentUser, clerkClient } from "@clerk/nextjs/server";
import { User } from "@prisma/client";

/**
 * Onboard (or sync) the current Clerk user into your Prisma DB
 */
export const onBoardUser = async () => {
  try {
    const clerkUser = await currentUser();

    if (!clerkUser) {
      return { success: false, error: "No authenticated user found" };
    }

    const { id, firstName, lastName, imageUrl, primaryEmailAddress } = clerkUser;

    const email = primaryEmailAddress?.emailAddress ?? "";

    const user = await db.user.upsert({
      where: { clerkId: id },
      update: {
        firstName: firstName ?? null,
        lastName: lastName ?? null,
        imageUrl: imageUrl ?? null,
        email,
      },
      create: {
        clerkId: id,
        firstName: firstName ?? null,
        lastName: lastName ?? null,
        imageUrl: imageUrl ?? null,
        email,
      },
    });

    console.log("User onboarded:", user.id);
    return { success:  true, user, message: "User onboarded successfully" };
  } catch (error: any) {
    console.error("Onboarding error:", error);
    return { success: false, error: error.message ?? "Failed to onboard user" };
  }
};

/**
 * Get the **Prisma user ID** (not Clerk ID) of the current user
 * Use this in all your analytics actions
 */
export const getCurrentUserId = async (): Promise<string | null> => {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) return null;

    const user = await db.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: { id: true },
    });

    return user?.id ?? null;
  } catch (error) {
    console.error("getCurrentUserId error:", error);
    return null;
  }
};

/**
 * Get full user object (optional)
 */
export const getCurrentUserProfile = async (): Promise<User | null> => {
  try {
    const clerkUser = await currentUser();
    if (!clerkUser) return null;

    return await db.user.findUnique({
      where: { clerkId: clerkUser.id },
    });
  } catch (error) {
    console.error("getCurrentUserProfile error:", error);
    return null;
  }
};

/**
 * Helper: Run onBoardUser on first login (call from middleware or layout)
 */
export const ensureUserOnboarded = async () => {
  const result = await onBoardUser();
  if (!result.success) {
    throw new Error(result.error);
  }
  return result.user;
};