# MGFW Framework Docs

Este diretório documenta o framework CRUD genérico que vive em `src/lib/fw`.

O objetivo desta documentação é ser suficiente para alguém chegar sem contexto prévio, entender a arquitetura, criar uma feature nova, depurar o fluxo e usar o framework com segurança.

## Leitura Rápida

1. Leia [01-overview.md](./01-overview.md) para entender o desenho geral.
2. Leia [02-models.md](./02-models.md) para aprender a declarar models.
3. Leia [03-pages-and-shell.md](./03-pages-and-shell.md) para montar listagem, create e edit.
4. Leia [04-storage-and-data-flow.md](./04-storage-and-data-flow.md) para entender onde os dados vivem hoje.
5. Leia [05-routing-and-navigation.md](./05-routing-and-navigation.md) para registrar a feature no app.
6. Leia [06-upload-field.md](./06-upload-field.md) se for usar upload.
7. Consulte [07-recipes.md](./07-recipes.md) para copiar padrões prontos.
8. Consulte [08-limitations.md](./08-limitations.md) antes de expandir o framework.

## O Que Existe Hoje

O framework atual exporta:

- `defineModel`
- `buildModelSchema`
- `useCrudCollection`
- `CrudListPage`
- `CrudCreatePage`
- `CrudEditPage`
- `CrudFeatureShell`
- Tipos de campo:
  - `FieldString`
  - `FieldBoolean`
  - `FieldDate`
  - `FieldUpload`
  - `ModelConfig`

Também existe a camada de storage local em `src/lib/fw/storage.ts`.

## Onde Está o Código

- Core do framework: `src/lib/fw/index.tsx`
- Storage local: `src/lib/fw/storage.ts`
- Exemplo completo de feature: `src/features/products`
- Registro de features: `src/features/index.ts`
- Rota de upload do MVP: `src/app/api/uploads/route.ts`

## Mapa Mental

Pense no framework em 4 camadas:

1. `Model`
   - Define metadados da entidade.
   - Diz quais campos aparecem no form, na listagem e na busca.
2. `Shell`
   - Controla estado da tela: registros, modal de create, modal de edit, exclusão.
3. `Pages`
   - Renderizam as views concretas de listagem e formulários.
   - Recebem o `model` e delegam o trabalho pesado para o framework.
4. `Storage`
   - Salva tudo em `localStorage` por `route`, enquanto não há backend real.

## Fluxo Resumido

1. Você declara um `model`.
2. Você cria `list`, `create` e `edit` da feature.
3. Você monta uma rota da feature usando `CrudFeatureShell`.
4. Você registra essa rota em `src/features/index.ts`.
5. O App Router resolve a URL e renderiza o componente da feature.
6. O shell usa `localStorage` para listar, criar, editar e excluir registros.

## Convenções de Nomenclatura

- Cada feature fica em `src/features/<feature>`
- O model fica em `src/features/<feature>/models/<feature>.model.ts`
- A rota da feature fica em `src/features/<feature>/<feature>.route.tsx`
- As três telas padrão ficam em `pages/`
  - `<feature>.list.tsx`
  - `<feature>.create.tsx`
  - `<feature>.edit.tsx`

## Exemplo Mínimo

```tsx
import {
  defineModel,
  type FieldString,
  type ModelConfig,
} from "@/lib/fw"

interface ProductModel extends ModelConfig {
  fields: {
    name: FieldString
  }
}

export const ProductModel = defineModel<ProductModel>({
  label: "Produtos",
  description: "Cadastro genérico de produtos.",
  route: "products",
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
        size: 12,
        search: true,
      },
    },
  },
})
```

## O Que Esta Documentação Não Faz

Ela não inventa API inexistente. Tudo aqui reflete o que o framework faz hoje. Quando houver limitação, ela é explicitada.
