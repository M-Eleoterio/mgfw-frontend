export const runtimeConfig = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "",
  authEnabled: process.env.NEXT_PUBLIC_AUTH_ENABLED !== "false",
  apiAuthMode: process.env.NEXT_PUBLIC_API_AUTH_MODE ?? "none",
}

export function isAuthEnabled() {
  return runtimeConfig.authEnabled
}
