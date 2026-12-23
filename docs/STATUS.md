# STATUS — TrilhaJp3

Atualizado em 2026-12-23 ~06:31 America/Sao_Paulo (tip de produção pós-#30; SMTP Resend ainda sem key). Leia junto com `docs/SPEC.md` (aprovada, "DE ACORDO" do Pedro).

## Próxima ação

1. Pedro: trocar a senha temporária pela Conta em produção (`/conta`).
2. ~~Limpeza E2E em produção~~ feita **2026-12-17 ~19:00 America/Sao_Paulo** (Pedro escolheu opção 1; Supabase MCP em `wbvucx…`): apagadas **7** empresas E2E + **7** `@example.test`; restam 1 Moraes Coding + 1 dono + 0 anexos E2E. Rechecagem **~23:01**: 1 org, 1 user, 0 `@example.test`.
3. ~~Ensaio Instant Rollback~~ feito 2026-12-14 (ver `docs/OPERACAO-PRODUCAO.md`).
4. ~~Limpeza E2E no banco de teste~~ feita **2026-12-16 ~20:01 America/Sao_Paulo** (`cleanup:test-data --apply` no Free `xnozfv…`; 0 restos `@example.test` depois).
5. ~~Docs inventário + limpeza~~ mesclados em **#27**; tip alinhado em **#28** (`085c21d`, ~23:15 America/Sao_Paulo).
6. Fatia 4 (e-mail): Pedro escolheu SMTP Resend no Free (**2026-12-22**); falta `RESEND_API_KEY` para `auth:configure-smtp` e depois `auth:apply-templates`. Pro Vercel + Supabase continua obrigatório antes de dado real; domínio `trilhajp3.com` depois.
7. Para aplicar templates em **produção** (`wbvucx…`): o `SUPABASE_ACCESS_TOKEN` deste ambiente só lista o projeto de **teste** (`xnozfv…`; GET Auth prod → 403). Precisa token com acesso ao projeto de produção **ou** aplicar no painel Auth → Email Templates.
8. Sem dado real da empresa antes do upgrade de planos (D1/D2).

Contexto: app em `https://trilhajp3.vercel.app` (Vercel Hobby, produção = `main` @ `1091a7e` / deploy `dpl_BGMvXm7n…`, banco `wbvucx…`). `/entrar` HTTP 200 com CSP apontando para `wbvucx…` (conferido **2026-12-23 ~06:31 America/Sao_Paulo**). Banco de teste `trilhajp3-teste` (`xnozfv…`) restaurado **2026-12-14**, limpo de restos E2E **2026-12-16**; Auth teste: `site_url=http://localhost:3000`, assuntos de e-mail ainda default. Dependências: Next.js **16.5.1**. Spec de senha: fatias 1–3 e 5 em `main` (PR #19); fatia 4 pelo caminho SMTP Resend no Free (escolha **2026-12-22**), ainda sem key. T14: limpeza prod MCP + docs #23–#28. Operação: `docs/OPERACAO-PRODUCAO.md`.

## Conserto da janela (2026-11-04, PR #12)

Desde a T5b, gravar na janela da demanda (concluir passo, subtarefa, etiqueta) trocava a janela pela página inteira um instante depois: a janela mudava o endereço com `pushState`, e o `revalidatePath` das Server Actions fazia o Next carregar a rota `/demandas/[id]`. O E2E da T9 pegou. Agora a janela abre por `router.push` e uma rota interceptada vazia (`src/app/(app)/@modal/(.)demandas/[id]`) mantém a lista na tela; ela importa as ações da Demandas (sem isso, "Failed to find Server Action"). "Abrir em página inteira" virou carga de página. O endereço passa a chegar logo depois de a janela abrir.

## Marca (2026-10-27)

A empresa passou a se chamar **Moraes Coding** (direção visual B · Gráfico: Mata, Gelo, Sinal laranja; Space Grotesk e IBM Plex Mono; M em barras). A troca no app foi mesclada em 2026-10-30, PR #9 (ADR 0007, `tasks/marca-spec.md`), com a casca na proposta A (barra lateral em Mata), escolhida pelo Pedro em 2026-10-28. Fonte: design system "Moraes Coding" no claude.ai; no repositório só entram tokens e SVGs (`docs/brand/moraes-coding/`), porque o manual traz o nome completo do Pedro. A empresa no banco de teste já se chama Moraes Coding (migração `20261029120000_moraes_coding`, reversível). Na mesma branch, a pedido do Pedro: os ícones de interface da marca (componente `Icon`) e os tokens renomeados para os nomes semânticos da marca (`--mc-*`).

## Repositório e ambiente (2026-10-26)

O trabalho continua no repositório público `MoraesVibeCoding/TrilhaJP3`, criado em 2026-10-26 com um commit único: o Actions de repositório privado tinha esgotado a cota de minutos, e o público não tem limite. Antes de publicar, telefone, e-mail e o endereço do projeto Supabase foram trocados por dados fictícios. O histórico completo, com os dados reais, fica no repositório privado `MoraesVibeCoding/GrupoPmVibeCoding` (PR #2), que vira arquivo. Sessões de nuvem usam `.claude/hooks/session-start.sh`: instala dependências, gitleaks, osv-scanner e semgrep, aponta o E2E para o Chromium do ambiente e busca `origin/main`.

## Aprovado em 2026-10-22

1. Layout: proposta B (mesa dividida), entrada **Retomar**, página **Demandas** com visões (Tabela, Por projeto, Quadro), demanda em janela com fundo fosco.
2. 5 releases (`docs/PROPOSTA-SISTEMA.md`) e 3 acréscimos na R1: página inteira com link, captura rápida, barra lateral recolhível.
3. Propostas 1 a 5 de `docs/PRINCIPIOS-OBJETIVOS.md` (Agora, estimativa, Feito hoje, Foco/Completo, aviso de excesso). Interruptor Foco/Completo na R1 (`docs/PRINCIPIOS-OBJETIVOS.md` 5b).
4. Supabase: as 4 variáveis chegam ao ambiente de nuvem e foram validadas em 2026-10-26 (ver Pendências, item 1).

## Adiado

Integração com n8n (campo Executor, GitHub issue com `@claude`): adiada a pedido do Pedro em 2026-10-22. Para retomar: host da instância n8n, chave de API como segredo de rede, sessão nova. `npx @n8n/cli workflow list` já roda; falta só `N8N_URL` e a chave. Decisões 1, 2 e 4 da Q14 continuam abertas.

## Ideias fora da tarefa atual

Ver `docs/PRINCIPIOS-OBJETIVOS.md`, seção 5.

## Em uma frase

TrilhaJp3 é o sistema de gestão da empresa (Moraes Coding). A v1 é o módulo Projetos e demandas. Em `main`: T0 a T13 (incluindo T5 demandas reais, marca Moraes Coding, T7–T11, T12 PWA, T13 endurecimento — PR #18) e senha/Conta (fatias 1–3 e 5 — PR #19). Fatia 4 (e-mail) espera Supabase Pro. Próximo bloco: T14 restante (Pro, domínio, templates).

## Decisões fechadas (resumo)

1. Uso: só o Pedro na v1, login obrigatório, banco multiempresa desde o início (RLS por `organization_id`).
2. Escopo da v1: projetos, demandas (a fazer, fazendo, feito), subtarefas de um nível, etiquetas, comentários, histórico por gatilhos no banco, anexos (imagens, PDF, documentos de escritório, até 10 MB, executáveis bloqueados).
3. Stack: Next.js 16, TypeScript, Supabase (Postgres, Auth, Storage), Vercel, Vitest, Playwright. Interface em pt-BR, PWA.
4. Nome do app: TrilhaJp3. Empresa: Moraes CodeVibe. Domínio `trilhajp3.com` (compra pendente, segundo o Pedro). A v1 começa no endereço padrão da Vercel.
5. D1 e D2: desenvolver nos planos gratuitos e migrar para Vercel Pro e Supabase Pro antes de entrar qualquer dado real da empresa.
6. Varredura de segredos: recurso nativo do GitHub, não o gitleaks (exige licença para organização).
7. Design: toda decisão de design e layout passa pela skill `impeccable`, usando o kit de marca em `docs/brand/`.

## Estado do código (2026-12-16)

| Item | Estado |
|---|---|
| Base (Next.js 16, TS estrito, ESLint, Prettier, Vitest, Playwright, CI) | Pronto |
| Supabase: empresas, vínculos e RLS (T2) | Pronto, em `main` |
| Login e sessão (T3) | Pronto, em `main` |
| Projetos (T4) | Pronto, em `main` (PR #4) |
| Demandas reais (T5) | Pronto, em `main` (PR #5) |
| Marca Moraes Coding | Pronto, em `main` (PR #9) |
| Subtarefas (T7) | Pronto, em `main` (PR #10) |
| Etiquetas (T8) | Pronto, em `main` (PR #11) |
| Comentários (T9) | Pronto, em `main` (PRs #13–#14) |
| Histórico (T10) + fuso | Pronto, em `main` (PRs #15–#16) |
| Anexos (T11) | Pronto, em `main` (PR #17) |
| PWA (T12) | Pronto, em `main` (PR #1) |
| Endurecimento (T13) | Pronto, em `main` (PR #18) |
| Senha / Conta / convite | Fatias 1–3 e 5 em `main` (PR #19); fatia 4 adiada (Supabase Pro) |
| T14 produção | Parcial: restore + limpeza teste + limpeza prod MCP 2026-12-17 (0 restos); faltam Pro, domínio e e-mail |
| Next.js | 16.5.1 em `main` (upgrade de segurança; `npm audit --audit-level=high` limpo após vite 8.4.4) |

Comandos: `npm run db:migrate` (aplica `supabase/migrations/` pela Management API; `--rollback <versão>` reverte), `npm run test:db`, `npm test`, `npm run test:e2e`, `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`.

## Pendências

1. **Supabase de teste: resolvido em 2026-10-26.** As 4 variáveis chegam ao ambiente de nuvem e respondem: `NEXT_PUBLIC_SUPABASE_URL` (`/auth/v1/health` 200), `NEXT_PUBLIC_SUPABASE_ANON_KEY` (chave `sb_publishable_`, `/auth/v1/settings` 200, rota admin 401 como esperado), `SUPABASE_SERVICE_ROLE_KEY` (chave `sb_secret_`, `/auth/v1/admin/users` 200), `SUPABASE_ACCESS_TOKEN` (`sbp_`, projeto `ACTIVE_HEALTHY`). As chaves são do formato novo, não JWT: a secreta vai no cabeçalho `apikey`. A chave de serviço nunca vai para o repositório nem para variável `NEXT_PUBLIC_`. Banco vazio nessa data (nenhuma tabela em `public`, nenhum usuário).
2. **Migrações (T2): resolvido em 2026-10-26.** O token de acesso roda SQL como `postgres` pela Management API (`POST /v1/projects/{ref}/database/query`). A conexão direta ao Postgres (portas 5432 e 6543) não resolve no ambiente de nuvem, então `supabase db push` e `supabase test db` não rodam aqui. Ver `tasks/t2-spec.md`.
3. **Auth do projeto de teste (T3), 2026-10-26:** cadastro público fechado (`disable_signup = true`) e senha mínima de 12, pela Management API (`PATCH /v1/projects/{ref}/config/auth`); a rota pública `/auth/v1/settings` levou menos de 1 minuto para refletir. Reverter pelo mesmo caminho. Usuário do Pedro criado por ele no painel (1 usuário, confirmado).
4. **Empresa e dono (T3), 2026-10-26:** a migração `20261026190000_moraes_codevibe` cria a empresa Moraes CodeVibe (id `5d35ad87-c91e-4d87-a95a-11d421149f19`). O vínculo `owner` do Pedro **não está no repositório** (o repositório é público e o e-mail não entra nele): foi criado por consulta avulsa pela Management API, achando o usuário pelo e-mail. **Repetir em produção (T14)** depois de o Pedro criar o usuário lá: `insert into public.memberships (organization_id, user_id, role) select '5d35ad87-c91e-4d87-a95a-11d421149f19', id, 'owner' from auth.users where lower(email) = '<e-mail do Pedro>' on conflict do nothing;`. O teste `supabase/tests/company.test.ts` confere que a empresa existe com exatamente um dono.
5. **Docker:** o ambiente de nuvem não tem daemon do Docker, então o Supabase local não sobe lá. Os testes de RLS usam o projeto Supabase de teste.
6. **Marca:** o pedido de registro no INPI ainda não foi feito. O Pedro disse que fará.
7. `npm audit --audit-level=high`: 0 vulnerabilidades em 2026-10-26 (os 5 alertas antigos do ESLint sumiram). Em 2026-11-15: 0 nas dependências de produção, 8 moderadas nas de desenvolvimento.
8. **T13, 2026-11-15 (mesclada em 2026-11-16, PR #18):**
   - pendências de segurança S3 (senha vazada, só no Supabase Pro), S4 (`minimatch` Médio, só do lint, revisar até 2026-12-15) e S6 (MFA), em `docs/SEGURANCA.md`;
   - o teste de restauração do banco e dos anexos ainda não rodou: depende do computador do Pedro;
   - na T14, conferir quais métricas o painel da Vercel mostra sem o Observability Plus;
   - 17 anexos órfãos de execuções antigas do E2E foram removidos do projeto de teste em 2026-11-15, a pedido do Pedro.
9. **Senha:** fatias 1–3 e 5 em `main` (PR #19, 2026-12-15). Fatia 4 (aplicar modelos em `supabase/templates/` nos 2 projetos Auth): no Free, após SMTP Resend (escolha **2026-12-22**); falta `RESEND_API_KEY`. Troca da senha temporária do Pedro: página Conta (`/conta`).
10. **T14 restante:** limpeza E2E produção feita 2026-12-17; SMTP/templates no Free (key pendente); Pro Vercel + Supabase antes de dado real; domínio `trilhajp3.com` (ainda disponível, US$ 11,90/ano); token/painel com acesso Auth em `wbvucx…` (token do ambiente só vê `xnozfv…`). Ver `docs/OPERACAO-PRODUCAO.md`.
11. **CI / banco de teste:** `trilhajp3-teste` restaurado 2026-12-14 (`ACTIVE_HEALTHY`); limpeza E2E teste 2026-12-16.

## Notas de ambiente

1. Computador do Pedro (Windows): Node 24.22, npm 11, Git 2.56. O CI e a nuvem usam Node 22. Tudo passa nos dois. Ideia pendente: fixar `engines` no `package.json`. Projeto em `C:\Users\pedro\Documents\TrilhaJP3` (clonado em 2026-10-27). No PowerShell: usar `npm.cmd` (a política de scripts bloqueia o `npm.ps1`); o Git foi posto no PATH do usuário à mão (`C:\Program Files\Git\cmd`). O `.env.local` sai do `.env.example`; criar com `Set-Content -Encoding ascii` (o `utf8` do Windows PowerShell põe um BOM que esconde a primeira variável). Sem o arquivo, o Proxy falha com "Your project's URL and Key are required".
2. Identidade do Git configurada só no repositório local: Pedro Moraes, `contato@exemplo.com.br`.
3. A skill `impeccable` está em `.claude/skills/impeccable/`. O launcher `scripts/impeccable` baixa um binário na primeira execução e precisa de aprovação do Pedro.
4. **Decisão do Pedro em 2026-10-23 (R4): manter os hooks do `impeccable`** em `.claude/settings.local.json` (local, ignorado pelo Git). Eles rodam o detector depois de editar arquivos de interface. A decisão antiga de não instalá-los fica revogada.

## Próximos passos, nesta ordem

1. T1: rodar `/impeccable init` para criar `PRODUCT.md` e `DESIGN.md` a partir do kit em `docs/brand/`, aplicar tokens `--mcv-*` e a tipografia (Geist, por decisão do Pedro em 2026-10-22), casca do app em claro e escuro. Concluído.
2. T2: esquema inicial (empresas, vínculos, RLS) com teste de isolamento entre duas empresas contra o Supabase de teste. Concluído em 2026-10-26.
3. T3 em diante, conforme o plano da seção 6 da spec.

Regra de trabalho: Red-Green-Refactor, commits pequenos, nenhuma tarefa concluída sem o log dos testes passando.
