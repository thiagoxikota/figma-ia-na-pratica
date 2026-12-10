# AGENTS.md

> Modelo de instruções de projeto. Copie para a raiz do repositório e troque o que está entre colchetes. O Codex, o Cursor e outros agentes leem este arquivo sozinho no início da sessão (padrão aberto, agents.md). Mantenha curto: regra que vale para tudo fica aqui; regra de design fica no DESIGN.md.

## Projeto

- [Uma frase: o que é e para quem.]
- Stack: [HTML e CSS puros | React + Vite | Next.js]. Não adicione biblioteca sem pedir.
- Comandos:
  - Instalar: `[npm install]`
  - Rodar: `[npm run dev]`
  - Testar design system: `node scripts/check-ds.mjs index.html tokens.json`
  - Lint de CSS: `npx stylelint "**/*.{css,html}"`
  - Teste visual: `npx playwright test`

## Design

- Leia `DESIGN.md` antes de criar ou editar qualquer interface. Ele vence qualquer preferência sua de estilo.
- Fonte da verdade visual: o Figma, lido pela conexão (MCP). Não trabalhe a partir de print quando a conexão existe.
- Cor, fonte, espaço e raio só pelos tokens (`tokens.json`, exportado das variáveis do Figma). Valor que não existe vira pergunta, não invenção.
- Texto vem do design ou do pedido. Não invente título, slogan, número ou depoimento.

## Pronto quer dizer testado

Antes de dizer "pronto", "feito" ou "corrigido":

1. Rode `node scripts/check-ds.mjs index.html tokens.json`. Precisa terminar em `Resultado: PASSA`.
2. Rode o Stylelint. Precisa sair sem erro.
3. Se mexeu em layout, rode o teste visual ou diga que não rodou.
4. Na resposta, cole a saída real dos comandos. Se algo falhou e você não corrigiu, diga qual linha e por quê.

Nunca declare um teste que não rodou.

## Limites

- Pergunte antes de: mudar tokens, adicionar dependência, apagar arquivo, mexer no CI.
- Não altere `tokens.json` à mão. Token muda no Figma e é exportado de novo.
- Mudança pequena e focada. Um assunto por commit.
