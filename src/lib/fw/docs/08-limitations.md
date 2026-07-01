# 08. Limitations

Este arquivo é importante. O framework parece maior do que realmente é. Aqui está a borda real.

## 1. `filter` Ainda Não Gera Filtros

O model já aceita `config.filter`, mas a UI de filtro não existe.

Conclusão:

- você pode marcar `filter: true`
- isso não muda nada visualmente hoje

## 2. `date` É Só String no Schema

O campo `date` usa `input type="date"` no browser, mas o schema atual ainda o trata como string.

Conclusão:

- há obrigatoriedade
- não há validação semântica forte de data

## 3. Create e Edit Compartilham a Mesma Regra `edit`

O campo aparece no form quando `config.edit` é `true`.

Conclusão:

- não existe `createOnly`
- não existe `editOnly`

## 4. Exclusão Não Pede Confirmação

`onDelete` exclui imediatamente.

## 5. A Busca É Simples

A busca:

- é local
- usa `includes`
- usa stringificada do valor
- depende de `search: true`

Não existe:

- debounce
- busca remota
- ranking

## 6. O Storage É Local ao Navegador

Cada navegador e cada perfil terá sua própria base local.

Conclusão:

- não há multiusuário real
- não há sincronização

## 7. Upload É MVP

O upload local resolve prototipação, não produção.

Não existe:

- storage externo
- autenticação da API de upload
- limpeza de arquivos órfãos
- múltiplos arquivos

## 8. Singularização do Título do Modal É Heurística

O framework usa:

```ts
model.label.slice(0, -1)
```

Conclusão:

- funciona para plurais simples
- falha para nomes irregulares

## 9. Routing é Manual

Adicionar uma pasta em `src/features` não registra a feature automaticamente.

Você precisa:

1. exportar a rota
2. adicioná-la em `featureRoutes`

## 10. `useCrudCollection` Ainda Não É Data Layer Final

Hoje ele acopla UI e storage local. Quando entrar backend, essa será uma das primeiras camadas a mudar.

