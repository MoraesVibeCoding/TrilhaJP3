# Operação em produção — Trilha JP3

Atualizado em 2026-12-09. Base: `tasks/t14-spec.md`, ADR 0001, `docs/OPERACAO-BACKUP.md`, `docs/SEGURANCA.md`, conferência da seção 4.6 da `docs/SPEC.md`.

## Estado atual

| Item | Situação |
|---|---|
| App | `https://trilhajp3.vercel.app` (Vercel Hobby, `main`) |
| Deploy de produção (A) | `dpl_HKjVuaBtqbwMXWzJjHbFc3E6EJnw` (`eaa7b70`, candidato a Instant Rollback) |
| Banco de produção | projeto promovido `wbvucx…` (Free até o Pro) |
| Banco de teste / CI | `trilhajp3-teste` (`xnozfv…`); **em 2026-12-09 pausado** (DNS ENOTFOUND) |
| Domínio próprio | `trilhajp3.com` — fora do merge atual; checklist abaixo quando o Pedro decidir |
| Dado real | só depois de Vercel Pro + Supabase Pro (ADR 0001), salvo o risco aceito pelo Pedro em 2026-11-16 |

## Deploy e prévia

1. A `main` publica em produção no projeto Vercel `trilhajp3`.
2. Cada branch abre uma prévia. As prévias devem apontar para o **banco de teste**, nunca para o de produção.
3. Variáveis de produção na Vercel: só `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` do projeto de produção. A chave de serviço **não** vai para a Vercel.
4. Segredos do GitHub Actions e do ambiente de nuvem: só o projeto de **teste**.

## Rollback

No Hobby, o Instant Rollback volta só ao deploy de produção **anterior**.

Ensaio previsto na T14 (fatia 4), ainda pendente — ponto A já anotado acima:

1. Anotar o id do deploy A (produção atual) — feito em 2026-12-09.
2. Publicar um commit B só de documentação.
3. Instant Rollback para A; conferir resposta HTTP, id do deploy e que o banco não mudou.
4. Promover B de novo.
5. Registrar data, ids e resultado neste arquivo.

## Migração de banco em duas etapas

Mudanças destrutivas no esquema: primeiro adicionar (compatível com o app antigo), deploy do app, depois remover o que sobrou. Comando: `npm run db:migrate`; reversão com `--rollback <versão>` quando existir arquivo em `supabase/rollbacks/`.

## Limpeza dos restos de teste (fatia 2)

Script: `npm run cleanup:test-data` (lista) e `npm run cleanup:test-data -- --apply` (pede `apagar`). Entra pela PR #20 (`cursor/t14-cleanup-test-data-b2ce`); nesta PR de senha o guia já aponta para o comando.

1. Backup manual do banco e dos anexos (`docs/OPERACAO-BACKUP.md`).
2. Rodar a listagem (sem apagar).
3. Só apagar depois de digitar `apagar`.
4. Alvo: usuários `@example.test` e empresas que não são a Moraes Coding (e o Storage delas).
5. Critério: 1 empresa Moraes Coding, 1 dono, zero `@example.test`.

**Não rodar limpeza em produção sem confirmação explícita do Pedro.**

## Antes do primeiro dado real (checklist)

