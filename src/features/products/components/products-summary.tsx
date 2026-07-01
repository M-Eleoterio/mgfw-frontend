import { Card, CardContent } from "@/components/ui/card"
import type { CrudRecord } from "@/lib/fw/storage"

export function ProductsSummary({ records }: { records: CrudRecord[] }) {
  const active = records.filter((record) => Boolean(record.isActive)).length

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardContent className="p-5">
          <p className="text-sm text-muted-foreground">Total</p>
          <p className="mt-2 text-3xl font-semibold">{records.length}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5">
          <p className="text-sm text-muted-foreground">Ativos</p>
          <p className="mt-2 text-3xl font-semibold">{active}</p>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5">
          <p className="text-sm text-muted-foreground">Inativos</p>
          <p className="mt-2 text-3xl font-semibold">{records.length - active}</p>
        </CardContent>
      </Card>
    </div>
  )
}
