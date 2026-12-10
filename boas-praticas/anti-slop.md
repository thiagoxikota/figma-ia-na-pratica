# Anti-slop: checklist de interface

AI slop é decisão que ninguém assumiu. Parece pronto, mas quase nada ali tem um porquê.

## Por que acontece

| Causa | O que é | Como aparece |
|---|---|---|
| Model Prior | Sem direção, o modelo chuta o mais provável | Inter e gradiente roxo |
| Training-Data Skew | Ele repete o que mais viu no treino | Índigo em toda interface de IA |
| Tool Templates | A ferramenta já vem com um molde | Tailwind, shadcn/ui e Lucide em todo app novo |
| Evaluation Pressure | Com prazo curto, o pedido sai em uma linha | O modelo decide sobretítulo, slogan, ícone e pesos de fonte |

O remédio é o mesmo para as quatro: regra escrita (DESIGN.md), referência real (o Figma pela conexão) e teste que falha (check-ds, Stylelint, CI).

## Checklist

Marque cada item olhando o código, não a captura de tela. Cada sinal tem o que fazer no lugar.

| Sinal | Como reconhecer | O que fazer no lugar | O teste pega? |
|---|---|---|---|
| Gradiente roxo, vidro e brilho | `linear-gradient` em fundo ou botão, `backdrop-filter: blur`, sombra colorida ou neon | Cor sólida dos tokens. Hierarquia por tamanho, peso e espaço | check-ds e Stylelint pegam a cor literal |
| Fonte padrão do modelo | Inter em tudo, ou Poppins e Space Grotesk que ninguém escolheu; sete pesos | As duas famílias do DESIGN.md, com os pesos listados | check-ds (fontes) |
| Cor fora dos tokens | Hex, `rgb()` ou `hsl()` no meio do CSS | `var(--token)`. Cor nova nasce como variável no Figma | check-ds e Stylelint |
| Emoji em título | Emoji em título, botão, saudação ou tag | Texto. Ícone, se houver, vem da biblioteca escolhida | Não. Revisão |
| Card dentro de card | Card com card dentro; menu, número ou linha de lista virando card | Card só para item de coleção. O resto é seção, lista ou tabela | Não. Revisão |
| Pílula e sombra genérica | `border-radius: 999px` com `box-shadow` borrada em botão e tag | O raio do token (`--radius-button`). Sem sombra, salvo elevação definida no DESIGN.md | Stylelint pega a cor da sombra |
| Borda colorida em todo card | `border-left` colorida em card, até em número | Sem borda decorativa. Destaque por posição ou tamanho | Não. Revisão |
| Ícone em círculo | Ícone dentro de círculo ou quadrado colorido, um por card | Ícone solto e só quando ajuda a ler; senão, nenhum | Não. Revisão |
| Iniciais coloridas | Avatar com iniciais sobre cor aleatória | Foto real, ou nada | Não. Revisão |
| Texto genérico | Sobretítulo, slogan, frase de efeito, "Transformando ideias em experiências" | O texto do design, palavra por palavra. Título diz a ação da página | Não. Revisão |
| Número inventado | KPI, "+500 clientes", "98% de satisfação", depoimento sem fonte | Só número com fonte. Sem número, sem bloco | Não. Revisão |
| Link morto | `href="#"`, `href=""`, botão que não leva a lugar nenhum | Destino real (`mailto:`, `https://`) ou não é link | check-ds (links) |
| Biblioteca padrão | Lucide e shadcn/ui sem ninguém ter escolhido | A biblioteca que o DESIGN.md cita, ou ícones próprios | Não. Revisão |
| Estado faltando | Sem hover, sem foco visível, sem estado de erro ou vazio | Tabela de estados por componente no DESIGN.md | Teste visual ajuda |

## Teste rápido

Mostre a tela para alguém e pergunte "por que isso está aqui?" para cada elemento. O que não tem resposta sai.

Para treinar o olho: Spot the Slop, em https://thiagoxikota.com/spot-the-slop
