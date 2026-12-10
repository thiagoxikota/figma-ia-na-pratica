# Design system: boas práticas curtas

O design system é o gabarito que o agente e o teste usam. Quanto mais explícito, menos o modelo chuta.

## Tokens: primitivos e semânticos

- **Primitivo** guarda o valor: `red/600 = #c8352b`, `gray/900 = #1f1c1a`. Não aparece no componente.
- **Semântico** guarda a função e aponta para um primitivo: `color/text = {gray/900}`, `color/brand-primary = {red/600}`. É o que o código usa. O `check-ds.mjs` resolve esses apontamentos (aliases) no `tokens.json`.
- Trocar o tema (claro, escuro, outra marca) muda o apontamento do semântico. O componente não muda.
- No Figma: uma coleção de primitivos e uma de semânticos, com modos (Light, Dark) na semântica.

## Nomes

- Nome diz a função, não a aparência: `color/text-muted`, não `color/gray-light`.
- Padrão fixo: `categoria/papel-variação` (`color/surface-alt`, `space/4`, `radius/button`).
- O mesmo nome no Figma, no `tokens.json` e no CSS: `color/surface` vira `--color-surface`. Um nome, três lugares.
- Escala de espaço com poucos degraus (4 ou 8 como base). Valor fora da escala pede motivo.

## Estados

- Todo componente clicável tem: padrão, hover, foco visível, ativo (pressionado) e desativado, quando existir.
- Formulário tem ainda: erro, carregando, vazio e sucesso.
- Escreva os estados no Figma (variantes) e no DESIGN.md (tabela). Estado que não está escrito, o agente inventa.
- Foco é obrigatório e visível: anel com contraste 3:1 contra o fundo. Nunca `outline: none` sem substituto.

## Acessibilidade

- Contraste de texto comum: 4,5:1 no mínimo. Texto grande (24 px, ou 18,66 px em negrito): 3:1. Componentes e ícones que informam: 3:1. (WCAG 2.2, critérios 1.4.3 e 1.4.11.)
- Alvo de toque: 44 x 44 px CSS como padrão do projeto. O mínimo da WCAG 2.2 no nível AA é 24 x 24 px CSS (2.5.8), com exceções (link dentro de texto corrido, espaçamento suficiente entre alvos); 44 px CSS é o nível AAA (2.5.5). A Apple pede 44 x 44 pt no iOS.
- Cor não é a única pista: erro tem texto, não só vermelho.
- Respeite `prefers-reduced-motion`.
- Imagem com `alt` que descreve, ou `alt=""` se for decorativa.

## Documentação perto do código

- O DESIGN.md mora na raiz do repositório, ao lado do código. Mudou a regra, muda no mesmo pull request.
- Decisão de design vira commit: alguém com nome decide, fica no repo, todo mundo lê (design, produto, dev e o agente).
- Componente documenta os tokens que usa e os estados que tem. Exemplo vivo vale mais que página de wiki.

## Do Figma para o CSS

1. Variáveis no Figma (coleções e modos), ligadas às camadas. Cor solta na camada não vira token.
2. Exporte as variáveis para `tokens.json`: o Figma Console MCP exporta em JSON (DTCG) e CSS, e o agente salva pelo Prompt 3b do workshop. A API REST de variáveis do Figma também lê, mas só para membro pleno de organização Enterprise.
3. Gere o `:root` com uma variável CSS por token: `--color-surface: #ffffff;`.
4. O código usa só `var(--color-surface)`. O `check-ds.mjs` e o Stylelint garantem.
5. Token mudou no Figma: exporte de novo, o PR mostra a diferença, o CI confere.
