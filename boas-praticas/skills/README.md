# Skills

Uma skill é uma pasta com um `SKILL.md` (frontmatter com `name` e `description`, e as instruções embaixo) e os arquivos de apoio. O agente lê só a descrição até a tarefa pedir; aí carrega o resto. Formato aberto: Agent Skills (https://agentskills.io).

`revisar-design-system/` roda o `check-ds.mjs` (a cópia está em `scripts/`, igual à de `../testes/`; o CI deste repositório confere que as duas são idênticas), lista cada FALHA com a linha e corrige só o que falhou.

Onde instalar (copie a pasta inteira `revisar-design-system/`):

| Agente | Só neste projeto (vai pelo Git para o time) | Para todos os seus projetos |
|---|---|---|
| Claude Code | `.claude/skills/revisar-design-system/` | `~/.claude/skills/revisar-design-system/` |
| Codex | `.agents/skills/revisar-design-system/` | `~/.agents/skills/revisar-design-system/` |

O Codex também lê o `AGENTS.md` da raiz do projeto; o modelo em `../agentes/AGENTS.md` já manda rodar o teste antes de dizer pronto.

Para chamar no Claude Code: `/revisar-design-system`, ou peça "revisa a interface contra o design system".
