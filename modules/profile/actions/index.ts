// modules/profile/actions/index.ts
"use server";

import { db } from "@/lib/db";
import { getAvailableUsernameSuggestions } from "../utils/username";
import { currentUser, clerkClient } from "@clerk/nextjs/server";
import { ProfileFormData } from "@/modules/links/components/link-form";
import { Prisma } from "@prisma/client";
import { redisGet, redisSet, redisDel } from "@/lib/redis";

// === 1. CHECK USERNAME AVAILABILITY ===
export const checkProfileUsernameAvailability = async (username: string) => {
  if (!username || username.length < 3 || username.length > 20) {
    return { available: false, suggestions: [] };
  }

  // Sanitize: only letters, numbers, underscore
  const sanitized = username.replace(/[^a-zA-Z0-9_]/g, "");
  if (sanitized !== username) return { available: false, suggestions: [] };

  const existingUser = await db.user.findUnique({
    where: { username: sanitized },
    select: { id: true },
  });

  if (!existingUser) {
    return { available: true, suggestions: [] };
  }

  const suggestions = await getAvailableUsernameSuggestions(sanitized, 3, 10);
  return { available: false, suggestions };
};

// === 2. CLAIM USERNAME (WITH VALIDATION) ===
export const claimUsername = async (username: string) => {
  const clerkUser = await currentUser();
  if (!clerkUser?.id) {
    return { success: false, error: "Authentication required" };
  }

  // Validate username
  if (!username || username.length < 3 || username.length > 20) {
    return { success: false, error: "Username must be 3-20 characters" };
  }
  const sanitized = username.replace(/[^a-zA-Z0-9_]/g, "");
  if (sanitized !== username) {
    return { success: false, error: "Only letters, numbers, and underscores allowed" };
  }

  try {
    // Check availability first
    const existing = await db.user.findUnique({
      where: { username: sanitized },
      select: { id: true },
    });

    if (existing) {
      return { success: false, error: "Username already taken" };
    }

    const updatedUser = await db.user.update({
      where: { clerkId: clerkUser.id },
      data: { username: sanitized },
      select: { username: true },
    });

    if (updatedUser.username) {
      await redisDel(`profile:${updatedUser.username.toLowerCase()}`);
    }

    return { success: true, message: "Username claimed!", data: updatedUser };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { success: false, error: "Username already taken" };
    }
    return { success: false, error: "Failed to claim username" };
  }
};

// === 3. GET CURRENT USER PROFILE (PRIVATE) ===
export const getCurrentUsername = async () => {
  const clerkUser = await currentUser();

  if (!clerkUser?.id) {
    return null;
  }

  try {
    const dbUser = await db.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: {
        id: true,
        username: true,
        bio: true,
        firstName: true,
        lastName: true,
        imageUrl: true,
        socialLinks: {
          select: { id: true, platform: true, url: true },
        },
      },
    });

    return dbUser;
  } catch (error) {
    console.error("getCurrentUsername error:", error);
    return null;
  }
};

// === 4. CREATE/UPDATE USER PROFILE ===
export const createUserProfile = async (data: ProfileFormData) => {
  const clerkUser = await currentUser();

  if (!clerkUser?.id) {
    return { success: false, error: "Authentication required" };
  }

  // Validate required fields
  if (!data.firstName || !data.lastName) {
    return { success: false, error: "First and last name required" };
  }

  try {
    const profile = await db.user.update({
      where: { clerkId: clerkUser.id },
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        bio: data.bio || null,
        imageUrl: data.imageUrl || null,
        username: data.username || undefined, // Only set if provided
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        username: true,
        bio: true,
        imageUrl: true,
      },
    });

    if (profile.username) {
      await redisDel(`profile:${profile.username.toLowerCase()}`);
    }

    return {
      success: true,
      message: "Profile updated successfully",
      data: profile,
    };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { success: false, error: "Username already taken" };
    }
    return { success: false, error: "Failed to update profile" };
  }
};

export interface PublicProfileData {
  id: string;
  clerkId: string;
  public: boolean;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  imageUrl: string | null;
  bio: string | null;
  links: {
    id: string;
    title: string;
    url: string;
    description: string | null;
    clickCount: number;
    collection: {
      name: string;
    } | null;
  }[];
  socialLinks: {
    platform: string;
    url: string;
  }[];
}

