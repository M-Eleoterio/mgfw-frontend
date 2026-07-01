# 02. Models

## Papel do Model

O model é a fonte de verdade do módulo. Ele define o contrato da entidade e instrui o framework sobre como renderizar a listagem e o formulário.

O helper usado para isso é `defineModel`.

## Contrato Base

O tipo base é `ModelConfig`:

```ts
export interface ModelConfig {
  label: string
  description: string
  route: string
  settings: {
    create: boolean
    edit: boolean
    delete: boolean
  }
  fields: Record<string, ModelField>
}
```

### `label`

Nome legível do módulo.

Exemplo:

```ts
label: "Produtos"
```

Usado em:

- título da listagem
- texto de navegação
- títulos dos modais

### `description`

Texto curto explicando o módulo.

Exemplo:

```ts
description: "Cadastro genérico de produtos."
```

Usado em:

- subtítulo da listagem
- descrição do modal de criação
- descrição do modal de edição
- cards do dashboard, via rota da feature

### `route`

Segmento base da URL e também identificador da coleção no storage.

Exemplo:

```ts
route: "products"
```

Efeitos práticos:

- URL final: `/products`
- chave do storage: `mgfw_crud:products`

### `settings`

Liga ou desliga as ações padrão do CRUD:

```ts
settings: {
  create: true,
  edit: true,
  delete: true,
}
```

Efeitos:

- `create: true` mostra o botão `Novo registro`
- `edit: true` mostra o botão `Editar`
- `delete: true` mostra o botão `Excluir`

### `fields`

Objeto com todos os campos da entidade.

Cada campo é indexado por uma chave estável. Essa chave será usada:

- no objeto salvo
- no schema do Zod
- no `react-hook-form`
- na tabela

## Tipos de Campo Disponíveis

### `FieldString`

Renderiza um `input` de texto simples.

Exemplo:

```ts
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
}
```

### `FieldBoolean`

Renderiza um checkbox com descrição ao lado.

Exemplo:

```ts
isActive: {
  label: "Status",
  type: "boolean",
  config: {
    require: false,
    edit: true,
    list: true,
    filter: true,
    size: 6,
    default: true,
    labelTrue: "Ativo",
    labelFalse: "Inativo",
    description: "Define se o registro está disponível no sistema.",
  },
}
```

Comportamentos importantes:

- `default` só é usado para preencher o form inicial
- na listagem, o valor é formatado por `labelTrue` e `labelFalse`
- no form, o texto exibido ao lado do checkbox é `config.description` ou `label`

### `FieldDate`

Renderiza `input type="date"`.

Exemplo:

```ts
startDate: {
  label: "Data",
  type: "date",
  config: {
    require: true,
    edit: true,
    list: true,
    filter: true,
    size: 3,
  },
}
```

Na listagem, a data é formatada com:

```ts
toLocaleDateString("pt-BR")
```

### `FieldUpload`

Renderiza um `input type="file"` com upload para a rota local do projeto.

Exemplo:

```ts
cover: {
  label: "Arquivo",
  type: "upload",
  config: {
    require: false,
    edit: true,
    list: true,
    filter: false,
    size: 6,
    accept: [".png", ".jpg", ".jpeg", ".pdf"],
    maxSizeMb: 5,
  },
}
```

O valor salvo é um objeto `UploadedAsset`:

```ts
{
  name: string
  size: number
  type: string
  url: string
}
```

## Configuração Comum dos Campos

Todos os campos usam `config`.

### `require`

Se `true`, o campo entra no schema com validação obrigatória.

### `edit`

Se `true`, o campo aparece no formulário de create/edit.

Observação:

Hoje `edit` controla presença tanto no create quanto no edit. Ainda não existe separação entre comportamento de criação e de edição.

### `list`

Se `true`, o campo aparece como coluna da tabela.

### `filter`

Hoje é apenas metadado. O framework ainda não gera UI de filtro a partir dele.

### `size`

Controla largura do campo na grade do formulário, de `1` a `12`.

Exemplo:

```ts
size: 6
```

Significa meia linha em `md+`.

### `search`

Se `true`, esse campo participa da busca textual da listagem.

A busca:

- é case-insensitive
- converte o valor para string
- usa `includes`

### `description`

Campo opcional de apoio textual. Hoje é especialmente útil em `boolean`.

## Exemplo Completo de Model

```tsx
import {
  defineModel,
  type FieldBoolean,
  type FieldDate,
  type FieldString,
  type FieldUpload,
  type ModelConfig,
} from "@/lib/fw"

interface ProductModel extends ModelConfig {
  fields: {
    name: FieldString
    category: FieldString
    availableAt: FieldDate
    isActive: FieldBoolean
    cover: FieldUpload
  }
}

export const ProductModel = defineModel<ProductModel>({
  label: "Produtos",
  description: "Cadastro global de produtos do sistema.",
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
        size: 6,
        search: true,
      },
    },
    category: {
      label: "Categoria",
      type: "string",
      config: {
        require: true,
        edit: true,
        list: true,
        filter: true,
        size: 3,
        search: true,
      },
    },
    availableAt: {
      label: "Disponível em",
      type: "date",
      config: {
        require: true,
        edit: true,
        list: true,
        filter: true,
        size: 3,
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
        size: 6,
        default: true,
        labelTrue: "Ativo",
        labelFalse: "Inativo",
        description: "Produto disponível para uso.",
      },
    },
    cover: {
      label: "Capa",
      type: "upload",
      config: {
        require: false,
        edit: true,
        list: true,
        filter: false,
        size: 6,
        accept: [".png", ".jpg", ".jpeg"],
        maxSizeMb: 2,
      },
    },
  },
})
```

## Como o Schema é Gerado

O framework cria o schema com `buildModelSchema(model)`.

### Regras atuais

- `boolean` vira `z.boolean()`
- `upload` vira `z.object(...).nullable()`
- `string` e `date` hoje viram `z.string()`

Observação importante:

`date` hoje não valida formato de data além de ser string não vazia quando obrigatório. Se você precisa validar datas de forma mais rígida, terá que estender o framework.

## Armadilhas Reais

### 1. `route` muda o storage

Se você mudar `route`, parece uma simples alteração de URL, mas também muda a chave no `localStorage`. Na prática, a feature passa a “perder” os dados anteriores.

### 2. `size` fora de 1..12

O código protege usando `Math.min(..., 12)`, mas não impede `0` ou negativo. Use apenas `1` a `12`.

### 3. Singularização do modal é ingênua

O título do modal usa:

```ts
model.label.slice(0, -1)
```

Então `Produtos` vira `Produto`, mas isso é heurístico. Labels irregulares podem gerar títulos ruins.

