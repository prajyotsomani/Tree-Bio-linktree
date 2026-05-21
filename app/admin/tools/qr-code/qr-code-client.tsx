"use client";

import React, { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Copy, Download, Link as LinkIcon, QrCode as QrIcon, RefreshCw, Sparkles } from "lucide-react";

interface QRCodeClientProps {
  username: string;
}

const colorPresets = [
  { name: "TreeBio Emerald", dark: "#10b981", light: "#ffffff" },
  { name: "Deep Forest", dark: "#065f46", light: "#f0fdf4" },
  { name: "Midnight Black", dark: "#09090b", light: "#ffffff" },
  { name: "Ocean Waves", dark: "#0284c7", light: "#f0f9ff" },
  { name: "Neon Violet", dark: "#8b5cf6", light: "#f5f3ff" },
];

export function QRCodeClient({ username }: QRCodeClientProps) {
  const [linkType, setLinkType] = useState<"profile" | "custom">("profile");
  const [customUrl, setCustomUrl] = useState("https://");
  const [size, setSize] = useState(300);
  const [fgColor, setFgColor] = useState("#10b981");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [includeBadge, setIncludeBadge] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Compute final URL
  const profileUrl = typeof window !== "undefined" 
    ? `${window.location.origin}/u/${username}` 
    : `/u/${username}`;
    
  const activeUrl = linkType === "profile" ? profileUrl : customUrl;

  const renderQRCode = React.useCallback(() => {
    if (!canvasRef.current) return;
    setIsGenerating(true);

    QRCode.toCanvas(
      canvasRef.current,
      activeUrl,
      {
        width: size,
        margin: 2,
        color: {
          dark: fgColor,
          light: bgColor,
        },
        errorCorrectionLevel: "H", // High correction to allow central badges
      },
      (err) => {
        setIsGenerating(false);
        if (err) {
          console.error("QR Code generation error:", err);
          toast.error("Failed to generate QR Code. Check URL formatting.");
          return;
        }

        // Draw central TreeBio Brand Badge
        if (includeBadge && canvasRef.current) {
          const canvas = canvasRef.current;
          const ctx = canvas.getContext("2d");
          if (!ctx) return;

          const center = canvas.width / 2;
          const radius = canvas.width * 0.09; // 9% size radius

          // 1. Draw outer white outline boundary
          ctx.beginPath();
          ctx.arc(center, center, radius + 2, 0, 2 * Math.PI);
          ctx.fillStyle = bgColor === "transparent" || bgColor === "#ffffff00" ? "#ffffff" : bgColor;
          ctx.fill();

          // 2. Draw solid primary emerald circle
          ctx.beginPath();
          ctx.arc(center, center, radius, 0, 2 * Math.PI);
          ctx.fillStyle = "#10b981"; // Signature TreeBio green
          ctx.fill();

          // 3. Draw a micro white leaf leaf core
          ctx.beginPath();
          ctx.arc(center, center - radius * 0.25, radius * 0.25, 0, Math.PI, false);
          ctx.arc(center, center + radius * 0.25, radius * 0.25, Math.PI, 0, false);
          ctx.closePath();
          ctx.fillStyle = "#ffffff";
          ctx.fill();

          // Draw middle trunk leaf line
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(center - 1.5, center - radius * 0.4, 3, radius * 0.9);
        }
      }
    );
  }, [activeUrl, size, fgColor, bgColor, includeBadge]);

  useEffect(() => {
    renderQRCode();
  }, [renderQRCode]);


  const handleDownload = () => {
    if (!canvasRef.current) return;
    try {
      const link = document.createElement("a");
      link.download = `treebio-qr-${username || "code"}.png`;
      link.href = canvasRef.current.toDataURL("image/png");
      link.click();
      toast.success("QR Code PNG downloaded successfully!");
    } catch {
      toast.error("Download failed. Try opening the image in a new tab.");
    }
  };

  const handleCopy = () => {
    if (!canvasRef.current) return;
    try {
      canvasRef.current.toBlob(async (blob) => {
        if (!blob) {
          toast.error("Unable to copy. Could not generate image blob.");
          return;
        }
        await navigator.clipboard.write([
          new ClipboardItem({ "image/png": blob })
        ]);
        toast.success("QR Code image copied directly to clipboard!");
      });
    } catch (err) {
      console.error(err);
      toast.error("Clipboard copy failed. Your browser may require manual download.");
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-5">
      {/* Control Panel */}
      <Card className="md:col-span-3 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
        <CardHeader>
          <CardTitle className="text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-500" />
            Customize QR Options
          </CardTitle>
          <CardDescription className="text-zinc-500 dark:text-zinc-400">
            Tailor the link, dimensions, colors, and badge branding.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Link Type Selector */}
          <div className="space-y-2">
            <Label className="text-zinc-700 dark:text-zinc-300">Target Link Destination</Label>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={linkType === "profile" ? "default" : "outline"}
                onClick={() => setLinkType("profile")}
                className={linkType === "profile" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "border-zinc-200 dark:border-zinc-800"}
              >
                My TreeBio Profile
              </Button>
              <Button
                variant={linkType === "custom" ? "default" : "outline"}
                onClick={() => setLinkType("custom")}
                className={linkType === "custom" ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "border-zinc-200 dark:border-zinc-800"}
              >
                Custom Web URL
              </Button>
            </div>
          </div>

          {/* URL Inputs */}
          {linkType === "profile" ? (
            <div className="space-y-1.5 bg-zinc-50 dark:bg-zinc-950 p-3 rounded-lg border border-zinc-200 dark:border-zinc-900">
              <Label className="text-zinc-500 dark:text-zinc-400 text-xs">Profile URL Destination</Label>
              <p className="text-sm font-mono text-emerald-600 dark:text-emerald-400 truncate flex items-center gap-1.5">
                <LinkIcon className="h-3.5 w-3.5" />
                {profileUrl}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="custom-url" className="text-zinc-700 dark:text-zinc-300">Custom Destination URL</Label>
              <Input
                id="custom-url"
                type="url"
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                className="border-zinc-200 dark:border-zinc-800 bg-transparent focus-visible:ring-emerald-500"
                placeholder="https://example.com/my-page"
              />
            </div>
          )}

          {/* Dimension Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label className="text-zinc-700 dark:text-zinc-300">QR Code Size ({size}x{size}px)</Label>
              <span className="text-xs text-zinc-500">{size >= 300 ? "High Quality" : "Standard"}</span>
            </div>
            <Slider
              min={150}
              max={450}
              step={25}
              value={[size]}
              onValueChange={(val) => setSize(val[0])}
              className="py-1 accent-emerald-500"
            />
          </div>

          {/* Palette Presets */}
          <div className="space-y-2">
            <Label className="text-zinc-700 dark:text-zinc-300">Theme Palette Presets</Label>
            <div className="flex flex-wrap gap-2">
              {colorPresets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => {
                    setFgColor(preset.dark);
                    setBgColor(preset.light);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 transition-colors"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-zinc-200 dark:border-zinc-700 shadow-sm"
                    style={{ backgroundColor: preset.dark }}
                  ></span>
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Color Fine Tuning */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fg-color" className="text-zinc-700 dark:text-zinc-300">Foreground Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="fg-color"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="w-10 h-10 p-0 border border-zinc-250 rounded-lg cursor-pointer"
                />
                <Input
                  type="text"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="font-mono text-sm border-zinc-250 dark:border-zinc-800"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="bg-color" className="text-zinc-700 dark:text-zinc-300">Background Color</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="bg-color"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="w-10 h-10 p-0 border border-zinc-250 rounded-lg cursor-pointer"
                />
                <Input
                  type="text"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="font-mono text-sm border-zinc-250 dark:border-zinc-800"
                />
              </div>
            </div>
          </div>

          {/* Brand badge toggler */}
          <div className="flex items-center justify-between bg-zinc-50 dark:bg-zinc-950 p-4 rounded-xl border border-zinc-200 dark:border-zinc-900">
            <div className="space-y-0.5">
              <Label className="text-zinc-800 dark:text-zinc-200 font-semibold">Center Brand Badge</Label>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Overlay signature TreeBio badge logo at the center (High Correction Mode).
              </p>
            </div>
            <Switch
              checked={includeBadge}
              onCheckedChange={setIncludeBadge}
              className="data-[state=checked]:bg-emerald-600"
            />
          </div>
        </CardContent>
      </Card>

      {/* Visual Preview */}
      <Card className="md:col-span-2 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 flex flex-col justify-between">
        <CardHeader>
          <CardTitle className="text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
            <QrIcon className="h-5 w-5 text-emerald-500" />
            Live QR Preview
          </CardTitle>
          <CardDescription className="text-zinc-500 dark:text-zinc-400">
            Real-time scanner updates.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center flex-1 py-6 space-y-6">
          <div className="relative p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 shadow-inner flex items-center justify-center min-w-[200px] min-h-[200px]">
            {isGenerating && (
              <div className="absolute inset-0 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-xs flex items-center justify-center rounded-2xl">
                <RefreshCw className="h-6 w-6 animate-spin text-emerald-600" />
              </div>
            )}
            <canvas
              ref={canvasRef}
              className="max-w-full h-auto rounded-lg shadow-sm border border-zinc-100 dark:border-zinc-850"
            />
          </div>

          <div className="w-full flex flex-col gap-2">
            <Button
              onClick={handleCopy}
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-950 font-semibold gap-1.5"
            >
              <Copy className="h-4 w-4" />
              Copy Image
            </Button>
            <Button
              onClick={handleDownload}
              variant="outline"
              className="w-full border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 gap-1.5"
            >
              <Download className="h-4 w-4 text-emerald-500" />
              Download PNG
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
