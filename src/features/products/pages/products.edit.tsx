import { CrudEditPage } from "@/lib/fw"
import { ProductsModel } from "@/features/products/models/products.model"
import type { CrudRecord } from "@/lib/fw/storage"

function ProductsEditComponent() {
  return (
    <p className="text-sm text-muted-foreground">
      Espaço para blocos extras antes do submit do produto.
    </p>
  )
}

export function ProductsEdit({
  open,
  onOpenChange,
  record,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  record: CrudRecord | null
  onSubmit: (values: Record<string, unknown>) => Promise<void>
}) {
  return (
    <CrudEditPage
      model={ProductsModel}
      open={open}
      onOpenChange={onOpenChange}
      record={record}
      onSubmit={onSubmit}
    >
      <ProductsEditComponent />
    </CrudEditPage>
  )
}
