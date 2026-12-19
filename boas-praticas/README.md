# Boas práticas: do Figma ao teste

Modelos e testes para o agente seguir o seu design system e para o CI barrar o que não segue.

Endereço curto: **tdc.thiagoxikota.com/boas-praticas**

No workshop a gente conectou o Figma ao agente, gerou a "Minha hero" com as variáveis da coleção Workshop Tokens e testou com o Prompt 3. Aqui está o resto: regra escrita, skill, teste automático e CI. O caminho deste kit é o de página estática (HTML e CSS); React e Next entram rodando o teste no HTML gerado pelo build.

## Quero X, abro Y

| Quero | Abro |
|---|---|
| Escrever as regras de design para o agente | [`design-md/DESIGN.md`](design-md/DESIGN.md) |
| Fazer o agente ler as regras sozinho e testar antes de dizer pronto | [`agentes/AGENTS.md`](agentes/AGENTS.md) e [`agentes/CLAUDE.md`](agentes/CLAUDE.md) |
| Uma skill que revisa a interface e lista cada falha com a linha | [`skills/`](skills/) |
| O Prompt 3 como script: Variáveis, Fontes, Textos, Links, Celular | [`testes/check-ds.mjs`](testes/check-ds.mjs) |
| Proibir cor literal, gradiente, vidro e pílula no CSS | [`testes/stylelint.config.mjs`](testes/stylelint.config.mjs) |
| Snapshot visual em 390 e 1440 px | [`testes/visual.spec.ts`](testes/visual.spec.ts) |
| Rodar tudo em cada pull request | [`ci/github-actions.yml`](ci/github-actions.yml) (modelo) |
| Reconhecer AI slop e saber o que fazer no lugar | [`anti-slop.md`](anti-slop.md) |
| Tokens, nomes, estados e acessibilidade | [`design-system.md`](design-system.md) |
| Entender como as peças se ligam | [`harness.md`](harness.md) |
| Links para ir mais fundo | [`referencias.md`](referencias.md) |

## Num projeto estático (HTML e CSS), em 10 minutos

Para uma página estática com `index.html`. Precisa de Node 18 ou mais novo para o `check-ds.mjs`, que não tem dependências.

1. **Regras.** Na raiz do projeto, copie `design-md/DESIGN.md` e `agentes/AGENTS.md` (e `agentes/CLAUDE.md`, se usa Claude Code). Troque os tokens do DESIGN.md pelos do seu Figma. Copie `skills/revisar-design-system/` para `.claude/skills/` (Claude Code) ou `.agents/skills/` (Codex).
2. **Teste local.** `mkdir scripts`, copie `testes/check-ds.mjs` para lá. Salve as variáveis do Figma em `tokens.json` (é o que o Prompt 3b pede ao agente; para testar agora, copie `testes/tokens.example.json`) e os textos do frame em `textos.txt`, um por linha. Rode:
   `node scripts/check-ds.mjs index.html tokens.json --fontes Sora,Inter --pesos 400,600 --textos textos.txt`
3. **Lint e CI.** `npm install --save-dev stylelint postcss-html`, copie `testes/stylelint.config.mjs` para a raiz e rode `npx stylelint index.html`. Depois `mkdir -p .github/workflows` e copie `ci/github-actions.yml` para `.github/workflows/design-system.yml`. Abra um pull request e veja o check rodar.

Etapas a mais, fora dos 10 minutos: marcar o check como obrigatório na regra da branch (sem isso, o CI falha mas não bloqueia o merge) e ligar o snapshot do Playwright.

## O Prompt 3, item por item

| Item do Prompt 3 | O que o `check-ds.mjs` confere | O que fica de fora, e por quê |
|---|---|---|
| 1. Variáveis | Nenhuma cor literal fora do `:root`; no `:root`, cada variável de cor com nome e valor de um token; todo `var()` sem fallback declarado | Cor por nome (`red`): o Stylelint pega |
| 2. Fontes | Família só das permitidas (`--fontes` ou tokens com "font" no nome); peso só dos permitidos (`--pesos`) | Tamanho: o CSS usa `clamp()`, fluido, e não dá para comparar com um número do frame sem renderizar. O snapshot visual cobre. A coleção Workshop Tokens não tem fontes, por isso o `--fontes` |
| 3. Textos | Com `--textos`, cada texto do frame está na página, o mesmo número de vezes, e não há texto a mais (pega slogan, sobretítulo e texto repetido) | Sem o `textos.txt`, o item sai PULADO: o script não lê o Figma |
| 4. Links | Sem href ausente, vazio, "#" solto, âncora sem alvo, `javascript:` (mesmo codificado) ou o endereço de modelo do kit (`seu@email.com`, `seu-perfil`) | Se o endereço é o certo: só você sabe. Clique para conferir |
| 5. Celular | `<meta name="viewport">` e nenhuma largura fixa acima de 390 px nas regras que valem em 390 px: `@media (min-width: 768px)` fica de fora, `@media (max-width: 1200px)` entra | Rolagem lateral real e texto cortado só aparecem renderizando: é o `visual.spec.ts`, que mede a largura em 390 px |

PULADO não é PASSA. `Resultado: PASSA` quer dizer que os itens que rodaram passaram; não é a conformidade completa com o design system, que ainda pede o olho no Figma.

