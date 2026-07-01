import type React from "react"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { AUTH_COOKIE } from "@/lib/auth-constants"
import { AppShell } from "@/components/layout/app-shell"
import { isAuthEnabled } from "@/config/runtime"

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (!isAuthEnabled()) {
    return <AppShell>{children}</AppShell>
  }

  const store = cookies()
  if (!store.get(AUTH_COOKIE)) {
    redirect("/login")
  }

  return <AppShell>{children}</AppShell>
}
