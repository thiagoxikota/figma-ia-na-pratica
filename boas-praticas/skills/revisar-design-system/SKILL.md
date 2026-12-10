---
name: revisar-design-system
description: Revisa um index.html (ou o CSS do projeto) contra os tokens do design system e contra os sinais de AI slop. Roda o check-ds.mjs, lista cada FALHA com arquivo, linha e trecho, e corrige só o que falhou. Use quando pedirem para revisar, conferir ou testar a interface, antes de dizer que uma tela está pronta, ou quando aparecer cor, fonte ou link fora do padrão.
---

# Revisar design system

Objetivo: provar que a interface segue o design system. Opinião não conta; conta a saída do teste e a linha do arquivo.

## 1. Ache os arquivos

- Página: `index.html` na raiz, ou o arquivo que a pessoa citar.
- Tokens: `tokens.json` (variáveis exportadas do Figma). Se não existir e o Figma estiver conectado por MCP, exporte as variáveis da coleção para `tokens.json` no formato `{ "variables": [ { "name", "type", "value" } ] }` e mostre o arquivo antes de seguir.
- Regras: `DESIGN.md`, se existir.

## 2. Rode o teste

Use o script do projeto, se houver (`scripts/check-ds.mjs`). Se não houver, use o desta skill:

```bash
node <pasta-desta-skill>/scripts/check-ds.mjs index.html tokens.json
```

Se o projeto tiver Stylelint configurado, rode também `npx stylelint "**/*.{css,html}"`.

## 3. Relate com prova

Para cada item, uma linha:

```
FALHA  cores      index.html:17  background: linear-gradient(135deg, #7c3aed 0%, #db2777 100%)
PASSA  links
```

- Cole a saída real do comando. Não resuma em "quase tudo certo".
- Depois, confira à mão os sinais que o script não pega (lista completa em `boas-praticas/anti-slop.md`, no repositório figma-ia-na-pratica): card dentro de card, emoji em título, pílula com sombra genérica, ícone em círculo, texto genérico, número inventado. Cada achado leva arquivo, linha e trecho. Sem trecho, não é achado.

## 4. Corrija só o que falhou

- Troque o valor solto pelo token que já existe (`var(--color-text)`). Se não existe token para aquilo, pare e pergunte; não crie cor nova.
- Não refatore o que passou.
- Rode o teste de novo e cole a nova saída.

## 5. Feche

- Só diga "pronto" com `Resultado: PASSA`.
- Se sobrou FALHA que depende de decisão (token novo, texto do design), liste no fim como pergunta, com a linha.
