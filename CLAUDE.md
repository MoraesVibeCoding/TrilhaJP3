## Agent skills

### Issue tracker

Issues no GitHub Issues de MoraesVibeCoding/TrilhaJP3. Ver `docs/agents/issue-tracker.md`.

### Triage labels

Labels padrão: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. Ver `docs/agents/triage-labels.md`.

### Domain docs

Single-context. Ver `docs/agents/domain.md`.

## Design

Toda decisão de design do `impeccable` (propostas, escolha entre opções, mudança visual numa tela) vem com um arquivo HTML do visual para o Pedro aprovar antes de seguir. Imagem sozinha não basta. Decisão do Pedro em 2026-10-27.

## Qualidade

Leia `CONSTRAINTS.md` antes de escrever código. Se uma checagem falhar, corrija o código; não afrouxe o limite, não pule o teste e não adicione supressão para fazer a mudança passar.

## Fluxo de trabalho

A skill `using-agent-skills` é o padrão de ordem e fluxo em toda tarefa: antes de começar, identifique a fase e aplique a skill correspondente (`.claude/skills/using-agent-skills/SKILL.md`), na sequência do ciclo de vida descrita lá. Decisão do Pedro em 2026-11-30.
