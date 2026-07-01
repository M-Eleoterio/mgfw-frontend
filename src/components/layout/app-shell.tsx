import type React from "react"
import { Sidebar } from "@/components/layout/sidebar"

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="min-h-screen lg:pl-80">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  )
}
