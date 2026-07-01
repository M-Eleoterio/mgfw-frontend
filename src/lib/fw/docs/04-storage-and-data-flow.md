# 04. Storage and Data Flow

## Onde os Dados Vivem

Hoje o framework não fala com backend. Toda persistência do CRUD acontece no navegador, via `localStorage`.

O arquivo responsável é:

```txt
src/lib/fw/storage.ts
```

## Estrutura do Registro

Todo registro salvo estende `CrudRecord`:

```ts
export interface CrudRecord {
  id: string
  createdAt: string
  updatedAt: string
  [key: string]: unknown
}
```

Isso significa que o framework sempre adiciona:

- `id`
- `createdAt`
- `updatedAt`

Mesmo que o seu model não declare esses campos.

## Chave de Storage

A chave é derivada de `route`:

```ts
mgfw_crud:<route>
```

Exemplo:

```ts
mgfw_crud:products
```

## Operações Disponíveis

O objeto exportado é `crudStorage`.

### `list(route)`

Lê todos os registros da coleção.

Comportamento:

- se estiver no servidor, retorna `[]`
- se não houver dado salvo, retorna `[]`
- se o JSON estiver corrompido, retorna `[]`

### `create(route, input)`

Cria um novo registro.

Comportamento:

- gera `id` com `crypto.randomUUID()`
- define `createdAt` e `updatedAt` com `new Date().toISOString()`
- insere o novo item no início da lista

### `update(route, id, input)`

Atualiza um registro existente.

Comportamento:

- faz merge raso com o item atual
- atualiza `updatedAt`
- mantém `createdAt`

### `remove(route, id)`

Remove o item por `id`.

## Hook `useCrudCollection`

Esse hook conecta a UI ao storage.

Ele expõe:

- `records`
- `refresh()`
- `create(values)`
- `update(id, values)`
- `remove(id)`

Uso conceitual:

```tsx
const { records, create, update, remove } = useCrudCollection(ProductModel)
```

Na prática, você quase nunca usa isso diretamente dentro da feature. O `CrudFeatureShell` já faz isso para você.

## Fluxo de Create

1. O usuário abre o modal
2. Preenche o formulário
3. O schema do Zod valida
4. `CrudCreatePage` chama `onSubmit(values)`
5. O shell chama `crudStorage.create(...)`
6. O shell chama `refresh()`
7. A tabela re-renderiza

## Fluxo de Edit

1. O usuário abre um registro
2. O shell encontra `editingRecord`
3. `CrudEditPage` recebe esse registro
4. `CrudForm` chama `form.reset(...)`
5. O usuário altera os dados
6. O shell chama `crudStorage.update(...)`
7. O shell chama `refresh()`

## Fluxo de Delete

1. O usuário clica em excluir
2. O shell chama `crudStorage.remove(...)`
3. O shell recarrega a lista

## O Que Muda Quando Entrar Backend

O lugar natural para trocar a persistência é:

- primeiro em `useCrudCollection`
- depois, se necessário, separando isso em services/hooks da feature

Hoje o framework tem acoplamento direto com `localStorage`, então a migração para backend vai exigir alteração de código, não só configuração.
