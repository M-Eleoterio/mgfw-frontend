# 07. Recipes

## Receita 1: Criar uma Nova Feature do Zero

Suponha um módulo `customers`.

### Estrutura recomendada

```txt
src/features/customers/
  components/
  hooks/
  models/
    customers.model.ts
  pages/
    customers.list.tsx
    customers.create.tsx
    customers.edit.tsx
  services/
  customers.route.tsx
```

### Passo 1: model

```tsx
import {
  defineModel,
  type FieldBoolean,
  type FieldString,
  type ModelConfig,
} from "@/lib/fw"

interface CustomerModel extends ModelConfig {
  fields: {
    name: FieldString
    email: FieldString
    isActive: FieldBoolean
  }
}

export const CustomersModel = defineModel<CustomerModel>({
  label: "Clientes",
  description: "Gestão global de clientes.",
  route: "customers",
  settings: {
    create: true,
    edit: true,
    delete: true,
  },
  fields: {
    name: {
      label: "Nome",
      type: "string",
      config: {
        require: true,
        edit: true,
        list: true,
        filter: false,
        size: 6,
        search: true,
      },
    },
    email: {
      label: "E-mail",
      type: "string",
      config: {
        require: true,
        edit: true,
        list: true,
        filter: true,
        size: 6,
        search: true,
      },
    },
    isActive: {
      label: "Status",
      type: "boolean",
      config: {
        require: false,
        edit: true,
        list: true,
        filter: true,
        size: 12,
        default: true,
        labelTrue: "Ativo",
        labelFalse: "Inativo",
        description: "Cliente apto a operar no sistema.",
      },
    },
  },
})
```

### Passo 2: list

```tsx
import { CrudListPage } from "@/lib/fw"
import type { CrudRecord } from "@/lib/fw/storage"
import { CustomersModel } from "../models/customers.model"

export function CustomersList(props: {
  records: CrudRecord[]
  onCreate: () => void
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}) {
  return <CrudListPage model={CustomersModel} {...props} />
}
```

### Passo 3: create

```tsx
import { CrudCreatePage } from "@/lib/fw"
import { CustomersModel } from "../models/customers.model"

export function CustomersCreate(props: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: Record<string, unknown>) => void
}) {
  return <CrudCreatePage model={CustomersModel} {...props} />
}
```

### Passo 4: edit

```tsx
import { CrudEditPage } from "@/lib/fw"
import type { CrudRecord } from "@/lib/fw/storage"
import { CustomersModel } from "../models/customers.model"

export function CustomersEdit(props: {
  open: boolean
  onOpenChange: (open: boolean) => void
  record: CrudRecord | null
  onSubmit: (values: Record<string, unknown>) => void
}) {
  return <CrudEditPage model={CustomersModel} {...props} />
}
```

### Passo 5: route

```tsx
"use client"

import { Users } from "lucide-react"
import { CrudFeatureShell } from "@/lib/fw"
import { CustomersModel } from "./models/customers.model"
import { CustomersList } from "./pages/customers.list"
import { CustomersCreate } from "./pages/customers.create"
import { CustomersEdit } from "./pages/customers.edit"

export const customersRoute = {
  label: CustomersModel.label,
  description: CustomersModel.description,
  path: `/${CustomersModel.route}`,
  icon: Users,
  component: function CustomersRoutePage() {
    return (
      <CrudFeatureShell
        model={CustomersModel}
        list={(props) => <CustomersList {...props} />}
        create={(props) => <CustomersCreate {...props} />}
        edit={(props) => <CustomersEdit {...props} />}
      />
    )
  },
}
```

### Passo 6: registrar

Em `src/features/index.ts`:

```ts
import { customersRoute } from "@/features/customers/customers.route"

export const featureRoutes = [customersRoute]
```

## Receita 2: Adicionar Blocos Extras Acima da Tabela

Use `children` no `CrudListPage`.

```tsx
<CrudListPage model={CustomersModel} {...props}>
  <CustomersStats records={props.records} />
</CrudListPage>
```

## Receita 3: Adicionar Instruções Extras no Modal

Use `children` em `CrudCreatePage` ou `CrudEditPage`.

```tsx
<CrudCreatePage model={CustomersModel} {...props}>
  <p className="text-sm text-muted-foreground">
    Campos obrigatórios devem ser preenchidos antes de salvar.
  </p>
</CrudCreatePage>
```

## Receita 4: Esconder da Tabela, Mas Manter no Form

```ts
internalCode: {
  label: "Código interno",
  type: "string",
  config: {
    require: false,
    edit: true,
    list: false,
    filter: false,
    size: 6,
    search: false,
  },
}
```

## Receita 5: Participar da Busca Sem Mudar a UI

Basta ligar `search: true` no campo:

```ts
email: {
  label: "E-mail",
  type: "string",
  config: {
    require: true,
    edit: true,
    list: true,
    filter: false,
    size: 6,
    search: true,
  },
}
```

