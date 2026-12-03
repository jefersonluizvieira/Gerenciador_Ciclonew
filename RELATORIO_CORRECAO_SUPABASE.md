# Relatório de Correção — Integração Frontend ↔ Supabase

## Problema relatado
O frontend preenchia e "salvava" os dados na tela, mas nada era gravado no banco de dados Supabase. Após recarregar a página, as informações sumiam.

---

## Causas raiz identificadas

### 1. Políticas RLS (Row Level Security) não aplicadas — CRÍTICO
Os arquivos `fix-rls.sql` e `fix-policies.sql` existem no repositório, mas **ninguém executou no SQL Editor do Supabase**. Sem essas políticas, o role `anon` (usado pelo frontend via `VITE_SUPABASE_ANON_KEY`) tem todas as operações de leitura/escrita rejeitadas silenciosamente pelo Postgres.

### 2. Falhas silenciosas ("silent failures")
Todas as funções `save*()` em `src/lib/supabase.ts` só faziam `console.error()` ao falhar. O React atualizava o estado local **antes** da chamada ao Supabase (update otimista), então o usuário via o dado na tela e achava que tinha salvo, mas a gravação no banco nunca ocorria ou falhava sem aviso.

### 3. Algumas operações nunca chamavam o Supabase
- `handleUpdateValorPrefeitura` (tarifas por tonelada) — só atualizava estado local
- `handleUpdateReceptor` (dados fiscais da receptora) — só atualizava estado local
- `handleImportSupabasePayload` (importação de documento) — adicionava à lista local, não chamava `saveLancamento()`

### 4. `.env` pode conter valores de placeholder
As variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no `.env` parecem ser valores injetados pelo ambiente AI Studio. Se não apontarem para um projeto Supabase real com as tabelas criadas, `isSupabaseConfigured()` retorna `false` e todas as funções de gravação são no-ops (`if (!supabase) return;`).

---

## Alterações aplicadas no código

### `src/lib/supabase.ts`
- Adicionada função `testSupabaseConnection()` que tenta uma consulta real (`SELECT id` com `head: true`) na tabela `lancamentos` para validar se o Supabase está **efetivamente alcançável**, não apenas "configurado no papel".

### `src/App.tsx`
- Importado `testSupabaseConnection` e ícone `AlertCircle`.
- Adicionado estado `supabaseError` para exibir erro ao usuário.
- Adicionados helpers `clearSupabaseError()` e `reportSupabaseError(context, err)` que logam no console **e** mostram mensagem no banner vermelho na tela.
- No `useEffect` de inicialização: antes de carregar dados, chama `testSupabaseConnection()`. Se falhar, o status vai para `disconnected` e o erro é exibido ao usuário.
- Todos os handlers de gravação (`handleAddLancamento`, `handleUpdateStatus`, `handleDeleteLancamento`, `handleAddTransferencia`, `handleDeleteTransferencia`, `handleAddUsuario`, `handleToggleUsuarioAtivo`, `handleDeleteUsuario`, `handleAddGerador`, `handleDeleteGerador`) agora:
  1. Salvam o estado anterior antes de atualizar o React.
  2. Se a chamada ao Supabase falhar, **revertem o estado local** (rollback) e mostram o erro no banner.
- `handleUpdateValorPrefeitura` tornou-se `async` e agora persiste a nova tarifa no Supabase via `saveGerador()`.
- `handleUpdateReceptor` mantido em estado local (não há tabela `receptor` no schema atual) com comentário explicativo.
- `handleImportSupabasePayload` tornou-se `async` e agora chama `saveLancamento()` para persistir o documento importado, com rollback em caso de falha.
- Adicionado **banner de erro vermelho** no JSX (logo abaixo do banner de desconexão) que exibe `supabaseError` com botão "Dispensar".

---

## O que VOCÊ precisa fazer no Supabase (passos obrigatórios)

Sem esses passos, o frontend continuará não gravando nada, mesmo com as correções de código.

### Passo 1 — Criar as tabelas no Supabase
Acesse o **SQL Editor** do seu projeto Supabase e execute o conteúdo de:
```
supabase/migrations/20260709000000_init.sql
```
Isso cria as tabelas `usuarios`, `geradores`, `transferencias`, `lancamentos` e faz o seed inicial.

### Passo 2 — Habilitar RLS e criar políticas permissivas
No mesmo SQL Editor, execute o conteúdo de:
```
fix-rls.sql
```
(ou `fix-policies.sql`, que tem sintaxe equivalente sem `IF NOT EXISTS`).

Isso habilita `ROW LEVEL SECURITY` nas 4 tabelas e cria políticas que permitem `SELECT`, `INSERT`, `UPDATE` e `DELETE` para o role `anon`.

### Passo 3 — Verificar as variáveis de ambiente
Confirme que o arquivo `.env` contém valores **reais** do seu projeto Supabase:
```
VITE_SUPABASE_URL=https://SEU_PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON_REAL
```
Os valores atuais no `.env` (`jzsguapbntxuyqkqeqxe.supabase.co` / `sb_publishable_...`) parecem ser placeholders do AI Studio. Substitua pelos valores do seu próprio projeto Supabase (painel → Settings → API).

### Passo 4 — Reiniciar o servidor de desenvolvimento
Após aplicar as SQLs acima e corrigir o `.env`, reinicie o Vite:
```
npm run dev
```

---

## Como testar que o correto funcionou

1. Abra o app e faça login.
2. O badge no topo deve mostrar **"Supabase Conectado"** (ponto verde pulsante).
3. Cadastre um novo lançamento na tela "Lançamentos Diários".
4. Aparecerá um banner verde? Se sim, gravou. Se aparecer um **banner vermelho**, leia a mensagem — ela dirá exatamente o que falhou (ex: tabela não existe, RLS bloqueando, chave inválida).
5. Recarregue a página (F5). O lançamento deve continuar na lista (vindo do Supabase, não apenas do cache local).
6. Repita para "Controle de Saídas" (transferências) e "Cadastros" (geradores/prefeituras).

---

## Arquivos modificados
| Arquivo | O que mudou |
|---------|-------------|
| `src/lib/supabase.ts` | + `testSupabaseConnection()` |
| `src/App.tsx` | Estado de erro, rollback em falha, persistência de tarifas/importação, banner de erro ao usuário |
| `RELATORIO_CORRECAO_SUPABASE.md` | Este relatório (novo) |

---

## Nota sobre autenticação (Login)
O `Login.tsx` atualmente autentica contra `USUARIOS_PADRAO` (mocks locais), não contra o Supabase Auth. Isso é uma decisão arquitetural separada da persistência de dados. Se quiser usar Supabase Auth no futuro, será necessário migrar o fluxo de login para `supabase.auth.signInWithPassword()` e ajustar o controle de sessão. Isso não afeta a gravação de lançamentos, transferências, geradores e usuários nas tabelas do banco.