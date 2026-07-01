"use client"

import type React from "react"
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react"
import { AUTH_COOKIE, AUTH_STORAGE } from "@/lib/auth-constants"
import { isAuthEnabled } from "@/config/runtime"

export interface AuthSession {
  email: string
  name: string
  token: string
}

interface AuthContextType {
  user: AuthSession | null
  loading: boolean
  login: (session: { email: string; name?: string }) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function setCookie(value: string) {
  document.cookie = `${AUTH_COOKIE}=${value}; path=/; max-age=86400`
}

function clearCookie() {
  document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0`
}

function readStoredSession(): AuthSession | null {
  if (typeof window === "undefined") {
    return null
  }

  const raw = window.localStorage.getItem(AUTH_STORAGE)
  if (!raw) {
    return null
  }

  try {
    return JSON.parse(raw) as AuthSession
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthSession | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthEnabled()) {
      setLoading(false)
      return
    }

    setUser(readStoredSession())
    setLoading(false)
  }, [])

  const login = ({ email, name }: { email: string; name?: string }) => {
    if (!isAuthEnabled()) {
      return
    }

    const session: AuthSession = {
      email,
      name: name?.trim() || "Operator",
      token: "fake-jwt-token",
    }

    setCookie(session.token)
    window.localStorage.setItem(AUTH_STORAGE, JSON.stringify(session))
    setUser(session)
  }

  const logout = () => {
    if (!isAuthEnabled()) {
      window.location.href = "/dashboard"
      return
    }

    clearCookie()
    window.localStorage.removeItem(AUTH_STORAGE)
    setUser(null)
    window.location.href = "/login"
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
