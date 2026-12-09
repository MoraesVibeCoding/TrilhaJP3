# Operação em produção — Trilha JP3

Atualizado em 2026-12-09. Base: `tasks/t14-spec.md`, ADR 0001, `docs/OPERACAO-BACKUP.md`, `docs/SEGURANCA.md`.

## Estado atual

| Item | Situação |
|---|---|
| App | `https://trilhajp3.vercel.app` (Vercel Hobby, `main`) |
| Banco de produção | projeto promovido `wbvucx…` (Free até o Pro) |
| Banco de teste / CI | `trilhajp3-teste` (`xnozfv…`); **em 2026-12-09 estava pausado** (DNS ENOTFOUND) — reativar no painel antes de confiar no CI |
| Domínio próprio | fora do escopo da T14 por enquanto (`trilhajp3.com` depois) |
| Dado real | só depois de Vercel Pro + Supabase Pro (ADR 0001), salvo o risco aceito pelo Pedro em 2026-11-16 na fatia “hoje com proteção mínima” |

## Deploy e prévia

1. A `main` publica em produção no projeto Vercel `trilhajp3`.
2. Cada branch abre uma prévia. As prévias devem apontar para o **banco de teste**, nunca para o de produção.
3. Variáveis de produção na Vercel: só `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` do projeto de produção. A chave de serviço **não** vai para a Vercel.
4. Segredos do GitHub Actions e do ambiente de nuvem: só o projeto de **teste**.

## Rollback

No Hobby, o Instant Rollback volta só ao deploy de produção **anterior**.

Ensaio previsto na T14 (fatia 4), ainda pendente:

1. Anotar o id do deploy A (produção atual).
2. Publicar um commit B só de documentação.
3. Instant Rollback para A; conferir resposta HTTP, id do deploy e que o banco não mudou.
4. Promover B de novo.
5. Registrar data, ids e resultado neste arquivo.

## Migração de banco em duas etapas

Mudanças destrutivas no esquema: primeiro adicionar (compatível com o app antigo), deploy do app, depois remover o que sobrou. Assim o rollback do app não quebra o banco. Comando: `npm run db:migrate` (Management API); reversão com `--rollback <versão>` quando existir arquivo em `supabase/rollbacks/`.

## Limpeza dos restos de teste (fatia 2 — pendente)

Script ainda não existe (`scripts/cleanup-test-data.mjs` na spec). Quando existir:

1. Backup manual do banco e dos anexos (`docs/OPERACAO-BACKUP.md`).
2. Rodar a listagem (sem apagar).
3. Só apagar depois de digitar `apagar`.
4. Alvo: usuários `@example.test` e empresas que não são a Moraes Coding (e o Storage delas).
5. Critério: 1 empresa Moraes Coding, 1 dono, zero `@example.test`.

**Não rodar limpeza em produção sem confirmação explícita do Pedro.**

## Antes do primeiro dado real (checklist)

1. Contratar Vercel Pro e Supabase Pro (preço na página oficial no dia da contratação).
2. Ligar proteção contra senha vazada (S3 em `docs/SEGURANCA.md`; exige Supabase Pro).
3. Conferir backup diário do Pro.
4. Rodar o teste de restauração do banco e dos anexos no computador do Pedro.
5. Aplicar os modelos de e-mail em `supabase/templates/` (recovery e invite) nos dois projetos Auth — fatia 4 da spec de senha.
6. Trocar qualquer senha temporária pela página Conta (`/conta`), depois do merge da PR de senha.

## Métricas e logs

Logs JSON com `x-request-id` saem da T13. Na fatia 4 da T14, conferir no painel da Vercel (Hobby) quais métricas de taxa, erros e duração aparecem sem Observability Plus, e se as linhas JSON surgem nos runtime logs. Registrar o resultado na seção 4.6 da `docs/SPEC.md`.

## Incidentes comuns

| Sintoma | Ação |
|---|---|
| CI `db` com `ENOTFOUND` no host `*.supabase.co` | Restore/Unpause do projeto de teste Free; depois re-run do workflow |
| Prévia escrevendo em produção | Conferir variáveis da prévia — devem ser do teste |
| App sem CSP / build falha sem URL | `NEXT_PUBLIC_SUPABASE_URL` obrigatória (CSP usa o host) |
| “Esqueci a senha” não abre o app | Modelos de e-mail ainda no padrão do Supabase até o Pro; usar Conta se logado |

## Pendências da T14 (2026-12-09)

1. Reativar `trilhajp3-teste` e deixar o CI verde.
2. Fatia 2: script de limpeza + confirmação do Pedro.
3. Fatia 4: ensaio de rollback + métricas/logs.
4. Completar este guia com ids do ensaio de rollback.
5. Planos Pro, domínio e modelos de e-mail (decisões do Pedro).
