// app/u/[username]/page.tsx
import React from "react";
import { getUserByUsername } from "@/modules/profile/actions";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Metadata } from "next";
import { Instagram, Twitter, Github, Linkedin, Youtube } from "lucide-react";

// Social Icons Mapping
const socialIcons: Record<string, React.ReactElement> = {
  instagram: <Instagram className="h-6 w-6" />,
  twitter: <Twitter className="h-6 w-6" />,
  github: <Github className="h-6 w-6" />,
  linkedin: <Linkedin className="h-6 w-6" />,
  youtube: <Youtube className="h-6 w-6" />,
};

// Main Page Component
export default async function PublicProfile({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const profile = await getUserByUsername(username);

  // 404 if user not found
  if (!profile) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-2xl mx-auto">
        {/* Profile Header */}
        <div className="text-center mb-8">
          {profile.imageUrl ? (
            <Image
              src={profile.imageUrl}
              alt={profile.username || "User"}
              width={120}
              height={120}
              className="rounded-full mx-auto mb-4 border-4 border-white dark:border-gray-800 shadow-lg"
              priority
            />
          ) : (
            <div className="w-30 h-30 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 mx-auto mb-4 flex items-center justify-center text-white text-3xl font-bold">
              {profile.firstName?.[0]?.toUpperCase() || profile.username?.[0]?.toUpperCase() || "U"}
            </div>
          )}
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            @{profile.username}
          </h1>
          {(profile.firstName || profile.lastName) && (
            <p className="text-lg text-gray-700 dark:text-gray-300">
              {profile.firstName} {profile.lastName}
            </p>
          )}
          {profile.bio && (
            <p className="text-gray-600 dark:text-gray-400 mt-2 max-w-md mx-auto">
              {profile.bio}
            </p>
          )}
        </div>

        {/* Social Links */}
        {profile.socialLinks.length > 0 && (
          <div className="flex justify-center gap-4 mb-8">
            {profile.socialLinks.map((social) => (
              <Link
                key={social.platform}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 dark:text-gray-400 hover:text-green-600 dark:hover:text-green-500 transition-colors"
                aria-label={social.platform}
              >
                {socialIcons[social.platform.toLowerCase()] || (
                  <span className="text-sm font-semibold">{social.platform}</span>
                )}
              </Link>
            ))}
          </div>
        )}

        {/* Links */}
        <div className="space-y-4">
          {profile.links.length > 0 ? (
            profile.links.map((link) => (
              <Link
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-200 dark:border-gray-700"
              >
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-900 dark:text-white truncate">
                      {link.title}
                    </h3>
                    {link.description && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {link.description}
                      </p>
                    )}
                    {link.collection && (
                      <span className="text-xs text-green-600 dark:text-green-400">
                        #{link.collection.name}
                      </span>
                    )}
                  </div>
                  <span className="text-sm text-gray-400 ml-4">
                    {link.clickCount} {link.clickCount === 1 ? "click" : "clicks"}
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <p className="text-center text-gray-500 dark:text-gray-400">
              No links yet. Check back soon!
            </p>
          )}
        </div>

        {/* Footer Branding */}
        <div className="mt-12 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Powered by{" "}
            <Link href="/" className="text-green-600 dark:text-green-500 font-semibold">
              TreeBio
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

// SEO + OG Tags
export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  const profile = await getUserByUsername(username);
  if (!profile) {
    return {
      title: "User Not Found | TreeBio",
      description: "This TreeBio profile does not exist.",
    };
  }

  const title = `@${profile.username} | TreeBio`;
  const description = profile.bio || `Check out @${profile.username}'s links on TreeBio!`;
  const image = profile.imageUrl || "/default-og.png";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: `@${profile.username}'s TreeBio` }],
      url: `/u/${profile.username}`,
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}