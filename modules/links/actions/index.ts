"use server";

import { db } from "@/lib/db";
import { redisDel } from "@/lib/redis";

const invalidateCache = async (username: string | null | undefined) => {
    if (username) {
        await redisDel(`profile:${username.toLowerCase()}`);
    }
};
// Assuming LinkFormData now includes collectionId
import { LinkFormData } from "../components/link-form";
import { currentUser } from "@clerk/nextjs/server";
import { SocialLinkFormData } from "../components/social-link-modal";
import { Prisma } from "@prisma/client";

// --- Utility Functions ---

// Function to fetch the internal User ID from Clerk ID
const getDbUser = async (clerkId: string) => {
    return db.user.findUnique({
        where: { clerkId },
        select: { id: true, username: true },
    });
};

// --- Link Creation/Editing Actions ---

export const createLinkByUser = async (data: LinkFormData) => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found" };

    const dbUser = await getDbUser(clerkUser.id);
    if (!dbUser) return { success: false, error: "Database user record not found" };

    try {
        const link = await db.link.create({
            data: {
                title: data.title,
                url: data.url,
                description: data.description,
                clickCount: 0,
                isArchived: false, // Ensure new links are not archived
                user: {
                    connect: {
                        id: dbUser.id
                    }
                },
                // Collection relationship
                ...(data.collectionId && {
                    collection: {
                        connect: {
                            id: data.collectionId
                        }
                    }
                })
            }
        });

        await invalidateCache(dbUser.username);

        return {
            success: true,
            message: "Link created successfully",
            data: link
        };
    } catch (e) {
        if (e instanceof Prisma.PrismaClientKnownRequestError) {
            return { success: false, error: `Database Error: ${e.code}` };
        }
        return { success: false, error: "An unexpected error occurred during creation." };
    }
};

export const editLink = async (data: LinkFormData, linkId: string) => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found" };
    
    const dbUser = await getDbUser(clerkUser.id);
    if (!dbUser) return { success: false, error: "Database user record not found" };

    try {
        await db.link.update({
            where: { id: linkId, userId: dbUser.id }, // Ensure the user owns the link
            data: {
                title: data.title,
                url: data.url,
                description: data.description,
                collectionId: data.collectionId, // Update collection ID
            }
        });
        await invalidateCache(dbUser.username);
        return { success: true, message: "Link updated successfully!" };
    } catch (e) {
         if (e instanceof Prisma.PrismaClientKnownRequestError) {
            return { success: false, error: `Database Error: ${e.code}` };
        }
        return { success: false, error: "An unexpected error occurred during update." };
    }
};

// --- Link Retrieval Actions ---

export const getAllLinkForUser = async () => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found", data: [] };

    const dbUser = await getDbUser(clerkUser.id);
    if (!dbUser) return { success: false, error: "Database user record not found", data: [] };

    const links = await db.link.findMany({
        where: {
            userId: dbUser.id,
            isArchived: false, // Filter for active links only
        },
        select: {
            id: true,
            title: true,
            description: true,
            url: true,
            clickCount: true,
            createdAt: true,
            collectionId: true, // Include collection ID
            collection: { select: { name: true } }, // Include collection name
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    return {
        success: true,
        message: "Gets All Active Links successfully",
        data: links
    };
};

export const getPreviewData = async () => {
    // This action can fetch fewer details for the public preview frame
    const clerkUser = await currentUser();

    if (!clerkUser) {
        return {
            success: false,
            message: "No authenticated user found",
            data: []
        };
    }

    const dbUser = await getDbUser(clerkUser.id);
    if (!dbUser) {
        return { success: false, error: "Database user record not found", data: [] };
    }

    const links = await db.link.findMany({
        where: {
            userId: dbUser.id,
            isArchived: false, // Only show non-archived links in preview
        },
        include: {
            user: {
                select: {
                    firstName: true,
                    lastName: true,
                    username: true,
                    bio: true,
                    imageUrl: true,
                }
            }
        },
        orderBy: {
            createdAt: 'desc'
        }
    });

    return {
        success: true,
        message: "Gets Preview Data successfully",
        data: links
    };
};

// --- Archive Actions ---

export const getArchivedLinksForUser = async () => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found", data: [] };

    const dbUser = await getDbUser(clerkUser.id);
    if (!dbUser) return { success: false, error: "Database user record not found", data: [] };

    const links = await db.link.findMany({
        where: {
            userId: dbUser.id,
            isArchived: true, // Filter for archived links only
        },
        select: {
            id: true,
            title: true,
            description: true,
            url: true,
            clickCount: true,
            updatedAt: true, // Use updatedAt to show when it was archived/moved
        },
        orderBy: {
            updatedAt: 'desc'
        }
    });

    return {
        success: true,
        message: "Gets All Archived Links successfully",
        data: links
    };
};

export const archiveLink = async (linkId: string) => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found" };
    const dbUser = await getDbUser(clerkUser.id);

    try {
        await db.link.update({
            where: { id: linkId, userId: dbUser?.id },
            data: { isArchived: true },
        });
        await invalidateCache(dbUser?.username);
        return { success: true, message: "Link archived successfully!" };
    } catch (e) {
        return { success: false, error: "Failed to archive link." };
    }
};

