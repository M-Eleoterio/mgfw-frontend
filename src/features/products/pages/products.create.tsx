import { CrudCreatePage } from "@/lib/fw"
import { ProductsModel } from "@/features/products/models/products.model"

function ProductsCreateComponent() {
  return (
    <p className="text-sm text-muted-foreground">
      Espaço para campos ou instruções extras dos produtos.
    </p>
  )
}

export function ProductsCreate({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: Record<string, unknown>) => Promise<void>
}) {
  return (
    <CrudCreatePage
      model={ProductsModel}
      open={open}
      onOpenChange={onOpenChange}
      onSubmit={onSubmit}
    >
      <ProductsCreateComponent />
    </CrudCreatePage>
  )
}
