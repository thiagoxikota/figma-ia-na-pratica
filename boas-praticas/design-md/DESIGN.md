---
version: alpha
name: Minha marca
description: Regras de design que o agente lê antes de criar ou editar qualquer interface deste projeto.
colors:
  brand-primary: "#c8352b"
  surface: "#ffffff"
  surface-alt: "#f5f3f0"
  text: "#1f1c1a"
  text-muted: "#6c665f"
typography:
  display:
    fontFamily: Sora
    fontSize: 104px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: -0.03em
  title:
    fontFamily: Sora
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.1
  body:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.2
rounded:
  button: 12px
  media: 28px
spacing:
  "1": 8px
  "2": 16px
  "4": 32px
components:
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.surface}"
    typography: "{typography.label}"
    rounded: "{rounded.button}"
    padding: 16px 32px
    height: 48px
  button-primary-hover:
    backgroundColor: "{colors.brand-primary}"
  link:
    textColor: "{colors.text}"
    typography: "{typography.label}"
  page:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text}"
  hero-title:
    textColor: "{colors.brand-primary}"
    typography: "{typography.title}"
  hero-bio:
    textColor: "{colors.text-muted}"
    typography: "{typography.body}"
  hero-media:
    backgroundColor: "{colors.surface-alt}"
    rounded: "{rounded.media}"
---

# DESIGN.md

> Modelo comentado. Troque os valores do bloco de cima pelos do seu Figma e reescreva cada seção com as suas decisões. Os blocos que começam com ">" explicam o que vai em cada parte; apague quando terminar.
>
> O formato segue o DESIGN.md do Google Labs (versão alpha): tokens em YAML no topo, explicação em Markdown embaixo. Os títulos das seções ficam em inglês porque é assim que o validador do formato reconhece a ordem. Para validar: `npx @google/design.md lint DESIGN.md`. Ele avisa "No 'primary' color defined": o aviso fica, porque aqui o nome segue a coleção Workshop Tokens do Figma (`color/brand-primary`).

## Overview

> Diga para que serve a interface, para quem, e o que a pessoa precisa entender ou fazer. Uma decisão de marca por linha, com o porquê. Adjetivo solto ("moderno", "clean") não orienta o agente.

- Página de apresentação pessoal. Em 10 segundos, quem visita sabe quem eu sou, o que eu faço e como falar comigo.
- Fonte da verdade: o frame "Minha hero" no Figma, lido pela conexão (MCP). Não use print nem imagem do frame.
- Os textos vêm do frame, palavra por palavra. O agente não inventa conteúdo.

## Colors

> Liste só os tokens que existem no Figma (variáveis). O código usa sempre a variável CSS, nunca o valor. Nome do token descreve a função (text, surface), não a aparência (red, light-gray).

- **brand-primary (#c8352b):** cor da marca. Só no título profissional, no hover do botão e no anel de foco. Não vira fundo de seção.
- **surface (#ffffff):** fundo da página.
- **surface-alt (#f5f3f0):** fundo da área de foto.
- **text (#1f1c1a):** texto principal e fundo do botão.
- **text-muted (#6c665f):** texto de apoio (bio).
- Contraste mínimo 4,5:1 para texto comum e 3:1 para texto grande (WCAG 2.2, critério 1.4.3).
- Em CSS, cada token vira uma variável no `:root`: `color/brand-primary` no Figma vira `--color-brand-primary` (o `check-ds.mjs` também aceita `--brand-primary`, como no site reserva do kit).

## Typography

> Duas famílias no máximo. Diga qual família vai em qual papel e os pesos permitidos. Fonte que não está aqui é proibida.

- Sora 600 no nome e no título. Inter 400 e 600 no resto.
- Nenhum outro peso. Nenhuma outra família.
- Tamanho fluido com `clamp()`, sem texto cortado em 390 px.

## Layout

> Espaçamento só pela escala. Diga como o layout se comporta do celular ao desktop.

- Espaços só da escala: 8, 16 e 32 px (`--space-1`, `--space-2`, `--space-4`). Valor fora da escala precisa de motivo escrito no código.
- Respeite o Auto Layout do frame: ordem, direção, espaçamento e alinhamento.
- Até 860 px: uma coluna, foto abaixo do texto, sem rolagem lateral em 390 px.
- Largura máxima do conteúdo: 1440 px.

## Elevation & Depth

- Sem sombra. A hierarquia vem de tamanho, peso e espaço.

## Shapes

- Botão com raio 12 px (`rounded.button`). Foto com raio 28 px (`rounded.media`).
- Sem pílula (raio 999 px) e sem borda decorativa.

## Motion

- Só transição de estado (hover, foco), até 200 ms.
- Com `prefers-reduced-motion: reduce`, nenhuma animação.

## Voice & Content Strategy

> Como a interface fala. O agente costuma encher o vazio com slogan; aqui você proíbe.

- Texto do frame, sem acréscimo. Nada de sobretítulo, slogan, frase de efeito ou selo de status.
- Botão diz a ação: "Fale comigo", não "Saiba mais".
- Sem emoji em título, botão ou rótulo.
- Nenhum número, depoimento ou logo de cliente que não esteja no frame.

## Components

> Para cada componente: os tokens que ele usa e TODOS os estados. Estado que não está escrito, o agente inventa.

| Componente | Padrão | Hover | Foco (teclado) | Desativado |
|---|---|---|---|---|
| Botão principal | fundo `text`, texto `surface`, espaço 16 x 32 px, raio `button`, altura mínima 44 px | fundo `brand-primary` | anel 2 px `brand-primary`, afastado 4 px | não existe nesta página |
| Link | texto `text`, peso 600 | sublinhado mais grosso | anel 2 px `brand-primary` | não existe |

- Todo link tem destino real (`mailto:`, `https://`). Nunca `href="#"`.
- Alvo de toque com 44 x 44 px no mínimo.
- Foto com `alt` descritivo, ou `alt=""` se for decorativa.

## Do's and Don'ts

> A lista que o agente lê antes de criar. Cada proibição é um sinal de AI slop que já apareceu. Lista completa: https://github.com/thiagoxikota/figma-ia-na-pratica/blob/main/boas-praticas/anti-slop.md

Faça:

- Use só as variáveis do `:root`. Cor nova pede token novo no Figma primeiro.
- Escreva os estados de hover e foco de todo elemento clicável.
- Rode `node scripts/check-ds.mjs index.html tokens.json --fontes Sora,Inter --pesos 400,600 --textos textos.txt` e só diga "pronto" com PASSA.
- Pergunte antes de mudar algo que não foi pedido.

Não faça:

- Gradiente, vidro (`backdrop-filter`), brilho ou sombra genérica.
- Card dentro de card. Card só quando o conteúdo é um item de uma coleção.
- Botão pílula, ícone dentro de círculo, borda colorida à esquerda.
- Emoji em título, sobretítulo, slogan ou texto de enfeite.
- Família que não está em Typography. Sem regra, o modelo tende a Inter, Poppins ou Space Grotesk.
- Número, métrica ou depoimento inventado.
- Biblioteca de componentes ou de ícones que este arquivo não cita.

## Code

> Esta seção não faz parte do formato do Google; o validador preserva seções extras. Diga a stack e o que o agente pode ou não instalar.

- Um único `index.html`, CSS dentro, variáveis CSS no `:root`. Sem bibliotecas.
- Antes de entregar: `check-ds.mjs` sem FALHA e Stylelint sem erro.
