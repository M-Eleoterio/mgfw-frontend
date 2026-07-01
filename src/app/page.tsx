import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { AUTH_COOKIE } from "@/lib/auth-constants"
import { isAuthEnabled } from "@/config/runtime"

export default function HomePage() {
  if (!isAuthEnabled()) {
    redirect("/dashboard")
  }

  const store = cookies()
  redirect(store.get(AUTH_COOKIE) ? "/dashboard" : "/login")
}
