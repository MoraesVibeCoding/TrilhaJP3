# Operação em produção — Trilha JP3

Atualizado em 2026-12-23 ~06:31 America/Sao_Paulo. Base: `tasks/t14-spec.md`, ADR 0001, `docs/OPERACAO-BACKUP.md`, `docs/SEGURANCA.md`, conferência da seção 4.6 da `docs/SPEC.md`.

## Estado atual

| Item | Situação |
|---|---|
| App | `https://trilhajp3.vercel.app` (Vercel Hobby, `main`) |
| Deploy de produção (atual) | `dpl_BGMvXm7nP5fBPegaqEFPAUxfdgT3` (`1091a7e`, tip `main` após #30) |
| Deploy histórico (#29) | `dpl_4ex7oMFZ3Rna69u1RWBbB7kzotv2` (`d803f0e`) |
| Deploy histórico (#28) | `dpl_2LxAYbF6Kq16DYzuE1e3oWBWRYM1` (`085c21d`) |
| Deploy histórico (#27) | `dpl_JejNnMqxbeREcwy1caLQmsXa6WBU` (`6ddf787`) |
| Deploy histórico (#26) | `dpl_5fk7FdrwyQfcSXg64AoqmzEBcWGu` (`1e3b1d2`) |
| Deploy histórico (#25) | `dpl_CYE2xZ3uj7Ltgcvf4U3iX9H3it62` (`71907ca`) |
| Deploy histórico (#24) | `dpl_9SA9svnHRhFcdjRkXNYhtY79hzS8` (`e514247`) |
| Deploy histórico (ensaio rollback B) | `dpl_7Sfr6NjThNULRBjfUYjdMcXzafj7` (`2737850`, docs #22) |
| Deploy histórico (T13) | `dpl_HKjVuaBtqbwMXWzJjHbFc3E6EJnw` (`eaa7b70`) |
| Banco de produção | projeto promovido `wbvucx…` (Free até o Pro) |
| Banco de teste / CI | `trilhajp3-teste` (`xnozfv…`); restaurado **2026-12-14 ~21:53 America/Sao_Paulo** (`ACTIVE_HEALTHY`) |
| Domínio próprio | `trilhajp3.com` — fora do merge atual; checklist abaixo quando o Pedro decidir |
| Dado real | só depois de Vercel Pro + Supabase Pro (ADR 0001), salvo o risco aceito pelo Pedro em 2026-11-16 |

## Deploy e prévia

1. A `main` publica em produção no projeto Vercel `trilhajp3`.
2. Cada branch abre uma prévia. As prévias devem apontar para o **banco de teste**, nunca para o de produção.
3. Variáveis de produção na Vercel: só `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` do projeto de produção. A chave de serviço **não** vai para a Vercel.
4. Segredos do GitHub Actions e do ambiente de nuvem: só o projeto de **teste**.

## Rollback

No Hobby, o Instant Rollback volta só ao deploy de produção **anterior**.

Ensaio Instant Rollback (Hobby: só o deploy de produção **anterior**) — feito em **2026-12-14 ~23:14 America/Sao_Paulo**:

1. B (tip após merges) = `dpl_7Sfr6NjThNULRBjfUYjdMcXzafj7` (`2737850`, docs #22).
2. A (anterior) = `dpl_3G43PDuju4etZxMsWP4Nitf2zkna` (`b00997c`, merge #20).
3. Instant Rollback B → A: `trilhajp3.vercel.app` passou a servir A; `/entrar` HTTP 200; CSP ainda apontava para produção `wbvucx…` (banco não muda no Instant Rollback).
4. Promoção A → B de novo (alias `trilhajp3.vercel.app` → B).
5. Resultado: ok. Hobby não permite Instant Rollback direto para o T13 `dpl_HKjVua…` sem ser o anterior imediato.

## Migração de banco em duas etapas

Mudanças destrutivas no esquema: primeiro adicionar (compatível com o app antigo), deploy do app, depois remover o que sobrou. Comando: `npm run db:migrate`; reversão com `--rollback <versão>` quando existir arquivo em `supabase/rollbacks/`.

## Limpeza dos restos de teste (fatia 2)

Script: `npm run cleanup:test-data` (lista) e `npm run cleanup:test-data -- --apply` (pede `apagar`). Entra pela PR #20 (`cursor/t14-cleanup-test-data-b2ce`); nesta PR de senha o guia já aponta para o comando.

Inventário pré-limpeza (`wbvucx…`, **2026-12-17 ~18:38 America/Sao_Paulo**, MCP): **7** empresas E2E + **7** `@example.test`. **Aplicada** **2026-12-17 ~19:00 America/Sao_Paulo** (Pedro escolheu opção 1 neste chat; MCP): delete das orgs fora de `5d35ad87-…` + `auth.users` `@example.test`. Pós-checagem: 1 Moraes Coding, 1 dono, 0 `@example.test`, 0 anexos E2E.

1. Backup manual do banco e dos anexos (`docs/OPERACAO-BACKUP.md`).
2. Rodar a listagem (sem apagar) — ou confiar no inventário MCP.
3. Só apagar depois de autorização explícita do Pedro (agente via MCP ou `apagar` no Mac).
4. Alvo: usuários `@example.test` e empresas que não são a Moraes Coding (e o Storage delas).
5. Critério: 1 empresa Moraes Coding, 1 dono, zero `@example.test` — **atingido em produção**.

## Antes do primeiro dado real (checklist)

1. Contratar Vercel Pro e Supabase Pro. Preços oficiais conferidos em **2026-12-11** (revalidar no dia da contratação):
   - [Vercel Pro](https://vercel.com/pricing): **US$ 20/mês** (Hobby US$ 0; uso comercial exige Pro).
   - [Supabase Pro](https://supabase.com/pricing): **a partir de US$ 25/mês** (inclui 1 projeto Micro via crédito de US$ 10; backup diário 7 dias; **não pausa**; proteção contra senha vazada; templates Auth customizáveis). Org com 2 projetos Micro ≈ US$ 35/mês (plano + 2× compute − crédito).
2. Ligar proteção contra senha vazada (S3 em `docs/SEGURANCA.md`; exige Supabase Pro).
3. Conferir backup diário do Pro.
4. Rodar o teste de restauração do banco e dos anexos no computador do Pedro.
5. Aplicar os modelos de e-mail (abaixo) nos dois projetos Auth — fatia 4 da spec de senha: `npm run auth:apply-templates`. No Free, ligar SMTP custom antes (`npm run auth:configure-smtp`); Pro continua obrigatório antes de dado real.
6. Trocar qualquer senha temporária pela página Conta (`/conta`), depois do merge desta PR de senha.
7. Considerar Observability Plus se o RED por rota for necessário (Hobby: logs 1 h; ver `docs/SPEC.md` §4.6).

## Modelos de e-mail (Pro ou SMTP custom no Free)

Arquivos prontos em `supabase/templates/` (`recovery.html`, `invite.html`) com `SiteURL` + `TokenHash`. Fonte: [Email templates](https://supabase.com/docs/guides/auth/auth-email-templates) (Management API `PATCH /v1/projects/{ref}/config/auth`).

Conferido **2026-12-17 ~23:16–23:56 America/Sao_Paulo** com o `SUPABASE_ACCESS_TOKEN` do ambiente de nuvem:

1. `GET /v1/projects` lista **só** `trilhajp3-teste` (`xnozfv…`).
2. Auth do teste: `site_url=http://localhost:3000`, `uri_allow_list` vazio, assuntos ainda default (`Reset your password` / `You've been invited`); `password_hibp_enabled=false` (exige Pro).
3. Auth de produção (`wbvucx…`): **403** (sem privilégio neste token). SQL via Supabase MCP na produção continua ok; Management API Auth da produção **não**.
4. `npm run auth:apply-templates` no Free (`xnozfv…`, ~23:56): **rejeitado** — *"Email template modification is not available for free tier projects using the default email provider. Please upgrade your plan or configure a custom SMTP provider"*. Caminhos: Supabase Pro (preferido, D1/D2 + HIBP) **ou** SMTP custom no Free (só desbloqueia templates; não substitui Pro para dado real).
5. **2026-12-22:** Pedro escolheu SMTP custom no Free, provedor Resend. Comando: `npm run auth:configure-smtp` (`RESEND_API_KEY`; From padrão de teste `onboarding@resend.dev`). Aplicar no teste primeiro; produção ainda exige token/painel Auth em `wbvucx…`. Sem domínio verificado, o Resend só entrega no e-mail da conta.

1. Nos **dois** projetos (produção `wbvucx…` e teste `xnozfv…`), com `SUPABASE_ACCESS_TOKEN` que alcance o projeto alvo e a URL correspondente:
   ```bash
   export NEXT_PUBLIC_SUPABASE_URL='https://….supabase.co'
   export SUPABASE_ACCESS_TOKEN='sbp_…'
   npm run auth:apply-templates
   ```
   Alternativa (produção, se o token do agente continuar sem acesso): Auth → Email Templates no painel.
2. O script aplica: **Reset password** (`recovery.html`, assunto `Crie uma senha nova no TrilhaJp3`) e **Invite user** (`invite.html`, assunto `Seu acesso ao TrilhaJp3`), via `PATCH /v1/projects/{ref}/config/auth`.
3. Conferir Site URL e redirect allow list apontando para o app (`https://trilhajp3.vercel.app` na produção; URL de prévia/teste no projeto de teste — hoje o teste ainda está em `localhost:3000`).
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
| CI `db` com `ENOTFOUND` no host `*.supabase.co` | Resume no painel do `trilhajp3-teste` **ou** `npm run db:restore-project` (`NEXT_PUBLIC_SUPABASE_URL` do teste + `SUPABASE_ACCESS_TOKEN`). Depois re-run do CI. Workflow Actions `Restore test project` só na UI após estar em `main` (útil nas próximas pausas). Restore feito em **2026-12-14** |
| Prévia escrevendo em produção | Conferir variáveis da prévia — devem ser do teste |
| App sem CSP / build falha sem URL | `NEXT_PUBLIC_SUPABASE_URL` obrigatória (CSP usa o host) |

## Domínio `trilhajp3.com` (quando decidir)

Fora do escopo obrigatório da T14 atual. Conferido de novo em **2026-12-17 ~23:01 America/Sao_Paulo** via Vercel Domains API: **disponível**; registro 1 ano ≈ **US$ 11,90** (renovação/transferência no mesmo valor — revalidar no dia da compra).

Passos quando for a hora (Vercel + DNS):

1. Domínios na Vercel do projeto `trilhajp3` → comprar/adicionar `trilhajp3.com` (e `www` se quiser).
2. No registrador (se comprar fora), apontar os registros que a Vercel mostrar (A/ALIAS/CNAME).
3. Atualizar Site URL e redirect allow list do Auth (produção) para o domínio novo.
4. Conferir HTTPS e login em `/entrar` no domínio próprio.
5. Manter `*.vercel.app` como fallback até validar.

## Pendências da T14 (2026-12-17)

1. ~~`trilhajp3-teste` restaurado~~ + ~~CI verde + merge PR #19/#20/#22~~.
2. ~~Limpeza E2E no banco de teste~~ (`xnozfv…`, 2026-12-16 ~20:01 America/Sao_Paulo; `cleanup:test-data --apply`; 0 restos depois).
3. ~~Limpeza E2E em produção~~ (`wbvucx…`, 2026-12-17 ~19:00 America/Sao_Paulo; MCP; 0 restos; recheck ~23:01).
4. ~~Ensaio Instant Rollback~~ (2026-12-14 ~23:14 America/Sao_Paulo; ids acima).
5. ~~Docs inventário + limpeza (#27)~~ mesclado ~22:58 America/Sao_Paulo; ~~tip (#28)~~ ~23:15 (`085c21d` / `dpl_2LxAYbF…`).
6. Planos Pro, domínio (acima), modelos de e-mail (com token/painel Auth em `wbvucx…`) e (se quiser RED completo) Observability Plus.
7. ~~Cabeçalhos T13 em produção~~ conferidos **2026-12-23 ~06:31 America/Sao_Paulo**: `/entrar` 200, CSP → `wbvucx…`, HSTS + `nosniff`.
