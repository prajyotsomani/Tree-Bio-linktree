"use client"

import type React from "react"

import { SidebarProvider } from "@/components/ui/sidebar"  // -> it is provided  by shadcn/ui

export function SidebarWrapper({
  children,
  defaultOpen = true,
}: {
  children: React.ReactNode
  defaultOpen?: boolean
}) {
  return <SidebarProvider defaultOpen={defaultOpen}>{children}</SidebarProvider>
}