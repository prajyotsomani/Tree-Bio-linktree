// app/admin/settings/page.tsx
"use client";

import { useState, useEffect } from "react";
import useSWR from "swr";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Settings as SettingsIcon, Loader2, Camera } from "lucide-react";
import Link from "next/link";
import { UploadButton } from "@uploadthing/react";
import type { OurFileRouter } from "@/uploadthing";
import { deleteUserAvatar, togglePublicProfile } from "@/modules/profile/actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// SWR Fetcher
const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function SettingsPage() {
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [togglingPrivacy, setTogglingPrivacy] = useState(false);
  const [isPublic, setIsPublic] = useState(true);

  // SWR — CACHED + AUTO REFRESH
  const { data: user, error, isLoading, mutate } = useSWR("/api/user", fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    refreshInterval: 30000,
  });

  // Avatar URL and Privacy update
  useEffect(() => {
    if (user?.imageUrl) {
      setAvatarUrl(user.imageUrl);
    }
    if (user?.publicMetadata) {
      setIsPublic(user.publicMetadata.public !== false);
    }
  }, [user]);

  const handleTogglePrivacy = async () => {
    setTogglingPrivacy(true);
    const newPrivacyState = !isPublic;
    try {
      const res = await togglePublicProfile(newPrivacyState);
      if (res.success) {
        setIsPublic(newPrivacyState);
        // Optimistically mutate the local SWR cache immediately so the UI is perfectly synced
        if (user) {
          mutate(
            {
              ...user,
              publicMetadata: {
                ...user.publicMetadata,
                public: newPrivacyState,
              },
            },
            false
          );
        }
        alert(`Profile is now ${newPrivacyState ? "Public" : "Private"}!`);
      } else {
        alert(`Failed to update privacy: ${res.error}`);
      }
    } catch (err: unknown) {
      alert(`An error occurred: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setTogglingPrivacy(false);
    }
  };

  const handleUploadComplete = (res: { url: string }[]) => {
    setUploading(false);
    if (res?.[0]?.url) {
      setAvatarUrl(res[0].url);
      alert("Avatar updated! Reloading...");
      window.location.reload();
    }
  };

  const handleRemovePhoto = async () => {
    setRemoving(true);
    try {
      const res = await deleteUserAvatar();
      if (res.success) {
        setAvatarUrl("");
        setDialogOpen(false);
        alert("Avatar removed successfully! Reloading...");
        window.location.reload();
      } else {
        alert(`Failed to remove avatar: ${res.error}`);
      }
    } catch (err: unknown) {
      alert(`An error occurred: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setRemoving(false);
    }
  };

  // LOADING SPINNER
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-neutral-900 space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
        <p className="text-sm text-gray-600 dark:text-gray-400">Loading your profile...</p>
      </div>
    );
  }

  // ERROR / NOT SIGNED IN
  if (error || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 dark:bg-neutral-900 space-y-4">
        <div className="text-center">
          <p className="text-lg font-medium text-gray-900 dark:text-white">Access Denied</p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Please sign in to continue</p>
        </div>
        <Link href="/sign-in">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
            Sign In
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-neutral-900 p-6 transition-colors duration-300">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link href="/my-tree">
            <Button variant="ghost" size="icon" className="hover:bg-gray-200 dark:hover:bg-neutral-800 animate-fade-in">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <SettingsIcon className="h-7 w-7 text-gray-900 dark:text-white" />
            Settings
          </h1>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Profile Card */}
          <Card className="bg-white dark:bg-neutral-800 border-gray-200 dark:border-neutral-700 shadow-sm relative overflow-hidden transition-all hover:shadow-md">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-gray-100">Profile</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Update your personal information
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* INSTAGRAM-STYLE AVATAR SECTION */}
              <div className="flex items-center gap-6 py-2">
                <div 
                  onClick={() => setDialogOpen(true)}
                  className="relative group cursor-pointer h-20 w-20 rounded-full overflow-hidden ring-4 ring-emerald-500/10 dark:ring-emerald-500/30 hover:ring-emerald-500 transition-all duration-300 shadow-md flex-shrink-0"
                >
                  <Avatar className="h-full w-full">
                    <AvatarImage src={avatarUrl} className="object-cover h-full w-full" />
                    <AvatarFallback className="bg-gradient-to-tr from-emerald-500 to-teal-500 text-white font-bold text-xl flex items-center justify-center h-full w-full">
                      {user.firstName?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  {/* Instagram Hover Overlay */}
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Camera className="h-5 w-5 text-white animate-pulse" />
                    <span className="text-[10px] text-white font-bold mt-1">Change</span>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white leading-tight">
                    {user.firstName} {user.lastName}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    @{user.username || "No username"}
                  </p>
                  <button
                    onClick={() => setDialogOpen(true)}
                    className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors duration-200 cursor-pointer flex items-center gap-1.5"
                  >
                    Change profile photo
                  </button>
                </div>
              </div>

              {/* UPLOADING STATE INDICATOR */}
              {uploading && (
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl text-sm text-emerald-700 dark:text-emerald-400 animate-pulse">
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-emerald-400" />
                  Uploading and updating your profile picture...
                </div>
              )}
            </CardContent>
          </Card>

          {/* Account Card */}
          <Card className="bg-white dark:bg-neutral-800 border-gray-200 dark:border-neutral-700 shadow-sm">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-gray-100">Account</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Manage your account settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-700">
                Change Password
              </Button>
              <Button variant="outline" className="w-full justify-start border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-700">
                Enable 2FA
              </Button>
              <Button variant="outline" className="w-full justify-start border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-700">
                Download Data
              </Button>
            </CardContent>
          </Card>

          {/* Privacy Card */}
          <Card className="md:col-span-2 bg-white dark:bg-neutral-800 border-gray-200 dark:border-neutral-700 shadow-sm">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-gray-100">Privacy & Security</CardTitle>
              <CardDescription className="text-gray-600 dark:text-gray-400">
                Control your data and visibility
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={handleTogglePrivacy}
                disabled={togglingPrivacy}
                variant="outline"
                className={`w-full justify-between border-gray-300 dark:border-neutral-600 transition-all duration-300 py-6 px-4 ${
                  isPublic 
                    ? "hover:bg-emerald-50/50 dark:hover:bg-emerald-950/10 hover:border-emerald-500/50" 
                    : "hover:bg-amber-50/50 dark:hover:bg-amber-950/10 hover:border-amber-500/50"
                }`}
              >
                <div className="flex flex-col items-start gap-0.5 text-left">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Public Profile</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {isPublic 
                      ? "Anyone on the internet can view your links and bio." 
                      : "Only you can view your bio. External visitors will see a private screen."}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {togglingPrivacy ? (
                    <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                  ) : isPublic ? (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/40">
                      On (Public)
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800/40">
                      Off (Private)
                    </span>
                  )}
                </div>
              </Button>
              <Button variant="destructive" className="w-full hover:bg-red-600 py-6">
                Delete Account
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* INSTAGRAM-STYLE ACTION MODAL */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent 
          showCloseButton={false}
          className="max-w-[340px] p-0 rounded-2xl overflow-hidden border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-2xl transition-all duration-300 gap-0"
        >
          <DialogHeader className="p-6 pb-5 flex flex-col items-center border-b border-gray-100 dark:border-neutral-800">
            <div className="h-16 w-16 rounded-full overflow-hidden ring-2 ring-gray-100 dark:ring-neutral-800 mb-3 shadow-inner">
              <Avatar className="h-full w-full">
                <AvatarImage src={avatarUrl} className="object-cover h-full w-full" />
                <AvatarFallback className="bg-gradient-to-tr from-emerald-500 to-teal-500 text-white font-bold text-lg flex items-center justify-center h-full w-full">
                  {user.firstName?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
            </div>
            <DialogTitle className="text-lg font-bold text-gray-900 dark:text-white text-center">
              Change Profile Photo
            </DialogTitle>
            <DialogDescription className="text-xs text-gray-500 dark:text-gray-400 text-center mt-1">
              Select an option to update your photo
            </DialogDescription>
          </DialogHeader>

          {/* Options Row Lists */}
          <div className="flex flex-col divide-y divide-gray-100 dark:divide-neutral-800">
            {/* Upload Action */}
            <div className="w-full text-center hover:bg-gray-50 dark:hover:bg-neutral-800/40 transition-colors duration-200 flex items-center justify-center cursor-pointer">
              <UploadButton<OurFileRouter, "avatarUploader">
                endpoint="avatarUploader"
                onClientUploadComplete={handleUploadComplete}
                onUploadBegin={() => {
                  setUploading(true);
                  setDialogOpen(false);
                }}
                onUploadError={(error: Error) => {
                  setUploading(false);
                  alert(`ERROR! ${error.message}`);
                }}
                appearance={{
                  button: "w-full bg-transparent hover:bg-transparent text-emerald-600 dark:text-emerald-400 font-bold py-3.5 text-sm transition-colors cursor-pointer border-none shadow-none focus-visible:ring-0 focus-visible:ring-offset-0",
                  allowedContent: "hidden",
                  container: "w-full p-0 m-0"
                }}
                content={{
                  button: "Upload Photo"
                }}
              />
            </div>

            {/* Remove Action */}
            {avatarUrl && (
              <button
                onClick={handleRemovePhoto}
                disabled={removing}
                className="w-full py-3.5 text-center text-sm font-bold text-red-500 hover:bg-gray-50 dark:hover:bg-neutral-800/40 hover:text-red-600 disabled:opacity-50 transition-colors duration-200 cursor-pointer"
              >
                {removing ? "Removing..." : "Remove Current Photo"}
              </button>
            )}

            {/* Cancel Action */}
            <button
              onClick={() => setDialogOpen(false)}
              className="w-full py-3.5 text-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-neutral-800/40 transition-colors duration-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}