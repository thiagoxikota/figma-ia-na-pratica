# Harness de design

Harness é tudo o que envolve o agente para ele trabalhar: o **contexto** que ele recebe, as **ferramentas** que ele pode usar e o jeito de **executar**.

| Parte | O que é | Neste repositório |
|---|---|---|
| Contexto | O que o agente lê antes do seu pedido | `AGENTS.md` ou `CLAUDE.md` (carregam sozinhos), que apontam para o `DESIGN.md` |
| Ferramentas | O que ele consegue fazer além de escrever texto | Figma por MCP (lê e escreve no arquivo), terminal, skills |
| Execução | Como o trabalho é conferido antes de valer | `check-ds.mjs`, Stylelint, Playwright, CI no pull request |

O DESIGN.md é uma parte. Ele diz como a tela deve ser. Sem teste, a regra é um pedido: o agente pode seguir ou não. Os testes e o CI fecham o loop: a regra vira gabarito, e código que não bate não entra.

## O fluxo

```
  Figma                    agente                    código
  variáveis, frames  --->  lê AGENTS.md         ---> index.html
  (fonte da verdade)  MCP  e DESIGN.md               CSS com var(--token)
        ^                  usa a skill                     |
        |                                                  v
        |                                              teste local
        |                                              check-ds.mjs
        |                                              Stylelint
        |                                                  |
        |                       FALHA: volta ao agente <---+---> PASSA
        |                       com a linha que falhou           |
        |                                                        v
        |                                                  pull request
        |                                                  CI roda os mesmos
        |                                                  testes (snapshot
        |                                                  opcional)
        |                                                        |
        +---- token novo? decide no Figma, exporta de novo <-----+
                                                           merge só com PASSA
```

## Como montar, em ordem

1. **Contexto.** `AGENTS.md` na raiz, com os comandos de teste e a regra "pronto quer dizer testado". `CLAUDE.md` importa o `AGENTS.md`. `DESIGN.md` com tokens, estados e a lista do que é proibido.
2. **Ferramentas.** Conecte o Figma por MCP, para o agente ler o frame em vez de adivinhar por print. Instale a skill `revisar-design-system`.
3. **Execução local.** `check-ds.mjs` e Stylelint rodando no terminal. O agente cola a saída na resposta.
4. **Execução no PR.** O mesmo teste no CI. Ele só bloqueia o merge depois que você marca o job como check obrigatório na regra da branch (Settings > Branches). Snapshot visual quando o layout estabilizar.

## Níveis de autonomia

Decida até onde o agente vai sozinho. Exemplo: no envio de um convite, o que a tela faz enquanto envia?

1. O agente pergunta antes de decidir.
2. O agente decide pelo DESIGN.md e mostra o que decidiu.
3. O agente decide, testa e abre o PR; o CI e uma pessoa aprovam.

Quanto mais o harness cobre (regra escrita mais teste), mais alto o nível que dá para liberar com segurança.
