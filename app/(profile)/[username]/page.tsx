import { logProfileVist } from "@/modules/analytics/actions";
import { getUserByUsername } from "@/modules/profile/actions";
import TreeBioProfile from "@/modules/profile/components/treebio-profile";
import { redirect } from "next/navigation";
import React from "react";
import { auth } from "@clerk/nextjs/server";
import { Lock, Home, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";

const Page = async ({ params }: { params: Promise<{ username: string }> }) => {
  const { username } = await params;
  const profileData = await getUserByUsername(username);

  if (!profileData || profileData.username !== username) {
    return redirect("/");
  }

  // Auth check for privacy enforcement
  const { userId } = await auth();
  const isOwner = userId === profileData.clerkId;
  const isPublic = profileData.public !== false; // public by default

  // If private and visitor is not the owner, show the premium lock screen
  if (!isPublic && !isOwner) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 sm:p-6 lg:p-8 bg-zinc-950 text-white relative overflow-hidden">
        {/* Floating gradient lights */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full blur-[120px] bg-emerald-500/10 animate-pulse pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-[120px] bg-teal-500/10 animate-pulse pointer-events-none" />

        {/* Back button */}
        <Link href="/" className="absolute top-4 left-4 z-20">
          <Button
            variant="outline"
            className="h-10 px-4 border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-all duration-200 gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Button>
        </Link>

        {/* Glassmorphic Lock Card */}
        <div className="w-full max-w-md relative z-10">
          <div className="backdrop-blur-xl bg-zinc-900/80 border border-zinc-800/80 rounded-3xl p-8 sm:p-10 shadow-2xl flex flex-col items-center text-center space-y-6">
            {/* Glowing Icon Wrapper */}
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-500/20 rounded-full blur-xl scale-125" />
              <div className="relative h-20 w-20 rounded-full bg-zinc-900 border border-zinc-800/80 flex items-center justify-center shadow-inner">
                <Lock className="h-9 w-9 text-emerald-400 animate-pulse" />
              </div>
            </div>

            {/* Content */}
            <div className="space-y-2">
              <h2 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                Profile is Private
              </h2>
              <p className="text-zinc-400 font-medium">@{profileData.username}</p>
              <p className="text-sm text-zinc-500 leading-relaxed max-w-xs mx-auto">
                This profile is private and only visible to the owner. Please contact the owner or try again later.
              </p>
            </div>

            {/* Separator */}
            <div className="w-full h-px bg-zinc-800/60" />

            {/* Actions */}
            <div className="w-full space-y-3">
              <Link href="/" className="block w-full">
                <Button className="w-full h-12 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-xl shadow-lg hover:shadow-emerald-500/10 transition-all duration-200 flex items-center justify-center gap-2">
                  <Home className="h-4 w-4" />
                  <span>Go to Homepage</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Footer branding */}
        <div className="absolute bottom-6 text-zinc-600 text-xs tracking-wider flex items-center gap-1.5 z-10 select-none">
          <Image src="/logo.svg" alt="TreeBio" width={20} height={20} className="opacity-40" />
          <span className="font-medium opacity-50">Powered by TreeBio</span>
        </div>
      </div>
    );
  }

  // Log profile visit only if it's public OR if the owner is visiting (avoid inflating statistics)
  if (!isOwner) {
    logProfileVist(profileData.id).catch((err) => {
      console.error("Error logging profile visit:", err);
    });
  }

  return (
    <TreeBioProfile profileData={profileData} isPrivateOwnerView={!isPublic && isOwner} />
  );
};

export default Page;