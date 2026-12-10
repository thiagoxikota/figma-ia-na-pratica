---
name: revisar-design-system
description: Revisa uma página HTML estática (com o CSS embutido, em style ou em folhas locais) ou um arquivo .css contra os tokens do design system e contra os sinais de AI slop. Roda o check-ds.mjs nos 5 itens do Prompt 3 (Variáveis, Fontes, Textos, Links, Celular), lista cada FALHA com arquivo, linha e trecho, e corrige só o que falhou. Use quando pedirem para revisar, conferir ou testar a interface, antes de dizer que uma tela está pronta, ou quando aparecer cor, fonte ou link fora do padrão.
---

# Revisar design system

Objetivo: provar que a interface segue o design system. Opinião não conta; conta a saída do teste e a linha do arquivo.

## 1. Ache os arquivos

- Página: `index.html` na raiz, ou o arquivo que a pessoa citar.
- Tokens: `tokens.json` (variáveis exportadas do Figma). Se não existir e o Figma estiver conectado por MCP, exporte as variáveis da coleção para `tokens.json` no formato `{ "variables": [ { "name", "type", "value" } ] }` e mostre o arquivo antes de seguir.
- Regras: `DESIGN.md`, se existir. Dele saem as fontes e os pesos permitidos.
- Textos do frame: se o Figma estiver conectado, salve os textos do frame em `textos.txt`, um por linha.

## 2. Rode o teste

Use o script do projeto, se houver (`scripts/check-ds.mjs`). Se não houver, use o desta skill:

```bash
node <pasta-desta-skill>/scripts/check-ds.mjs index.html tokens.json --fontes Sora,Inter --pesos 400,600 --textos textos.txt
```

Se o projeto tiver Stylelint configurado, rode também `npx stylelint "**/*.{css,html}"`.

## 3. Relate com prova

Para cada item, uma linha:

```
FALHA   1. Variáveis  index.html:17  background: linear-gradient(135deg, #7c3aed 0%, #db2777 100%)
PASSA   4. Links
PULADO  3. Textos     sem textos.txt
```

- Cole a saída real do comando. Não resuma em "quase tudo certo".
- Item PULADO não é PASSA. Diga o que faltou para rodar.
- Depois, confira à mão o que o script não pega, olhando o código e a página aberta no navegador. Só é achado o que contradiz o DESIGN.md ou o Figma; se o Figma aprovou um gradiente, ele não é slop.
  - card dentro de card, ou linha de lista virando card
  - emoji em título, botão ou rótulo
  - pílula com sombra genérica, borda colorida à esquerda
  - ícone dentro de círculo, iniciais coloridas
  - sobretítulo, slogan, frase de efeito
  - número, métrica ou depoimento sem fonte
  - estado faltando: hover, foco visível, erro, vazio
- Cada achado leva arquivo, linha e trecho. Sem trecho, não é achado. Lista comentada: https://github.com/thiagoxikota/figma-ia-na-pratica/blob/main/boas-praticas/anti-slop.md

## 4. Corrija só o que falhou

- Troque o valor solto pelo token que já existe (`var(--color-text)`). Se não existe token para aquilo, pare e pergunte; não crie cor nova.
- Não refatore o que passou.
- Rode o teste de novo e cole a nova saída.

## 5. Feche

- Só diga "pronto" com `Resultado: PASSA`.
- Se sobrou FALHA que depende de decisão (token novo, texto do design), liste no fim como pergunta, com a linha.
