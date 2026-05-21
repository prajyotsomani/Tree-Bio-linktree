// uploadthing.ts (root)
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { redisDel } from "@/lib/redis";

const f = createUploadthing();

export const ourFileRouter = {
  avatarUploader: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async () => {
      const user = await currentUser();
      if (!user) throw new Error("Unauthorized");
      return { userId: user.id };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      const userId = metadata.userId;
      const imageUrl = file.url;

      // 1. CLERK ME IMAGE UPDATE KAR DO
      try {
        await fetch(`https://api.clerk.com/v1/users/${userId}`, {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ profile_image_url: imageUrl }),
        });
        console.log("Clerk avatar updated:", imageUrl);
      } catch (error) {
        console.error("Failed to update Clerk avatar:", error);
      }

      // 2. PRISMA ME IMAGE UPDATE KAR DO AND REDIS CACHE FLUSH KARO
      try {
        const dbUser = await db.user.update({
          where: { clerkId: userId },
          data: { imageUrl: imageUrl },
          select: { username: true },
        });
        if (dbUser.username) {
          await redisDel(`profile:${dbUser.username.toLowerCase()}`);
          console.log(`Prisma avatar updated & Redis cache cleared for ${dbUser.username}`);
        }
      } catch (dbError) {
        console.error("Failed to update Prisma avatar or clear Redis:", dbError);
      }

      return { url: imageUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;