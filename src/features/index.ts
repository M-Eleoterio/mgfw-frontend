import type { ReactNode } from "react"
import { LayoutDashboard } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import type { RouteParams } from "@/lib/fw/api"
import { productsRoute } from "@/features/products/products.route"

export interface FeatureRoute {
  label: string
  description: string
  path: string
  icon: LucideIcon
  component: (props: { params?: RouteParams }) => ReactNode
}

export const featureRoutes: FeatureRoute[] = [productsRoute]

export const navigationItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  ...featureRoutes
    .filter((route) => !route.path.includes("["))
    .map((route) => ({
      label: route.label,
      href: route.path,
      icon: route.icon,
    })),
]

function patternToRegex(path: string) {
  return new RegExp(`^${path.replace(/\[([^\]]+)\]/g, "(?<$1>[^/]+)")}$`)
}

export function getFeatureRoute(path: string) {
  for (const route of featureRoutes) {
    const match = path.match(patternToRegex(route.path))
    if (!match) {
      continue
    }

    return {
      route,
      params: (match.groups ?? {}) as RouteParams,
    }
  }

  return null
}
