// visual.spec.ts: snapshot visual da página em 390 px (celular) e 1440 px (desktop).
// Fotografa só o estado padrão. Hover, foco, erro e vazio pedem teste próprio ou revisão à mão.
//
// Instale no projeto:   npm install --save-dev @playwright/test
//                       npx playwright install chromium
// Primeira vez (gera as imagens de referência):  npx playwright test --update-snapshots
// Depois, em todo PR:                             npx playwright test
//
// A imagem de referência é o gabarito. Confira a primeira contra o frame do Figma antes de
// fazer commit dela. A partir daí, qualquer mudança visual que não foi pedida quebra o teste.
// Gere as referências no mesmo sistema do CI (Linux), porque a fonte renderiza diferente em cada um.
//
// Por padrão abre o index.html da raiz. Para outra página: PAGINA=caminho/arquivo.html npx playwright test

import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const pagina = pathToFileURL(resolve(process.env.PAGINA ?? 'index.html')).href;

const larguras = [
  { nome: 'celular', largura: 390, altura: 844 },
  { nome: 'desktop', largura: 1440, altura: 900 },
];

for (const { nome, largura, altura } of larguras) {
  test.describe(`${nome} (${largura} px)`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: largura, height: altura });
      await page.goto(pagina, { waitUntil: 'networkidle' }); // espera o Google Fonts baixar
      await page.evaluate(() => document.fonts.ready);
    });

    test('bate com a referência', async ({ page }) => {
      await expect(page).toHaveScreenshot(`hero-${largura}.png`, {
        fullPage: true,
        animations: 'disabled',
        maxDiffPixelRatio: 0.01,
      });
    });

    test('sem rolagem lateral', async ({ page }) => {
      const larguraDoConteudo = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(larguraDoConteudo).toBeLessThanOrEqual(largura);
    });
  });
}
