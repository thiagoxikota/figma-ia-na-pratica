# CLAUDE.md

> Modelo para o Claude Code. Copie para a raiz do repositório, ao lado do AGENTS.md. A linha `@AGENTS.md` importa o outro arquivo, então a regra fica escrita uma vez só e vale para o Claude Code e para o Codex. Aqui embaixo, só o que é específico do Claude.

@AGENTS.md

## Só no Claude Code

- Antes de criar ou editar interface, leia `@DESIGN.md`.
- Para revisar a interface contra o design system, use a skill `revisar-design-system` (copie a pasta para `.claude/skills/revisar-design-system/`).
- Com o Figma conectado por MCP, leia o frame selecionado antes de escrever código e cite o nome do frame na resposta.
- Ao terminar, mostre a saída do `check-ds.mjs`. "Pronto" sem PASSA não vale.
