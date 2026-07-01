# 05. Routing and Navigation

## Como a Aplicação Descobre uma Feature

O framework não escaneia pastas automaticamente. Você registra cada feature manualmente.

O ponto central é:

```txt
src/features/index.ts
```

Esse arquivo define:

- `featureRoutes`
- `navigationItems`
- `getFeatureRoute(path)`

## Estrutura de Uma Rota de Feature

Exemplo real:

```tsx
export const productsRoute = {
  label: ProductsModel.label,
  description: ProductsModel.description,
  path: `/${ProductsModel.route}`,
  icon: Package,
  component: function ProductsRoutePage() {
    return (
      <CrudFeatureShell
        model={ProductsModel}
        list={(props) => <ProductsList {...props} />}
        create={(props) => <ProductsCreate {...props} />}
        edit={(props) => <ProductsEdit {...props} />}
      />
    )
  },
}
```

## Campos da Rota

### `label`

Nome exibido no menu e no dashboard.

### `description`

Texto exibido no card do dashboard.

### `path`

URL exata que o roteador global precisa comparar.

### `icon`

Ícone do Lucide usado no menu e dashboard.

### `component`

Componente React que renderiza a feature.

## Registro no Índice de Features

Exemplo:

```ts
import { LayoutDashboard } from "lucide-react"
import { productsRoute } from "@/features/products/products.route"

export const featureRoutes = [productsRoute]

export const navigationItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  ...featureRoutes.map((route) => ({
    label: route.label,
    href: route.path,
    icon: route.icon,
  })),
]

export function getFeatureRoute(path: string) {
  return featureRoutes.find((route) => route.path === path) ?? null
}
```

## Como o App Router Resolve a Feature

O arquivo responsável é:

```txt
src/app/(app)/[...slug]/page.tsx
```

Ele faz:

1. junta os segmentos da URL
2. monta uma string como `"/products"`
3. chama `getFeatureRoute(path)`
4. se achar, renderiza `route.component`
5. se não achar, chama `notFound()`

## Sidebar

A sidebar usa `navigationItems`, não `featureRoutes` diretamente.

Isso importa porque:

- `featureRoutes` representa features reais
- `navigationItems` mistura dashboard com features

## Dashboard

O dashboard usa `featureRoutes` para montar cards.

Por isso a rota da feature precisa ter `description`, não só `label`.

## Guard de Autenticação

As rotas autenticadas vivem dentro de:

```txt
src/app/(app)
```

O layout desse grupo verifica o cookie:

```txt
src/app/(app)/layout.tsx
```

Se não houver cookie, redireciona para `/login`.
