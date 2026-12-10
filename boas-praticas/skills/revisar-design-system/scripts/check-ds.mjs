#!/usr/bin/env node
// check-ds.mjs: confere um index.html contra os tokens do design system.
//
// Uso:   node check-ds.mjs [index.html] [tokens.json]
// Sai com código 0 quando tudo passa e 1 quando algo falha. Sem dependências (Node 18+).
//
// Quatro verificações:
//   1. cores      nenhuma cor literal (hex, rgb, hsl, oklch...) fora do :root;
//                 dentro do :root, só valores que existem no tokens.json
//   2. fontes     font-family só com as famílias dos tokens (mais as genéricas: sans-serif, system-ui...)
//   3. links      todo <a> com href real: nada de href ausente, vazio, "#" ou "javascript:"
//   4. variáveis  todo var(--x) usado precisa estar declarado em algum lugar do CSS
//
// tokens.json aceita três formatos:
//   a) { "variables": [ { "name": "color/brand-primary", "type": "COLOR", "value": "#c8352b" } ] }
//   b) { "color/brand-primary": "#c8352b", "font/heading": "Sora" }
//   c) DTCG aninhado: { "color": { "brand-primary": { "$type": "color", "$value": "#c8352b" } } }
// Fontes vêm de tokens com "font" no nome (ou $type fontFamily) e valor em texto.

import { readFileSync } from 'node:fs';

const [arqHtml = 'index.html', arqTokens = 'tokens.json'] = process.argv.slice(2);

function ler(caminho) {
  try {
    return readFileSync(caminho, 'utf8');
  } catch {
    console.error(`Não achei o arquivo: ${caminho}`);
    console.error('Uso: node check-ds.mjs [index.html] [tokens.json]');
    process.exit(2);
  }
}

const html = ler(arqHtml);
let tokensBrutos;
try {
  tokensBrutos = JSON.parse(ler(arqTokens));
} catch (e) {
  console.error(`tokens.json inválido: ${e.message}`);
  process.exit(2);
}

// ---------- tokens ----------

function achatar(obj, prefixo = '', saida = []) {
  if (Array.isArray(obj?.variables)) {
    for (const v of obj.variables) saida.push({ name: String(v.name), type: v.type, value: v.value });
    return saida;
  }
  for (const [chave, valor] of Object.entries(obj ?? {})) {
    if (chave.startsWith('$')) continue;
    const nome = prefixo ? `${prefixo}/${chave}` : chave;
    if (valor && typeof valor === 'object' && '$value' in valor) {
      saida.push({ name: nome, type: valor.$type, value: valor.$value });
    } else if (valor && typeof valor === 'object') {
      achatar(valor, nome, saida);
    } else {
      saida.push({ name: nome, type: undefined, value: valor });
    }
  }
  return saida;
}

const tokens = achatar(tokensBrutos);

function normalizarCor(txt) {
  const s = String(txt).trim().toLowerCase().replace(/\s*([(),/])\s*/g, '$1').replace(/\s+/g, ' ');
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (h.length === 8 && h.endsWith('ff')) h = h.slice(0, 6);
    return '#' + h;
  }
  m = s.match(/^rgba?\((\d+)[, ](\d+)[, ](\d+)(?:[,/]([\d.]+%?))?\)$/);
  if (m) {
    const alfa = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    const hex = '#' + [m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('');
    return alfa === 1 ? hex : `${hex}@${alfa}`;
  }
  return s;
}

