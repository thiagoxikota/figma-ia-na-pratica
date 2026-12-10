// stylelint.config.mjs: cor literal só onde os tokens moram.
//
// Instale no projeto:  npm install --save-dev stylelint postcss-html
// Rode:                npx stylelint "**/*.{css,html}"
//
// A regra geral: propriedade comum (color, background, border, box-shadow...) só aceita var(--token).
// Cor literal (hex, rgb, hsl, oklch...) só pode aparecer na declaração de uma variável CSS, como
// --color-text: #1f1c1a; dentro do :root.
//
// Duas regras fazem isso:
//   1. declaration-property-value-disallowed-list: proíbe cor literal em toda propriedade que não
//      começa com "--". Funciona em CSS e no <style> do HTML, com o :root no mesmo arquivo.
//   2. color-no-hex: proíbe hex em qualquer lugar, inclusive no :root. Por isso ela fica desligada
//      no arquivo de tokens (tokens.css) e no HTML, onde o :root divide o arquivo com o resto.
//
// O que o Stylelint não pega: uma variável com cor literal declarada fora do :root
// (.card { --x: #fff }). O check-ds.mjs pega esse caso.

const COR_LITERAL = [
  '/#[0-9a-fA-F]{3,8}\\b/',
  '/\\b(rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch)\\(/i',
];

/** @type {import('stylelint').Config} */
export default {
  rules: {
    'color-no-hex': true,
    'color-named': 'never',
    'declaration-property-value-disallowed-list': {
      '/^(?!--)/': COR_LITERAL,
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
