import { CrudListPage } from "@/lib/fw"
import type { CrudRecord } from "@/lib/fw/storage"
import { ProductsModel } from "@/features/products/models/products.model"
import { ProductsSummary } from "@/features/products/components/products-summary"

export function ProductsList({
  records,
  loading,
  error,
  onCreate,
  onEdit,
  onDelete,
}: {
  records: CrudRecord[]
  loading: boolean
  error: string | null
  onCreate: () => void
  onEdit: (id: string) => void
  onDelete: (id: string) => Promise<void>
}) {
  return (
    <CrudListPage
      model={ProductsModel}
      records={records}
      loading={loading}
      error={error}
      onCreate={onCreate}
      onEdit={onEdit}
      onDelete={onDelete}
    >
      <ProductsSummary records={records} />
    </CrudListPage>
  )
}