1. Contratar Vercel Pro e Supabase Pro. Preços oficiais conferidos em **2026-12-11** (revalidar no dia da contratação):
   - [Vercel Pro](https://vercel.com/pricing): **US$ 20/mês** (Hobby US$ 0; uso comercial exige Pro).
   - [Supabase Pro](https://supabase.com/pricing): **a partir de US$ 25/mês** (inclui 1 projeto Micro via crédito de US$ 10; backup diário 7 dias; **não pausa**; proteção contra senha vazada; templates Auth customizáveis). Org com 2 projetos Micro ≈ US$ 35/mês (plano + 2× compute − crédito).
2. Ligar proteção contra senha vazada (S3 em `docs/SEGURANCA.md`; exige Supabase Pro).
3. Conferir backup diário do Pro.
4. Rodar o teste de restauração do banco e dos anexos no computador do Pedro.
5. Aplicar os modelos de e-mail (abaixo) nos dois projetos Auth — fatia 4 da spec de senha (após Supabase Pro): `npm run auth:apply-templates`.
6. Trocar qualquer senha temporária pela página Conta (`/conta`), depois do merge desta PR de senha.
7. Considerar Observability Plus se o RED por rota for necessário (Hobby: logs 1 h; ver `docs/SPEC.md` §4.6).

## Modelos de e-mail (após Supabase Pro)

Arquivos prontos em `supabase/templates/` (`recovery.html`, `invite.html`). Fonte: [Email templates](https://supabase.com/docs/guides/auth/auth-email-templates) (Management API `PATCH /v1/projects/{ref}/config/auth`).

1. Nos **dois** projetos (produção `wbvucx…` e teste `xnozfv…`), com `SUPABASE_ACCESS_TOKEN` e a URL do projeto alvo:
   ```bash
   export NEXT_PUBLIC_SUPABASE_URL='https://….supabase.co'
   export SUPABASE_ACCESS_TOKEN='sbp_…'
   npm run auth:apply-templates
   ```
   Alternativa: Auth → Email Templates no painel.
2. O script aplica: **Reset password** (`recovery.html`, assunto `Crie uma senha nova no TrilhaJp3`) e **Invite user** (`invite.html`, assunto `Seu acesso ao TrilhaJp3`), via `PATCH /v1/projects/{ref}/config/auth`.
3. Conferir Site URL e redirect allow list apontando para o app (`https://trilhajp3.vercel.app` na produção; URL de prévia/teste no projeto de teste).
4. Só depois disso o fluxo real de "Esqueci a senha" / convite por e-mail fecha ponta a ponta (até lá, Conta logada e E2E com `generateLink`).

## Métricas e logs (conferido 2026-12-09)

| Capacidade | Hobby sem Observability Plus |
|---|---|
| Runtime logs | Retenção **1 h**; JSON com `requestId` só quando a função emite `log` |
| Erros agregados | API `get_runtime_errors` disponível |
| RED (taxa/erros/duração por rota) | **Não** via API de métricas — exige Observability Plus |
| Web Analytics | Desligado neste projeto |

Detalhe e fontes: `docs/SPEC.md` seção 4.6.

## Incidentes comuns

| Sintoma | Ação |
|---|---|
| CI `db` com `ENOTFOUND` no host `*.supabase.co` | **Agora:** Resume no painel Supabase do `trilhajp3-teste` **ou** `npm run db:restore-project` local (`NEXT_PUBLIC_SUPABASE_URL` do teste + `SUPABASE_ACCESS_TOKEN`). Depois re-run do CI. O workflow Actions `Restore test project` só aparece na UI depois de estar em `main` (arquivo já nas PRs; útil nas próximas pausas) |
| Prévia escrevendo em produção | Conferir variáveis da prévia — devem ser do teste |
| App sem CSP / build falha sem URL | `NEXT_PUBLIC_SUPABASE_URL` obrigatória (CSP usa o host) |

## Domínio `trilhajp3.com` (quando decidir)

Fora do escopo obrigatório da T14 atual. Conferido em **2026-12-11** via Vercel Domains API: **disponível**; registro 1 ano ≈ **US$ 11,90** (renovação/transferência no mesmo valor — revalidar no dia da compra).

Passos quando for a hora (Vercel + DNS):

1. Domínios na Vercel do projeto `trilhajp3` → comprar/adicionar `trilhajp3.com` (e `www` se quiser).
2. No registrador (se comprar fora), apontar os registros que a Vercel mostrar (A/ALIAS/CNAME).
3. Atualizar Site URL e redirect allow list do Auth (produção) para o domínio novo.
4. Conferir HTTPS e login em `/entrar` no domínio próprio.
5. Manter `*.vercel.app` como fallback até validar.

## Pendências da T14 (2026-12-11)

1. Reativar `trilhajp3-teste` e deixar o CI verde (`db:restore-project` ou Resume) — ainda ENOTFOUND em 2026-12-11 ~10:16 America/Sao_Paulo.
2. Confirmação do Pedro para `--apply` da limpeza na produção (após backup).
3. Ensaio de rollback A → B → A (A já registrado; produção só tem deploy A — falta B).
4. Planos Pro, domínio (acima), modelos de e-mail e (se quiser RED completo) Observability Plus.