export const restoreLink = async (linkId: string) => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found" };
    const dbUser = await getDbUser(clerkUser.id);

    try {
        await db.link.update({
            where: { id: linkId, userId: dbUser?.id },
            data: { isArchived: false },
        });
        await invalidateCache(dbUser?.username);
        return { success: true, message: "Link restored successfully!" };
    } catch (e) {
        return { success: false, error: "Failed to restore link." };
    }
};

export const deleteLink = async (linkId: string) => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found" };
    const dbUser = await getDbUser(clerkUser.id);

    try {
        await db.link.delete({ where: { id: linkId, userId: dbUser?.id } });
        await invalidateCache(dbUser?.username);
        return { success: true, message: "Link permanently deleted successfully!" };
    } catch (e) {
        return { success: false, error: "Failed to delete link permanently." };
    }
};


// --- Social Links (Existing Actions) ---

export const addSocialLink = async (data: SocialLinkFormData) => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found" };
    const dbUser = await getDbUser(clerkUser.id);

    const socialLink = await db.socialLink.create({
        data: {
            platform: data.platform,
            url: data.url,
            user: {
                connect: {
                    id: dbUser?.id
                }
            }
        }
    });

    await invalidateCache(dbUser?.username);

    return {
        success: true,
        message: "Social link added successfully",
        data: socialLink
    };
};

export const deleteSocialLink = async (socialLinkId: string) => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found" };
    const dbUser = await getDbUser(clerkUser.id);

    await db.socialLink.delete({ where: { id: socialLinkId, userId: dbUser?.id } });
    await invalidateCache(dbUser?.username);
    return { success: true, message: "Social link deleted successfully!" };
};

export const editSocialLink = async (data: SocialLinkFormData, socialLinkId: string) => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found" };
    const dbUser = await getDbUser(clerkUser.id);

    await db.socialLink.update({ where: { id: socialLinkId, userId: dbUser?.id }, data: data });
    await invalidateCache(dbUser?.username);
    return { success: true, message: "Social link updated successfully!" };
};


// --- Collection Actions ---

interface CollectionFormData {
    name: string;
}

export const createCollectionByUser = async (data: CollectionFormData) => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found" };
    const dbUser = await getDbUser(clerkUser.id);
    if (!dbUser) return { success: false, error: "Database user record not found" };

    try {
        const collection = await db.collection.create({
            data: {
                name: data.name,
                user: {
                    connect: {
                        id: dbUser.id
                    }
                }
            }
        });
        await invalidateCache(dbUser.username);
        return {
            success: true,
            message: `Collection '${collection.name}' created successfully.`,
            data: collection,
        };
    } catch (e) {
        // Handle unique constraint error if the user tries to create a collection with the same name
        if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
            return { success: false, error: "A collection with this name already exists." };
        }
        return { success: false, error: "Failed to create collection." };
    }
};

export const getAllCollectionsForUser = async () => {
    const clerkUser = await currentUser();

    if (!clerkUser) return { success: false, error: "No authenticated user found", data: [] };
    const dbUser = await getDbUser(clerkUser.id);
    if (!dbUser) return { success: false, error: "Database user record not found", data: [] };

    try {
        const collections = await db.collection.findMany({
            where: {
                userId: dbUser.id,
            },
            select: {
                id: true,
                name: true,
            },
            orderBy: {
                createdAt: 'asc',
            }
        });

        return {
            success: true,
            message: "Collections fetched successfully.",
            data: collections,
        };
    } catch (e) {
        return { success: false, error: "Failed to fetch collections.", data: [] };
    }
};