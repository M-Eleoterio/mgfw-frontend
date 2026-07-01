"use client"

import { runtimeConfig } from "@/config/runtime"
import { AUTH_STORAGE } from "@/lib/auth-constants"
import type { CrudRecord } from "@/lib/fw/storage"

export type RouteParams = Record<string, string>

export interface ModelApiConfig {
  route?: string
  idField?: string
  auth?: "inherit" | "none"
}

function normalizePath(path: string) {
  return path.startsWith("/") ? path : `/${path}`
}

function buildAuthHeaders(auth: ModelApiConfig["auth"]) {
  if (auth === "none" || runtimeConfig.apiAuthMode === "none") {
    return {}
  }

  if (typeof window === "undefined") {
    return {}
  }

  const raw = window.localStorage.getItem(AUTH_STORAGE)
  if (!raw) {
    return {}
  }

  try {
    const session = JSON.parse(raw) as { token?: string }
    return session.token ? { Authorization: `Bearer ${session.token}` } : {}
  } catch {
    return {}
  }
}

function proxyUrl(path: string) {
  return `/api/proxy${normalizePath(path)}`
}

function parseJsonOrNull(response: Response) {
  if (response.status === 204) {
    return null
  }

  return response.text().then((body) => (body ? JSON.parse(body) : null))
}

export function resolveTemplatePath(template: string, params: RouteParams = {}) {
  return normalizePath(
    template.replace(/:([a-zA-Z0-9_]+)/g, (_, key: string) => {
      const value = params[key]
      if (!value) {
        throw new Error(`Parâmetro de rota ausente: ${key}`)
      }
      return encodeURIComponent(value)
    })
  )
}

export function extractListPayload(payload: unknown) {
  if (Array.isArray(payload)) {
    return payload as CrudRecord[]
  }

  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    Array.isArray((payload as { data?: unknown[] }).data)
  ) {
    return (payload as { data: CrudRecord[] }).data
  }

  return []
}

export async function requestJson<T>(
  path: string,
  init: RequestInit = {},
  auth: ModelApiConfig["auth"] = "inherit"
) {
  const headers = new Headers(init.headers)
  const authHeaders = buildAuthHeaders(auth)

  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json")
  }

  if (authHeaders.Authorization && !headers.has("Authorization")) {
    headers.set("Authorization", authHeaders.Authorization)
  }

  const response = await fetch(proxyUrl(path), {
    ...init,
    headers,
  })

  const payload = await parseJsonOrNull(response)

  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && "message" in payload
        ? String((payload as { message?: unknown }).message)
        : "Falha na comunicação com a API"
    throw new Error(message)
  }

  return payload as T
}