Nomes: a variável `color/brand-primary` do Figma é `color/brand-primary` no `tokens.json`, `brand-primary` no DESIGN.md e `--color-brand-primary` no CSS (o script aceita também `--brand-primary`, como no site reserva do kit).

## O teste, rodando de verdade

Os dois arquivos de `testes/exemplo/` são a mesma hero. Um segue os tokens; o outro é o que sai de um pedido de uma linha, sem regra. O workflow [`boas-praticas`](https://github.com/thiagoxikota/figma-ia-na-pratica/actions/workflows/boas-praticas.yml) roda os dois a cada mudança nesta pasta e falha se o resultado mudar.

```
$ node testes/check-ds.mjs testes/exemplo/passa.html testes/tokens.example.json --fontes Sora,Inter --pesos 400,600 --textos testes/exemplo/textos.txt
check-ds: testes/exemplo/passa.html contra testes/tokens.example.json (8 tokens)

PASSA   1. Variáveis: toda cor vem de uma variável com nome e valor dos tokens; todo var() existe
PASSA   2. Fontes: só Sora, Inter (mais as genéricas); pesos 400, 600
PASSA   3. Textos: iguais aos do frame, palavra por palavra, sem texto a mais
PASSA   4. Links: todo botão e link com destino real, sem # vazio
PASSA   5. Celular: em 390 px, sem largura fixa que force rolagem lateral (leitura estática)

Resultado: PASSA, 5 de 5 passaram
$ echo $?
0
```

```
$ node testes/check-ds.mjs testes/exemplo/falha.html testes/tokens.example.json --fontes Sora,Inter --pesos 400,600 --textos testes/exemplo/textos.txt
check-ds: testes/exemplo/falha.html contra testes/tokens.example.json (8 tokens)

FALHA   1. Variáveis: toda cor vem de uma variável com nome e valor dos tokens; todo var() existe
        testes/exemplo/falha.html:13  --color-accent: #7c3aed  (--color-accent não é um token do testes/tokens.example.json)
        testes/exemplo/falha.html:17  background: linear-gradient(135deg, #7c3aed 0%, #db2777 100%)  (cor solta #7c3aed fora do :root; use var(--token))
        testes/exemplo/falha.html:17  background: linear-gradient(135deg, #7c3aed 0%, #db2777 100%)  (cor solta #db2777 fora do :root; use var(--token))
        testes/exemplo/falha.html:23  background: rgba(255, 255, 255, 0.12)  (cor solta rgba(255, 255, 255, 0.12) fora do :root; use var(--token))
        testes/exemplo/falha.html:26  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25)  (cor solta rgba(0, 0, 0, 0.25) fora do :root; use var(--token))
        testes/exemplo/falha.html:32  color: #fff  (cor solta #fff fora do :root; use var(--token))
        testes/exemplo/falha.html:31  background: var(--color-brand-accent)  (--color-brand-accent não foi declarada)
FALHA   2. Fontes: só Sora, Inter (mais as genéricas); pesos 400, 600
        testes/exemplo/falha.html:19  font-family: Poppins, sans-serif  ("Poppins" não está entre as fontes permitidas)
        testes/exemplo/falha.html:29  font-family: "Space Grotesk", sans-serif  ("Space Grotesk" não está entre as fontes permitidas)
FALHA   3. Textos: iguais aos do frame, palavra por palavra, sem texto a mais
        frame: "Product designer"  (não está na página)
        frame: "Desenho produtos digitais claros e úteis, da pesquisa ao detalhe da interface."  (não está na página)
        frame: "Fale comigo"  (não está na página)
        frame: "Ver o kit no GitHub"  (não está na página)
        testes/exemplo/falha.html:42  "Transformando ideias em experiências incríveis."  (não está no frame)
        testes/exemplo/falha.html:43  "Vamos conversar"  (não está no frame)
        testes/exemplo/falha.html:44  "Ver portfólio"  (não está no frame)
FALHA   4. Links: todo botão e link com destino real, sem # vazio
        testes/exemplo/falha.html:43  <a class="botao" href="#">  (href vazio ou "#")
        testes/exemplo/falha.html:44  <a href="">  (href vazio ou "#")
FALHA   5. Celular: em 390 px, sem largura fixa que force rolagem lateral (leitura estática)
        testes/exemplo/falha.html:27  min-width: 640px  (largura fixa acima de 390 px: rolagem lateral no celular)

Resultado: FALHA, 0 de 5 passaram (19 problemas)
$ echo $?
1
```

Código 1 faz o job do CI falhar. O Stylelint, com a configuração desta pasta, aponta 6 erros no `falha.html` (o gradiente, as duas `rgba()`, o `backdrop-filter`, o `#fff` e o raio 999px) e nenhum no `passa.html`.

Sem as opções, como no comando do Prompt 3b (`node check-ds.mjs`, que lê `index.html` e `tokens.json` da pasta), Fontes e Textos saem PULADO e o script diz o que passar.

O que nenhum teste daqui pega: card dentro de card, emoji, ícone em círculo, número inventado, estados de hover e foco. Para esses, a revisão da skill e o [`anti-slop.md`](anti-slop.md).
