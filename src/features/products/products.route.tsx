"use client"

import { Package } from "lucide-react"
import { CrudFeatureShell } from "@/lib/fw"
import { ProductsModel } from "@/features/products/models/products.model"
import { ProductsList } from "@/features/products/pages/products.list"
import { ProductsCreate } from "@/features/products/pages/products.create"
import { ProductsEdit } from "@/features/products/pages/products.edit"
import type { RouteParams } from "@/lib/fw/api"

export const productsRoute = {
  label: ProductsModel.label,
  description: ProductsModel.description,
  path: `/${ProductsModel.route}`,
  icon: Package,
  component: function ProductsRoutePage({ params }: { params?: RouteParams }) {
    return (
      <CrudFeatureShell
        model={ProductsModel}
        params={params}
        list={(props) => <ProductsList {...props} />}
        create={(props) => <ProductsCreate {...props} />}
        edit={(props) => <ProductsEdit {...props} />}
      />
    )
  },
}
