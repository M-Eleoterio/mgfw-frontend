# 03. Pages and Shell

## Responsabilidade de Cada Peça

### `CrudFeatureShell`

É o coordenador do módulo.

Ele:

- carrega registros do storage
- controla modal de criação
- controla qual registro está em edição
- dispara criação
- dispara atualização
- dispara exclusão

Você normalmente não reimplementa essa lógica em cada feature. Apenas a reutiliza.

### `CrudListPage`

É a base visual da listagem.

Ela:

- renderiza cabeçalho da feature
- mostra o botão de criar quando permitido
- cria o campo de busca
- filtra registros localmente
- monta a tabela
- mostra ações por linha
- aceita `children` para blocos extras acima da tabela

### `CrudCreatePage`

Apesar do nome, hoje é um modal de criação.

Ela:

- abre um `Dialog`
- monta o form dinâmico
- valida com `zod`
- chama `onSubmit`
- fecha o modal

### `CrudEditPage`

Mesmo comportamento do create, mas recebendo o registro atual.

## Como Montar Uma Feature

O padrão mínimo é:

1. criar o model
2. criar a list page
3. criar a create page
4. criar a edit page
5. criar a route da feature

## Exemplo de Listagem

```tsx
import { CrudListPage } from "@/lib/fw"
import type { CrudRecord } from "@/lib/fw/storage"
import { ProductModel } from "../models/product.model"

function ProductListExtras({ records }: { records: CrudRecord[] }) {
  return <div>Total: {records.length}</div>
}

export function ProductList({
  records,
  onCreate,
  onEdit,
  onDelete,
}: {
  records: CrudRecord[]
  onCreate: () => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}) {
  return (
    <CrudListPage
      model={ProductModel}
      records={records}
      onCreate={onCreate}
      onEdit={onEdit}
      onDelete={onDelete}
    >
      <ProductListExtras records={records} />
    </CrudListPage>
  )
}
```

## Exemplo de Create

```tsx
import { CrudCreatePage } from "@/lib/fw"
import { ProductModel } from "../models/product.model"

function ProductCreateExtras() {
  return <p className="text-sm text-muted-foreground">Instruções extras.</p>
}

export function ProductCreate({
  open,
  onOpenChange,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: Record<string, unknown>) => void
}) {
  return (
    <CrudCreatePage
      model={ProductModel}
      open={open}
      onOpenChange={onOpenChange}
      onSubmit={onSubmit}
    >
      <ProductCreateExtras />
    </CrudCreatePage>
  )
}
```

## Exemplo de Edit

```tsx
import { CrudEditPage } from "@/lib/fw"
import type { CrudRecord } from "@/lib/fw/storage"
import { ProductModel } from "../models/product.model"

function ProductEditExtras() {
  return <p className="text-sm text-muted-foreground">Notas extras do edit.</p>
}

export function ProductEdit({
  open,
  onOpenChange,
  record,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  record: CrudRecord | null
  onSubmit: (values: Record<string, unknown>) => void
}) {
  return (
    <CrudEditPage
      model={ProductModel}
      open={open}
      onOpenChange={onOpenChange}
      record={record}
      onSubmit={onSubmit}
    >
      <ProductEditExtras />
    </CrudEditPage>
  )
}
```

## Exemplo de Shell da Feature

```tsx
"use client"

import { Package } from "lucide-react"
import { CrudFeatureShell } from "@/lib/fw"
import { ProductModel } from "./models/product.model"
import { ProductList } from "./pages/product.list"
import { ProductCreate } from "./pages/product.create"
import { ProductEdit } from "./pages/product.edit"

export const productRoute = {
  label: ProductModel.label,
  description: ProductModel.description,
  path: `/${ProductModel.route}`,
  icon: Package,
  component: function ProductRoutePage() {
    return (
      <CrudFeatureShell
        model={ProductModel}
        list={(props) => <ProductList {...props} />}
        create={(props) => <ProductCreate {...props} />}
        edit={(props) => <ProductEdit {...props} />}
      />
    )
  },
}
```

## Props Injetadas Pelo Shell

### `list`

Recebe:

- `records`
- `onCreate`
- `onEdit`
- `onDelete`

### `create`

Recebe:

- `open`
- `onOpenChange`
- `onSubmit`

### `edit`

Recebe:

- `open`
- `onOpenChange`
- `record`
- `onSubmit`

## Comportamento do Edit

Quando o usuário clica em `Editar`:

1. o shell salva `editingId`
2. encontra o registro correspondente em `records`
3. passa esse registro para `CrudEditPage`
4. o form faz `reset` com os dados do registro

## Exclusão

Hoje a exclusão é imediata. Não existe modal de confirmação.

Se isso for crítico para seu caso, você deve adicionar a confirmação na sua list page ou estender o framework.

