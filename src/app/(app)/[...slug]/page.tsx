"use client"

import { getFeatureRoute } from "@/features"

export default function FeaturePage({
  params,
}: {
  params: { slug: string[] }
}) {
  const match = getFeatureRoute(`/${params.slug.join("/")}`)
  if (!match) {
    return (
      <div className="rounded-lg border px-4 py-6 text-sm text-muted-foreground">
        Módulo não encontrado.
      </div>
    )
  }

  const Component = match.route.component
  return <Component params={match.params} />
}
