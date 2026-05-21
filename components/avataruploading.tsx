// components/AvatarUploader.tsx
"use client";

import { UploadDropzone } from "@uploadthing/react";
import type { OurFileRouter } from "@/uploadthing";

type Props = {
  onUploadComplete: (url: string) => void;
};

export default function AvatarUploader({ onUploadComplete }: Props) {
  return (
    <UploadDropzone<OurFileRouter, "avatarUploader">  // YE SAHI HAI
      endpoint="avatarUploader"
      onClientUploadComplete={(res) => {
        if (res?.[0]?.url) {
          onUploadComplete(res[0].url);
        }
      }}
      onUploadError={(error) => {
        alert(`Upload failed: ${error.message}`);
      }}
      className="border-2 border-dashed border-emerald-500 dark:border-emerald-400 rounded-lg p-6 text-center cursor-pointer hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
      content={{
        label: "Drop your avatar here",
        allowedContent: "Images up to 4MB",
      }}
    />
  );
}