// stylelint.config.mjs: cor literal só onde os tokens moram, e as proibições do DESIGN.md viram erro.
//
// Instale no projeto:  npm install --save-dev stylelint postcss-html
//                      (veja no npm a versão de Node que cada pacote exige; o check-ds.mjs roda no Node 18+)
// Rode:                npx stylelint "index.html" "src/**/*.css"
//
// Onde a cor literal pode aparecer:
//   - num arquivo só de tokens, tokens.css, com o :root e as variáveis (--color-text: #1f1c1a;);
//   - no :root do <style> de um index.html de arquivo único, como o do workshop.
// Em qualquer outro .css, hex é erro em qualquer lugar, inclusive num :root. Tem o :root em outro
// arquivo? Acrescente o nome dele no primeiro override lá embaixo.
//
// As regras:
//   1. declaration-property-value-disallowed-list: propriedade de cor (color, background, border,
//      box-shadow, fill...) só aceita var(--token). Vale em CSS e no HTML. Também proíbe gradiente
//      em fundo e raio de pílula (999px), dois sinais de AI slop.
//   2. color-no-hex: proíbe hex em qualquer lugar, menos em tokens.css e no HTML (onde o :root divide
//      o arquivo com o resto e a regra 1 já cobre).
//   3. color-named: proíbe cor por nome (red, white).
//   4. property-disallowed-list: proíbe backdrop-filter (o efeito de vidro).
//
// O que o Stylelint não pega: variável com cor literal declarada fora do :root (.card { --x: #fff })
// e variável com nome que não existe nos tokens. O check-ds.mjs pega os dois.

const PROPRIEDADES_DE_COR =
  '/^(color|background(-color|-image)?|border(-(top|right|bottom|left|block|inline))?(-color)?|outline(-color)?|box-shadow|text-shadow|text-decoration(-color)?|column-rule(-color)?|caret-color|accent-color|fill|stroke)$/';

const COR_LITERAL = [
  '/(?<![\\w/.("\'-])#[0-9a-fA-F]{3,8}\\b/', // não pega #id dentro de url()
  '/\\b(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\\(/i',
];

/** @type {import('stylelint').Config} */
export default {
  rules: {
    'color-no-hex': true,
    'color-named': 'never',
    'property-disallowed-list': ['backdrop-filter'],
    'declaration-property-value-disallowed-list': {
      [PROPRIEDADES_DE_COR]: COR_LITERAL,
      '/^background(-image)?$/': ['/gradient\\(/i'],
      '/^border(-.*)?-radius$/': ['/^9{3,}px$/'],
    },
  },
  overrides: [
    {
      files: ['**/tokens.css'],
      rules: { 'color-no-hex': null, 'color-named': null },
    },
    {
      files: ['**/*.html'],
      customSyntax: 'postcss-html',
      rules: { 'color-no-hex': null },
    },
  ],
};
