# Skills

Uma skill é uma pasta com um `SKILL.md` (frontmatter com `name` e `description`, e as instruções embaixo) e os arquivos de apoio. O agente lê só a descrição até a tarefa pedir; aí carrega o resto. Formato aberto: Agent Skills.

`revisar-design-system/` roda o `check-ds.mjs` (a cópia está em `scripts/`), lista cada FALHA com a linha e corrige só o que falhou.

Onde instalar:

1. Claude Code, para todos os seus projetos: copie a pasta para `~/.claude/skills/revisar-design-system/`.
2. Claude Code, só neste projeto (e para o time, pelo Git): copie para `.claude/skills/revisar-design-system/` na raiz do repositório.
3. Codex: lê o `AGENTS.md` da raiz do projeto. Coloque lá a regra "rode o check-ds antes de dizer pronto" (o modelo em `../agentes/AGENTS.md` já tem).

Para chamar no Claude Code: `/revisar-design-system`, ou peça "revisa a interface contra o design system".
