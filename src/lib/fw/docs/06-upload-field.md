# 06. Upload Field

## O Que o Campo Upload Faz Hoje

O tipo `upload` permite anexar um arquivo e salvá-lo localmente no projeto, sem backend externo.

O fluxo atual é:

1. o usuário escolhe um arquivo
2. o front valida extensão e tamanho
3. o front envia o arquivo para `/api/uploads`
4. a rota salva em `public/assets/uploads`
5. o form recebe um objeto `UploadedAsset`
6. esse objeto é salvo junto com o registro no `localStorage`

## Configuração do Campo

Exemplo:

```ts
document: {
  label: "Documento",
  type: "upload",
  config: {
    require: false,
    edit: true,
    list: true,
    filter: false,
    size: 12,
    accept: [".pdf", ".png"],
    maxSizeMb: 10,
  },
}
```

## Regras Aplicadas

### Extensão

O framework extrai a extensão do nome do arquivo e compara com `config.accept`.

Comparação atual:

- usa extensão em minúsculo
- espera strings como `.png`, `.pdf`

Se a extensão não estiver na lista:

- o upload falha
- o form mostra erro em `uploadError`

### Tamanho

O framework converte:

```ts
maxSizeMb * 1024 * 1024
```

Se o arquivo exceder isso, o upload falha.

## Rota de Upload

Arquivo:

```txt
src/app/api/uploads/route.ts
```

O que ela faz:

- lê `FormData`
- espera um campo chamado `file`
- gera nome com `randomUUID`
- preserva a extensão
- salva em `public/assets/uploads`
- retorna JSON com metadados do arquivo

## Formato da Resposta

```json
{
  "name": "catalog.pdf",
  "size": 120394,
  "type": "application/pdf",
  "url": "/assets/uploads/<uuid>.pdf"
}
```

## Como o Campo Aparece na Tabela

Na listagem, o valor do upload vira um link com o nome do arquivo.

Se não houver arquivo:

- a coluna mostra `-`

## Limitações Importantes

### 1. `accept` controla extensão, não MIME type

Hoje a verificação principal é feita pela extensão do nome do arquivo.

### 2. Só existe um arquivo por campo

Não há suporte a múltiplos arquivos.

### 3. O arquivo é salvo no projeto local

Isso é bom para MVP, mas não serve como estratégia final de produção.

### 4. `edit: true` vale para create e edit

Não há configuração separada para “upload só na criação” ou “só na edição”.