const RE_COR_EXATA = /^(#[0-9a-f]{3,8}|(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(.*\))$/i;
const coresDosTokens = new Set(
  tokens
    .filter((t) => typeof t.value === 'string' && (RE_COR_EXATA.test(t.value.trim()) || /color/i.test(t.type ?? '')))
    .map((t) => normalizarCor(t.value)),
);

const GENERICAS = [
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif',
  'ui-monospace', 'ui-rounded', 'math', 'emoji', 'fangsong', '-apple-system', 'blinkmacsystemfont',
  'inherit', 'initial', 'unset', 'revert', 'revert-layer',
];
const fontesDosTokens = tokens
  .filter((t) => typeof t.value === 'string' && (/font/i.test(t.name) || /fontfamily/i.test(t.type ?? '')))
  .flatMap((t) => t.value.split(','))
  .map((f) => f.trim().replace(/^["']|["']$/g, ''))
  .filter((f) => f && !GENERICAS.includes(f.toLowerCase()));
const fontesPermitidas = new Set([...fontesDosTokens.map((f) => f.toLowerCase()), ...GENERICAS]);

// ---------- utilidades de posição ----------

const inicioDeLinha = [0];
for (let i = 0; i < html.length; i++) if (html[i] === '\n') inicioDeLinha.push(i + 1);
function linhaDe(pos) {
  let lo = 0;
  let hi = inicioDeLinha.length - 1;
  while (lo < hi) {
    const meio = (lo + hi + 1) >> 1;
    if (inicioDeLinha[meio] <= pos) lo = meio;
    else hi = meio - 1;
  }
  return lo + 1;
}

// Troca comentários por espaços do mesmo tamanho, para as posições continuarem certas.
const apagar = (txt, re) => txt.replace(re, (m) => m.replace(/[^\n]/g, ' '));
const semComentarioHtml = apagar(html, /<!--[\s\S]*?-->/g);

// ---------- coleta das declarações CSS ----------
// Cada declaração: { prop, valor, pos (no html), noRoot }

const declaracoes = [];
const RE_DECL = /([-\w]+)\s*:\s*([^;{}]+?)\s*(?=;|}|$)/g;

function trechosRoot(css) {
  const faixas = [];
  const re = /(^|[},\s])(:root|html)\s*\{/g;
  let m;
  while ((m = re.exec(css))) {
    const abre = m.index + m[0].length - 1;
    let nivel = 0;
    for (let i = abre; i < css.length; i++) {
      if (css[i] === '{') nivel++;
      else if (css[i] === '}' && --nivel === 0) {
        faixas.push([abre, i]);
        break;
      }
    }
  }
  return faixas;
}

function lerCss(css, base, estiloInline = false) {
  const limpo = apagar(css, /\/\*[\s\S]*?\*\//g);
  const roots = estiloInline ? [] : trechosRoot(limpo);
  let m;
  RE_DECL.lastIndex = 0;
  while ((m = RE_DECL.exec(limpo))) {
    // ignora seletores como a:hover { e condições como (max-width: 860px) {
    const depois = limpo.slice(m.index + m[0].length).trimStart()[0];
    if (depois === '{') continue;
    const pos = m.index;
    declaracoes.push({
      prop: m[1].toLowerCase(),
      valor: m[2],
      pos: base + pos,
      noRoot: roots.some(([a, b]) => pos > a && pos < b),
    });
  }
}

for (const m of semComentarioHtml.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
  lerCss(m[1], m.index + m[0].indexOf('>') + 1);
}
for (const m of semComentarioHtml.matchAll(/\sstyle\s*=\s*(["'])([\s\S]*?)\1/gi)) {
  lerCss(m[2], m.index + m[0].indexOf(m[1]) + 1, true);
}

// Atributos de cor no HTML (fill, stroke, color, bgcolor) também contam como cor solta.
const atributosDeCor = [];
for (const m of semComentarioHtml.matchAll(/\s(fill|stroke|color|bgcolor)\s*=\s*(["'])([^"']*)\2/gi)) {
  atributosDeCor.push({ attr: m[1], valor: m[3], pos: m.index + 1 });
}

// ---------- verificações ----------

const resultados = [];
function registrar(nome, descricao, falhas) {
  resultados.push({ nome, descricao, falhas });
}
const linha = (pos) => `linha ${linhaDe(pos)}`;

// 1. cores
{
  const RE_COR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\([^)]*\)/g;
  const falhas = [];
  for (const d of declaracoes) {
    for (const cor of d.valor.match(RE_COR) ?? []) {
      if (!d.noRoot) {
        falhas.push(`${linha(d.pos)}: ${d.prop}: ${d.valor}  (cor solta ${cor} fora do :root; use var(--token))`);
      } else if (!coresDosTokens.has(normalizarCor(cor))) {
        falhas.push(`${linha(d.pos)}: ${d.prop}: ${d.valor}  (no :root, mas ${cor} não existe no ${arqTokens})`);
      }
    }
  }
  for (const a of atributosDeCor) {
    if (RE_COR.test(a.valor)) falhas.push(`${linha(a.pos)}: ${a.attr}="${a.valor}"  (cor solta em atributo HTML)`);
    RE_COR.lastIndex = 0;
  }
  registrar('cores', 'nenhuma cor literal fora do :root, e o :root só com valores dos tokens', falhas);
}

// 2. fontes
{
  const falhas = [];
  const familias = (valor) =>
    valor.split(',').map((f) => f.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  for (const d of declaracoes) {
    let valor = null;
    if (d.prop === 'font-family') valor = d.valor;
    else if (d.prop === 'font') {
      const m = d.valor.match(/[\d.]+(?:px|rem|em|%|pt|vw|vh)(?:\s*\/\s*\S+)?\s+(.+)$/);
      if (m) valor = m[1];
    } else if (d.prop.startsWith('--') && /font/.test(d.prop) && !/size|weight|height|spacing/.test(d.prop)) {
      valor = d.valor;
    }
    if (!valor || /var\(/.test(valor)) continue;
    for (const f of familias(valor)) {
      if (!fontesPermitidas.has(f.toLowerCase())) {
        falhas.push(`${linha(d.pos)}: ${d.prop}: ${d.valor}  ("${f}" não está nos tokens)`);
      }
    }
  }
  const lista = fontesDosTokens.length ? [...new Set(fontesDosTokens)].join(', ') : 'nenhuma fonte nos tokens';
  registrar('fontes', `font-family só com: ${lista} (mais as genéricas)`, falhas);
}

// 3. links
{
  const falhas = [];
  for (const m of semComentarioHtml.matchAll(/<a\b[^>]*>/gi)) {
    const tag = m[0];
    const href = tag.match(/\shref\s*=\s*(["'])(.*?)\1/i) ?? tag.match(/\shref\s*=\s*([^\s>]+)/i);
    const valor = href ? (href[2] ?? href[1]).trim() : null;
    if (valor === null) falhas.push(`${linha(m.index)}: ${tag}  (link sem href)`);
    else if (valor === '' || valor === '#') falhas.push(`${linha(m.index)}: ${tag}  (href vazio ou "#")`);
    else if (/^javascript:/i.test(valor)) falhas.push(`${linha(m.index)}: ${tag}  (href com javascript:)`);
  }
  registrar('links', 'todo <a> com destino real', falhas);
}

// 4. variáveis
{
  const declaradas = new Set(declaracoes.filter((d) => d.prop.startsWith('--')).map((d) => d.prop));
  const falhas = [];
  for (const d of declaracoes) {
    for (const m of d.valor.matchAll(/var\(\s*(--[-\w]+)/g)) {
      if (!declaradas.has(m[1].toLowerCase())) {
        falhas.push(`${linha(d.pos)}: ${d.prop}: ${d.valor}  (${m[1]} não foi declarada)`);
      }
    }
  }
  registrar('variáveis', 'todo var(--x) usado está declarado', falhas);
}

// ---------- saída ----------

console.log(`check-ds: ${arqHtml} contra ${arqTokens} (${tokens.length} tokens)\n`);
let total = 0;
for (const r of resultados) {
  if (r.falhas.length === 0) {
    console.log(`PASSA  ${r.nome}: ${r.descricao}`);
  } else {
    total += r.falhas.length;
    console.log(`FALHA  ${r.nome}: ${r.descricao}`);
    for (const f of r.falhas) console.log(`       ${f}`);
  }
}
console.log(total === 0 ? '\nResultado: PASSA' : `\nResultado: FALHA (${total} ${total === 1 ? 'problema' : 'problemas'})`);
process.exit(total === 0 ? 0 : 1);
