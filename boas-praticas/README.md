# Boas práticas: do Figma ao teste

Um repositório de modelos para o agente seguir o seu design system e para o teste barrar o que não segue.

No workshop a gente conectou o Figma ao agente e conferiu o resultado à mão. Aqui está o resto: regra escrita, skill, teste automático e CI.

## Quero X, abro Y

| Quero | Abro |
|---|---|
| Escrever as regras de design para o agente | [`design-md/DESIGN.md`](design-md/DESIGN.md) |
| Fazer o agente ler as regras sozinho e testar antes de dizer pronto | [`agentes/AGENTS.md`](agentes/AGENTS.md) e [`agentes/CLAUDE.md`](agentes/CLAUDE.md) |
| Uma skill que revisa a interface e lista cada falha com a linha | [`skills/`](skills/) |
| Um teste que pega cor, fonte, link e variável fora do padrão | [`testes/check-ds.mjs`](testes/check-ds.mjs) |
| Proibir cor literal no CSS | [`testes/stylelint.config.mjs`](testes/stylelint.config.mjs) |
| Snapshot visual em 390 e 1440 px | [`testes/visual.spec.ts`](testes/visual.spec.ts) |
| Rodar tudo em cada pull request | [`ci/github-actions.yml`](ci/github-actions.yml) |
| Reconhecer AI slop e saber o que fazer no lugar | [`anti-slop.md`](anti-slop.md) |
| Tokens, nomes, estados e acessibilidade | [`design-system.md`](design-system.md) |
| Entender como as peças se ligam | [`harness.md`](harness.md) |
| Links para ir mais fundo | [`referencias.md`](referencias.md) |

## Num projeto real, em 10 minutos

1. **Regras.** Copie `design-md/DESIGN.md` e `agentes/AGENTS.md` para a raiz do projeto (e `agentes/CLAUDE.md`, se usa Claude Code). Troque os tokens do DESIGN.md pelos do seu Figma.
2. **Tokens e teste.** Exporte as variáveis do Figma para `tokens.json` (formato em `testes/tokens.example.json`), copie `testes/check-ds.mjs` para `scripts/` e rode `node scripts/check-ds.mjs index.html tokens.json`.
3. **CI.** Copie `testes/stylelint.config.mjs` para a raiz e `ci/github-actions.yml` para `.github/workflows/design-system.yml`. Abra um pull request e veja o check rodar.

Precisa de Node 18 ou mais novo. O `check-ds.mjs` não tem dependências.

## O teste, rodando de verdade

Os dois arquivos de `testes/exemplo/` são a mesma hero. Um segue os tokens; o outro é o que sai de um pedido de uma linha, sem regra.

```
$ node testes/check-ds.mjs testes/exemplo/passa.html testes/tokens.example.json
check-ds: testes/exemplo/passa.html contra testes/tokens.example.json (11 tokens)

PASSA  cores: nenhuma cor literal fora do :root, e o :root só com valores dos tokens
PASSA  fontes: font-family só com: Sora, Inter (mais as genéricas)
PASSA  links: todo <a> com destino real
PASSA  variáveis: todo var(--x) usado está declarado

Resultado: PASSA
$ echo $?
0
```

```
$ node testes/check-ds.mjs testes/exemplo/falha.html testes/tokens.example.json
check-ds: testes/exemplo/falha.html contra testes/tokens.example.json (11 tokens)

FALHA  cores: nenhuma cor literal fora do :root, e o :root só com valores dos tokens
       linha 13: --color-accent: #7c3aed  (no :root, mas #7c3aed não existe no testes/tokens.example.json)
       linha 17: background: linear-gradient(135deg, #7c3aed 0%, #db2777 100%)  (cor solta #7c3aed fora do :root; use var(--token))
       linha 17: background: linear-gradient(135deg, #7c3aed 0%, #db2777 100%)  (cor solta #db2777 fora do :root; use var(--token))
       linha 23: background: rgba(255, 255, 255, 0.12)  (cor solta rgba(255, 255, 255, 0.12) fora do :root; use var(--token))
       linha 26: box-shadow: 0 20px 40px rgba(0, 0, 0, 0.25)  (cor solta rgba(0, 0, 0, 0.25) fora do :root; use var(--token))
       linha 31: color: #fff  (cor solta #fff fora do :root; use var(--token))
FALHA  fontes: font-family só com: Sora, Inter (mais as genéricas)
       linha 19: font-family: Poppins, sans-serif  ("Poppins" não está nos tokens)
       linha 28: font-family: "Space Grotesk", sans-serif  ("Space Grotesk" não está nos tokens)
FALHA  links: todo <a> com destino real
       linha 42: <a class="botao" href="#">  (href vazio ou "#")
       linha 43: <a href="">  (href vazio ou "#")
FALHA  variáveis: todo var(--x) usado está declarado
       linha 30: background: var(--color-brand-accent)  (--color-brand-accent não foi declarada)

Resultado: FALHA (11 problemas)
$ echo $?
1
```

Código 1 faz o CI falhar e bloqueia o merge. O Stylelint, com a configuração desta pasta, aponta 4 erros no `falha.html` (o gradiente, as duas `rgba()` e o `#fff`) e nenhum no `passa.html`.

O que o `check-ds.mjs` não pega: cor por nome (`red`), card dentro de card, emoji, texto genérico, número inventado. Para esses, a revisão da skill e o [`anti-slop.md`](anti-slop.md).
