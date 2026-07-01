# 01. Overview

## O Que o Framework Resolve

O framework foi criado para acelerar módulos administrativos com a mesma estrutura:

- uma listagem
- um formulário de criação
- um formulário de edição
- persistência temporária
- uma rota para o módulo

Hoje, `create` e `edit` são modais, mesmo que seus arquivos se chamem `*.create.tsx` e `*.edit.tsx`.

## Filosofia

O framework é orientado por metadados. Em vez de desenhar manualmente cada form ou tabela, você descreve a entidade em um `model`. O restante do comportamento nasce desses metadados.

## Arquitetura

### 1. Model

O model descreve:

- nome do módulo
- descrição do módulo
- rota base
- permissões do CRUD
- campos disponíveis
- comportamento de cada campo

### 2. Storage

Enquanto não há backend, os dados vivem em `localStorage`.

Cada coleção usa uma chave derivada da rota:

```ts
mgfw_crud:<route>
```

Exemplo:

```ts
mgfw_crud:products
```

### 3. Shell

`CrudFeatureShell` concentra a orquestração do módulo:

- lê registros
- abre modal de criação
- abre modal de edição
- salva alterações
- exclui registros

### 4. Pages

As páginas da feature são componentes finos. Elas recebem props do shell e apenas conectam o `model` aos componentes do framework.

## Fluxo de Renderização

1. O usuário acessa `/products`
2. O App Router resolve `src/app/(app)/[...slug]/page.tsx`
3. Esse arquivo chama `getFeatureRoute("/products")`
4. A rota retorna o componente da feature
5. O componente da feature monta `CrudFeatureShell`
6. O shell rende listagem e modais

## Fluxo de Dados

1. O usuário preenche o form
2. `react-hook-form` coleta os dados
3. `zodResolver` valida o schema gerado pelo model
4. O shell envia os dados ao `crudStorage`
5. O `crudStorage` grava no `localStorage`
6. O shell recarrega a coleção e a UI atualiza

## O Que o Framework Não Faz Hoje

- não integra com backend real
- não usa React Query ainda
- não gera filtros visuais, embora o model já tenha `filter`
- não tem paginação
- não tem ordenação
- não tem campos relacionais

Esses pontos são extensões futuras. Não presuma que existam só porque o model parece preparado.