// === 5. GET PUBLIC PROFILE BY USERNAME (NO AUTH NEEDED) ===
export const getUserByUsername = async (username: string): Promise<PublicProfileData | null> => {
  if (!username || username.length < 3) return null;

  const sanitized = username.replace(/[^a-zA-Z0-9_]/g, "");
  if (!sanitized) return null;

  const cacheKey = `profile:${sanitized.toLowerCase()}`;

  // 1. Try to fetch from Redis
  const cachedProfile = await redisGet(cacheKey);
  if (cachedProfile) {
    try {
      return JSON.parse(cachedProfile);
    } catch (parseError) {
      console.warn("Failed to parse cached profile JSON, falling back to db:", parseError);
    }
  }

  // 2. Query PostgreSQL Database
  try {
    const user = await db.user.findUnique({
      where: { username: sanitized },
      select: {
        id: true,
        clerkId: true,
        username: true,
        firstName: true,
        lastName: true,
        imageUrl: true,
        bio: true,

        // Only ACTIVE links
        links: {
          where: { isArchived: false },
          select: {
            id: true,
            title: true,
            url: true,
            description: true,
            clickCount: true,
            collection: { select: { name: true } },
          },
          orderBy: { createdAt: "desc" },
        },

        socialLinks: {
          select: { platform: true, url: true },
        },
      },
    });

    if (!user) return null;

    // Fetch public metadata status from Clerk
    let isPublic = true;
    try {
      const client = await clerkClient();
      const clerkUser = await client.users.getUser(user.clerkId);
      isPublic = clerkUser.publicMetadata?.public !== false; // Default to public (true) if undefined
    } catch (clerkError) {
      console.error("Clerk metadata fetch error in getUserByUsername:", clerkError);
    }

    const fullProfile: PublicProfileData = {
      ...user,
      public: isPublic,
    };

    // 3. Store in Redis cache for 5 minutes (300 seconds)
    await redisSet(cacheKey, JSON.stringify(fullProfile), 300);

    return fullProfile;
  } catch (error) {
    console.error("getUserByUsername error:", error);
    return null;
  }
};

// === 6. DELETE USER AVATAR (INSTAGRAM-STYLE REMOVE) ===
export const deleteUserAvatar = async () => {
  const clerkUser = await currentUser();
  if (!clerkUser?.id) {
    return { success: false, error: "Authentication required" };
  }

  try {
    // 1. Call Clerk REST API to delete profile image
    const clerkRes = await fetch(`https://api.clerk.com/v1/users/${clerkUser.id}/profile_image`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
      },
    });

    if (!clerkRes.ok) {
      const errorText = await clerkRes.text();
      console.error("Clerk avatar delete failed:", errorText);
    }

    // 2. Update PostgreSQL user record
    const dbUser = await db.user.update({
      where: { clerkId: clerkUser.id },
      data: { imageUrl: null },
      select: { username: true },
    });

    // 3. Invalidate Redis cache
    if (dbUser.username) {
      await redisDel(`profile:${dbUser.username.toLowerCase()}`);
      console.log(`Prisma avatar deleted & Redis cache cleared for ${dbUser.username}`);
    }

    return { success: true, message: "Avatar removed successfully" };
  } catch (error: unknown) {
    console.error("deleteUserAvatar error:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to remove avatar" 
    };
  }
};

// === 7. TOGGLE PUBLIC PROFILE PRIVACY ===
export const togglePublicProfile = async (isPublic: boolean) => {
  const clerkUser = await currentUser();
  if (!clerkUser?.id) {
    return { success: false, error: "Authentication required" };
  }

  try {
    // 1. Update public metadata in Clerk
    const response = await fetch(`https://api.clerk.com/v1/users/${clerkUser.id}/metadata`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        public_metadata: {
          public: isPublic,
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Clerk metadata update failed: ${errText}`);
    }

    // 2. Find PostgreSQL user to clear cache
    const dbUser = await db.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: { username: true },
    });

    if (dbUser?.username) {
      await redisDel(`profile:${dbUser.username.toLowerCase()}`);
      console.log(`Redis cache cleared for ${dbUser.username} due to privacy toggle`);
    }

    return { 
      success: true, 
      message: `Profile privacy successfully set to ${isPublic ? "Public" : "Private"}` 
    };
  } catch (error: unknown) {
    console.error("togglePublicProfile error:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Failed to toggle profile privacy" 
    };
  }
};