# AGENTS.md

> Modelo de instruções de projeto. Copie para a raiz do repositório e troque o que está entre colchetes. O Codex, o Cursor e outros agentes leem este arquivo sozinhos no início da sessão (padrão aberto, agents.md). Mantenha curto: regra que vale para tudo fica aqui; regra de design fica no DESIGN.md.

## Projeto

- [Uma frase: o que é e para quem.]
- Stack: [HTML e CSS puros]. Não adicione biblioteca sem pedir.
- Este modelo é para página estática (HTML com CSS). O `check-ds.mjs` lê HTML (`<style>`, `style=""` e `<link>` locais) ou um `.css`; não lê JSX. Em React ou Next, rode no HTML gerado pelo build (por exemplo `dist/index.html`).
- Comandos:
  - Instalar: `[npm install]`
  - Rodar: `[npm run dev]`
  - Testar design system: `node scripts/check-ds.mjs index.html tokens.json --fontes Sora,Inter --pesos 400,600 --textos textos.txt`
  - Lint de CSS: `npx stylelint index.html "src/**/*.css"`
  - Teste visual (opcional): `npx playwright test`

## Design

- Leia `DESIGN.md` antes de criar ou editar qualquer interface. Ele vence qualquer preferência sua de estilo.
- Fonte da verdade visual: o Figma, lido pela conexão (MCP). Não trabalhe a partir de print quando a conexão existe.
- Cor, fonte, espaço e raio só pelos tokens (`tokens.json`, exportado das variáveis do Figma). Valor que não existe vira pergunta, não invenção.
- Texto vem do design ou do pedido. Não invente título, slogan, número ou depoimento.

## Pronto quer dizer testado

Antes de dizer "pronto", "feito" ou "corrigido":

1. Rode o teste de design system (comando acima). Precisa terminar em `Resultado: PASSA`. Item PULADO não conta como aprovado: diga qual ficou pulado e por quê.
2. Rode o Stylelint. Precisa sair sem erro.
3. Se mexeu em layout, rode o teste visual ou diga que não rodou.
4. Na resposta, cole a saída real dos comandos. Se algo falhou e você não corrigiu, diga qual linha e por quê.

Nunca declare um teste que não rodou.

## Limites

- Pergunte antes de: mudar tokens, adicionar dependência, apagar arquivo, mexer no CI.
- Não altere `tokens.json` à mão. Token muda no Figma e é exportado de novo.
- Mudança pequena e focada. Um assunto por commit.
