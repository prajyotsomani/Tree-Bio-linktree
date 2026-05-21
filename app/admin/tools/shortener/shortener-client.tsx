"use client";

import React, { useState, useTransition } from "react";
import { 
  createShortenedLink, 
  deleteShortenedLink, 
  toggleShortenedLinkArchive 
} from "./actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { 
  Copy, 
  Trash2, 
  ExternalLink, 
  MousePointer, 
  Plus, 
  Sparkles, 
  Loader2, 
  Eye, 
  EyeOff,
  Link as LinkIcon
} from "lucide-react";

interface LinkItem {
  id: string;
  title: string;
  url: string;
  clickCount: number;
  isArchived: boolean;
  createdAt: Date;
}

interface ShortenerClientProps {
  initialLinks: LinkItem[];
}

export function ShortenerClient({ initialLinks }: ShortenerClientProps) {
  const [links, setLinks] = useState<LinkItem[]>(initialLinks);
  const [title, setTitle] = useState("");
  const [destinationUrl, setDestinationUrl] = useState("");
  const [showOnProfile, setShowOnProfile] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error("Please enter a link title.");
      return;
    }

    if (!destinationUrl.trim() || destinationUrl === "https://") {
      toast.error("Please enter a valid destination URL.");
      return;
    }

    // Quick regex validation
    try {
      new URL(destinationUrl);
    } catch {
      toast.error("Format error: Destination URL must include http:// or https://");
      return;
    }

    startTransition(async () => {
      const res = await createShortenedLink({
        title: title.trim(),
        url: destinationUrl.trim(),
        isArchived: !showOnProfile, // if showOnProfile is false, link is archived
      });

      if (res.success && res.data) {
        toast.success("Shortened link created successfully!");
        setLinks(prev => [res.data as LinkItem, ...prev]);
        setTitle("");
        setDestinationUrl("https://");
        setShowOnProfile(false);
      } else {
        toast.error(res.error || "Failed to create short URL.");
      }
    });
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this shortened link? All analytics data for it will be lost.")) return;

    const previousLinks = [...links];
    setLinks(prev => prev.filter(l => l.id !== id));

    const res = await deleteShortenedLink(id);
    if (res.success) {
      toast.success("Shortened link deleted successfully.");
    } else {
      setLinks(previousLinks);
      toast.error(res.error || "Failed to delete shortened link.");
    }
  };

  const handleToggleArchive = async (id: string, currentlyArchived: boolean) => {
    const nextArchived = !currentlyArchived;
    
    // Optimistic UI update
    setLinks(prev => prev.map(l => l.id === id ? { ...l, isArchived: nextArchived } : l));

    const res = await toggleShortenedLinkArchive(id, nextArchived);
    if (res.success) {
      toast.success(
        nextArchived 
          ? "Link hidden from your public TreeBio profile." 
          : "Link is now visible on your public TreeBio profile!"
      );
    } else {
      // Revert if error
      setLinks(prev => prev.map(l => l.id === id ? { ...l, isArchived: currentlyArchived } : l));
      toast.error(res.error || "Failed to update link visibility.");
    }
  };

  const getShortUrl = (id: string) => {
    if (typeof window === "undefined") return `/l/${id}`;
    return `${window.location.origin}/l/${id}`;
  };

  const handleCopy = (id: string) => {
    const url = getShortUrl(id);
    navigator.clipboard.writeText(url);
    toast.success("Short URL copied to clipboard!");
  };

  return (
    <div className="grid gap-6 md:grid-cols-5">
      {/* Shorten Form */}
      <Card className="md:col-span-2 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 h-fit">
        <CardHeader>
          <CardTitle className="text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-500" />
            Shorten a New Link
          </CardTitle>
          <CardDescription className="text-zinc-500 dark:text-zinc-400">
            Paste your long URL to instantly convert it into a tracked TreeBio redirect link.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleShorten} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="link-title" className="text-zinc-750 dark:text-zinc-300">Link Title / Label</Label>
              <Input
                id="link-title"
                type="text"
                placeholder="e.g. My Newsletter, Personal Blog"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border-zinc-200 dark:border-zinc-800 bg-transparent focus-visible:ring-emerald-500"
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="destination" className="text-zinc-750 dark:text-zinc-300">Long Destination URL</Label>
              <Input
                id="destination"
                type="url"
                placeholder="https://mywebsite.com/newsletter/signup/october"
                value={destinationUrl}
                onChange={(e) => setDestinationUrl(e.target.value)}
                className="border-zinc-200 dark:border-zinc-800 bg-transparent focus-visible:ring-emerald-500 font-mono text-sm"
                disabled={isPending}
              />
            </div>

            {/* Profile sync toggle */}
            <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-950 p-3 rounded-lg border border-zinc-200 dark:border-zinc-900">
              <div className="space-y-0.5">
                <Label htmlFor="show-on-profile" className="text-zinc-800 dark:text-zinc-200 text-sm font-semibold">
                  Show on TreeBio Profile
                </Label>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Enable to add this link to your public bio page.
                </p>
              </div>
              <Switch
                id="show-on-profile"
                checked={showOnProfile}
                onCheckedChange={setShowOnProfile}
                className="data-[state=checked]:bg-emerald-600"
                disabled={isPending}
              />
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center justify-center gap-1.5"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating Redirect...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Shorten URL
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Shortened Links List */}
      <Card className="md:col-span-3 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
        <CardHeader>
          <CardTitle className="text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <LinkIcon className="h-5 w-5 text-emerald-500" />
            Active Redirects ({links.length})
          </CardTitle>
          <CardDescription className="text-zinc-500 dark:text-zinc-400">
            Copy short links, inspect targets, and toggle profile rendering.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {links.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl">
              <LinkIcon className="h-8 w-8 text-zinc-350 dark:text-zinc-700 mx-auto mb-3" />
              <p className="text-zinc-800 dark:text-zinc-250 font-medium">No shortened links yet</p>
              <p className="text-zinc-500 dark:text-zinc-450 text-xs mt-1">Shorten a URL on the left to get started!</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">
              {links.map((link) => (
                <div
                  key={link.id}
                  className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-sm"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-zinc-900 dark:text-zinc-100 truncate text-sm">
                        {link.title}
                      </h4>
                      {link.isArchived ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 border border-zinc-200 dark:border-zinc-750 flex items-center gap-1">
                          <EyeOff className="h-2.5 w-2.5" /> Shortener Only
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-250/20 flex items-center gap-1">
                          <Eye className="h-2.5 w-2.5" /> Visible on Profile
                        </span>
                      )}
                    </div>
                    
                    {/* Short link row with click-to-copy */}
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 truncate">
                        {getShortUrl(link.id)}
                      </p>
                      <button
                        onClick={() => handleCopy(link.id)}
                        className="p-1 rounded bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-500 dark:text-zinc-400 transition-colors"
                        title="Copy Short URL"
                      >
                        <Copy className="h-3 w-3" />
                      </button>
                    </div>

                    <p className="text-xs text-zinc-450 dark:text-zinc-500 truncate flex items-center gap-1">
                      <ExternalLink className="h-3 w-3" />
                      Redirects to: <span className="font-mono">{link.url}</span>
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-zinc-200 dark:border-zinc-800">
                    {/* Total clicks stats */}
                    <div className="flex items-center gap-1 text-zinc-600 dark:text-zinc-400 bg-white dark:bg-zinc-900 border border-zinc-250 dark:border-zinc-800 px-2.5 py-1 rounded-lg">
                      <MousePointer className="h-3.5 w-3.5 text-emerald-500" />
                      <span className="text-xs font-semibold">{link.clickCount.toLocaleString()}</span>
                    </div>

                    {/* Toggle Profile Visibility */}
                    <button
                      onClick={() => handleToggleArchive(link.id, link.isArchived)}
                      className={`p-2 rounded-lg border transition-colors ${
                        link.isArchived 
                          ? "border-zinc-250 dark:border-zinc-800 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                          : "border-emerald-250/20 text-emerald-600 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/10 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                      }`}
                      title={link.isArchived ? "Publish to Bio Profile" : "Hide from Bio Profile"}
                    >
                      {link.isArchived ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>

                    {/* Delete button */}
                    <button
                      onClick={() => handleDelete(link.id)}
                      className="p-2 rounded-lg border border-red-200/50 hover:bg-red-50 dark:border-red-950/30 dark:hover:bg-red-950/20 text-red-500 transition-colors"
                      title="Delete Redirect Link"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
