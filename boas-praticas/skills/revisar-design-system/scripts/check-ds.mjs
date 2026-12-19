#!/usr/bin/env node
// check-ds.mjs: confere uma página contra os tokens do design system.
// Os 5 itens são os do Prompt 3 do workshop: Variáveis, Fontes, Textos, Links, Celular.
//
// Uso:
//   node check-ds.mjs [index.html] [tokens.json] [--fontes Sora,Inter] [--pesos 400,600] [--textos textos.txt]
//
// Sem argumentos, lê index.html e tokens.json da pasta atual (o comando do Prompt 3b).
// Aceita também um arquivo .css no lugar do HTML. Folhas locais em <link rel="stylesheet"> são lidas.
// Sai com 0 quando nada falha, 1 quando algo falha e 2 quando falta arquivo. Sem dependências (Node 18+).
//
//   1. Variáveis  nenhuma cor literal (hex, rgb, hsl, oklch, color-mix...) fora do :root;
//                 no :root, cada variável de cor tem o nome e o valor de um token;
//                 todo var(--x) sem fallback aponta para uma variável declarada
//   2. Fontes     font-family só com as famílias permitidas (tokens com "font" no nome ou --fontes);
//                 com --pesos, font-weight só com esses pesos. Tamanho não é conferido (ver README)
//   3. Textos     com --textos (um texto do frame por linha), cada texto do frame está na página
//                 o mesmo número de vezes e a página não tem texto que não está no frame
//   4. Links      todo <a> com destino real: sem href vazio, "#" solto, javascript: ou texto de modelo
//   5. Celular    leitura estática do CSS: meta viewport e nenhuma largura fixa acima de 390 px
//                 nas regras que valem em 390 px (as de @media que não valem ali ficam de fora). A prova completa é o visual.spec.ts (scrollWidth em 390 px)
//
// tokens.json aceita:
//   a) o que o Figma exporta: { "variables": [ { "name": "color/brand-primary", "type": "COLOR", "value": "#c8352b" } ] }
//   b) mapa simples: { "color/brand-primary": "#c8352b" }
//   c) DTCG: { "color": { "brand-primary": { "$type": "color", "$value": "#c8352b" } } },
//      com aliases ("{color.red.600}") e cor em objeto ({ "colorSpace": "srgb", "components": [...] })
// Nome do token vira variável CSS assim: color/brand-primary -> --color-brand-primary (ou --brand-primary).

import { readFileSync, existsSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';

// ---------- argumentos ----------

const args = process.argv.slice(2);
const opcoes = {};
const posicionais = [];
for (let i = 0; i < args.length; i++) {
  if (args[i].startsWith('--')) opcoes[args[i].slice(2)] = args[++i] ?? '';
  else posicionais.push(args[i]);
}
const [arqPagina = 'index.html', arqTokens = 'tokens.json'] = posicionais;
const lista = (txt) => (txt ? txt.split(',').map((s) => s.trim()).filter(Boolean) : []);

function ler(caminho) {
  try {
    return readFileSync(caminho, 'utf8');
  } catch {
    console.error(`Não achei o arquivo: ${caminho}`);
    console.error('Uso: node check-ds.mjs [index.html] [tokens.json] [--fontes Sora,Inter] [--pesos 400,600] [--textos textos.txt]');
    process.exit(2);
  }
}

let tokensBrutos;
try {
  tokensBrutos = JSON.parse(ler(arqTokens));
} catch (e) {
  console.error(`tokens.json inválido: ${e.message}`);
  process.exit(2);
}
const pagina = ler(arqPagina);
const ehCss = /\.css$/i.test(arqPagina);

// ---------- tokens ----------

function achatar(obj, prefixo = '', saida = []) {
  if (Array.isArray(obj?.variables)) {
    for (const v of obj.variables) saida.push({ name: String(v.name), type: v.type, value: v.value });
    return saida;
  }
  for (const [chave, valor] of Object.entries(obj ?? {})) {
    if (chave.startsWith('$')) continue;
    const nome = prefixo ? `${prefixo}/${chave}` : chave;
    if (valor && typeof valor === 'object' && '$value' in valor) saida.push({ name: nome, type: valor.$type, value: valor.$value });
    else if (valor && typeof valor === 'object' && !Array.isArray(valor)) achatar(valor, nome, saida);
    else saida.push({ name: nome, type: undefined, value: valor });
  }
  return saida;
}

const tokens = achatar(tokensBrutos);
const porNome = new Map(tokens.map((t) => [t.name.replace(/\./g, '/'), t]));

function resolverAlias(valor, profundidade = 0) {
  if (typeof valor !== 'string' || profundidade > 10) return valor;
  const m = valor.trim().match(/^\{([^}]+)\}$/);
  if (!m) return valor;
  const alvo = porNome.get(m[1].replace(/\./g, '/'));
  return alvo ? resolverAlias(alvo.value, profundidade + 1) : valor;
}

const dois = (n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');

function corDeObjeto(v) {
  if (v && typeof v === 'object') {
    if (typeof v.hex === 'string' && (v.alpha === undefined || v.alpha === 1)) return v.hex;
    if ((v.colorSpace ?? 'srgb') === 'srgb' && Array.isArray(v.components)) {
      const a = v.alpha ?? 1;
      return '#' + v.components.map((c) => dois(c * 255)).join('') + (a === 1 ? '' : dois(a * 255));
    }
    if ('r' in v && 'g' in v && 'b' in v) {
      const a = v.a ?? 1;
      return '#' + [v.r, v.g, v.b].map((c) => dois(c * 255)).join('') + (a === 1 ? '' : dois(a * 255));
    }
  }
  return v;
}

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
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return '#' + [m[1], m[2], m[3]].map((n) => dois(Number(n))).join('') + (a === 1 ? '' : dois(a * 255));
  }
  return s;
}

const RE_COR_EXATA = /^(#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})|(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(.*\))$/i;
const corDoToken = new Map(); // --nome-css -> cor normalizada
for (const t of tokens) {
  const valor = corDeObjeto(resolverAlias(t.value));
  if (typeof valor !== 'string') continue;
  if (!(RE_COR_EXATA.test(valor.trim()) || /color/i.test(t.type ?? ''))) continue;
  const partes = t.name.replace(/\./g, '/').split('/').map((p) => p.trim().toLowerCase().replace(/\s+/g, '-'));
  const cor = normalizarCor(valor);
  corDoToken.set('--' + partes.join('-'), cor);
  if (partes.length > 1) corDoToken.set('--' + partes.slice(1).join('-'), cor);
}

const GENERICAS = [
  'serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui', 'ui-serif', 'ui-sans-serif',
  'ui-monospace', 'ui-rounded', 'math', 'emoji', 'fangsong', '-apple-system', 'blinkmacsystemfont',
  'inherit', 'initial', 'unset', 'revert', 'revert-layer',
];
const tirarAspas = (f) => f.trim().replace(/^["']|["']$/g, '');
const fontesDosTokens = tokens
  .map((t) => ({ ...t, value: resolverAlias(t.value) }))
  .filter((t) => typeof t.value === 'string' && (/font/i.test(t.name) || /fontfamily/i.test(t.type ?? '')) && !/size|weight|height|spacing/i.test(t.name))
  .flatMap((t) => t.value.split(','));
const fontesPermitidas = [...new Set([...fontesDosTokens, ...lista(opcoes.fontes)].map(tirarAspas))].filter(
  (f) => f && !GENERICAS.includes(f.toLowerCase()),
);
const fontesOk = new Set([...fontesPermitidas.map((f) => f.toLowerCase()), ...GENERICAS]);
const pesosPermitidos = lista(opcoes.pesos);

// ---------- fontes de CSS ----------

const apagar = (txt, re) => txt.replace(re, (m) => m.replace(/[^\n]/g, ' '));

function indiceDeLinhas(texto) {
  const inicios = [0];
  for (let i = 0; i < texto.length; i++) if (texto[i] === '\n') inicios.push(i + 1);
  return (pos) => {
    let lo = 0;
    let hi = inicios.length - 1;
    while (lo < hi) {
      const meio = (lo + hi + 1) >> 1;
      if (inicios[meio] <= pos) lo = meio;
      else hi = meio - 1;
    }
    return lo + 1;
  };
}

const linhaDaPagina = indiceDeLinhas(pagina);
const htmlLimpo = ehCss ? '' : apagar(pagina, /<!--[\s\S]*?-->/g);
const declaracoes = []; // { prop, valor, valorSemTexto, onde, noRoot, emRoot, medias }
const RE_DECL = /([-\w]+)\s*:\s*([^;{}]+?)\s*(?=;|}|$)/g;

// Troca strings e url(...) por espaços: cor dentro de texto ou endereço não conta.
const semTextos = (v) => apagar(apagar(v, /url\([^)]*\)/gi), /"[^"]*"|'[^']*'/g);

function blocos(css, reAbertura) {
  const faixas = [];
  let m;
  reAbertura.lastIndex = 0;
  while ((m = reAbertura.exec(css))) {
    const abre = m.index + m[0].length - 1;
    let nivel = 0;
    for (let i = abre; i < css.length; i++) {
      if (css[i] === '{') nivel++;
      else if (css[i] === '}' && --nivel === 0) {
        faixas.push({ abre, fecha: i, texto: m[0] });
        break;
      }
    }
  }
  return faixas;
}

function nivelEm(css, pos, abre) {
  let nivel = 0;
  for (let i = abre; i < pos; i++) {
    if (css[i] === '{') nivel++;
    else if (css[i] === '}') nivel--;
  }
  return nivel;
}

function lerCss(css, base, linhaDe, arquivo, inline = false) {
  const limpo = apagar(css, /\/\*[\s\S]*?\*\//g);
  const roots = inline ? [] : blocos(limpo, /(?:^|[},;\s])(?::root|html)\s*\{/g);
  const medias = inline ? [] : blocos(limpo, /@media[^{]*\{/g);
  let m;
  RE_DECL.lastIndex = 0;
  while ((m = RE_DECL.exec(limpo))) {
    if (limpo.slice(m.index + m[0].length).trimStart()[0] === '{') continue; // seletor ou condição
    const pos = m.index;
    const root = roots.find((r) => pos > r.abre && pos < r.fecha);
    declaracoes.push({
      prop: m[1].startsWith('--') ? m[1] : m[1].toLowerCase(),
      valor: m[2],
      valorSemTexto: semTextos(m[2]),
      onde: `${arquivo}:${linhaDe(base + pos)}`,
      emRoot: Boolean(root),
      noRoot: Boolean(root) && nivelEm(limpo, pos, root.abre) === 1, // direto no :root, não aninhado
      medias: medias.filter((r) => pos > r.abre && pos < r.fecha).map((r) => r.texto),
    });
  }
}

const nomePagina = relative(process.cwd(), resolve(arqPagina)) || arqPagina;
let fontesDeCss = 0;
if (ehCss) {
  lerCss(pagina, 0, linhaDaPagina, nomePagina);
  fontesDeCss++;
} else {
  for (const m of htmlLimpo.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    lerCss(m[1], m.index + m[0].indexOf('>') + 1, linhaDaPagina, nomePagina);
    fontesDeCss++;
  }
  for (const m of htmlLimpo.matchAll(/<[a-z][^>]*?\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/gi)) {
    const valor = m[1] ?? m[2] ?? m[3];
    lerCss(valor, m.index + m[0].length - valor.length - (m[3] ? 0 : 1), linhaDaPagina, nomePagina, true);
    fontesDeCss++;
  }
  for (const m of htmlLimpo.matchAll(/<link\b[^>]*>/gi)) {
    if (!/rel\s*=\s*["']?stylesheet/i.test(m[0])) continue;
    const href = m[0].match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const alvo = href && (href[1] ?? href[2] ?? href[3]);
    if (!alvo || /^(https?:)?\/\//i.test(alvo)) continue; // folha remota (Google Fonts etc.) não é lida
    const local = resolve(dirname(arqPagina), alvo.replace(/^\//, '').split(/[?#]/)[0]);
    if (!existsSync(local)) continue;
    const css = readFileSync(local, 'utf8');
    lerCss(css, 0, indiceDeLinhas(css), relative(process.cwd(), local));
    fontesDeCss++;
  }
}

// ---------- verificações ----------

const resultados = [];
const registrar = (nome, descricao, falhas, pulado = null) => resultados.push({ nome, descricao, falhas, pulado });

// 1. Variáveis
{
  const RE_COR = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\([^)]*\)/g;
  const falhas = [];
  if (fontesDeCss === 0) falhas.push(`${nomePagina}: nenhum CSS encontrado para conferir`);
  for (const d of declaracoes) {
    for (const cor of d.valorSemTexto.match(RE_COR) ?? []) {
      if (!d.noRoot || !d.prop.startsWith('--')) {
        const onde = d.emRoot ? 'no :root, mas fora de uma variável' : 'fora do :root';
        falhas.push(`${d.onde}  ${d.prop}: ${d.valor}  (cor solta ${cor} ${onde}; use var(--token))`);
      } else if (!corDoToken.has(d.prop)) {
        falhas.push(`${d.onde}  ${d.prop}: ${d.valor}  (${d.prop} não é um token do ${arqTokens})`);
      } else if (corDoToken.get(d.prop) !== normalizarCor(d.valor)) {
        falhas.push(`${d.onde}  ${d.prop}: ${d.valor}  (no ${arqTokens} o valor é ${corDoToken.get(d.prop)})`);
      }
    }
  }
  for (const m of htmlLimpo.matchAll(/\s(fill|stroke|color|bgcolor)\s*=\s*["']?([^"'\s>]*)/gi)) {
    if (RE_COR_EXATA.test(m[2])) falhas.push(`${nomePagina}:${linhaDaPagina(m.index + 1)}  ${m[1]}="${m[2]}"  (cor solta em atributo HTML)`);
  }
  const declaradas = new Set(declaracoes.filter((d) => d.prop.startsWith('--')).map((d) => d.prop));
  for (const d of declaracoes) {
    for (const m of d.valor.matchAll(/var\(\s*(--[-\w]+)\s*(,)?/g)) {
      if (!declaradas.has(m[1]) && !m[2]) falhas.push(`${d.onde}  ${d.prop}: ${d.valor}  (${m[1]} não foi declarada)`);
    }
  }
  registrar('Variáveis', 'toda cor vem de uma variável com nome e valor dos tokens; todo var() existe', falhas);
}

// 2. Fontes
{
  const falhas = [];
  for (const d of declaracoes) {
    let familias = null;
    let peso = null;
    if (d.prop === 'font-family') familias = d.valor;
    else if (d.prop === 'font-weight') peso = d.valor;
    else if (d.prop === 'font') {
      const m = d.valor.match(/^(.*?)[\d.]+(?:px|rem|em|%|pt|vw|vh)(?:\s*\/\s*\S+)?\s+(.+)$/);
      if (m) {
        familias = m[2];
        peso = m[1].match(/\b([1-9]00|bold|normal)\b/)?.[1] ?? null;
      }
    } else if (d.prop.startsWith('--') && /font/i.test(d.prop) && !/size|weight|height|spacing/i.test(d.prop)) {
      familias = d.valor;
    }
    if (familias && fontesPermitidas.length) {
      for (const f of familias.replace(/var\([^)]*\)/g, '').split(',').map(tirarAspas).filter(Boolean)) {
        if (!fontesOk.has(f.toLowerCase())) falhas.push(`${d.onde}  ${d.prop}: ${d.valor}  ("${f}" não está entre as fontes permitidas)`);
      }
    }
    if (peso && pesosPermitidos.length && !/var\(/.test(peso)) {
      const n = { normal: '400', bold: '700' }[peso.trim()] ?? peso.trim();
      if (!pesosPermitidos.includes(n)) falhas.push(`${d.onde}  ${d.prop}: ${d.valor}  (peso ${n} fora de ${pesosPermitidos.join(', ')})`);
    }
  }
  const pesos = pesosPermitidos.length ? `; pesos ${pesosPermitidos.join(', ')}` : '';
  if (!fontesPermitidas.length) {
    registrar('Fontes', 'famílias permitidas', falhas, 'o tokens.json não tem fontes; passe --fontes Sora,Inter');
  } else {
    registrar('Fontes', `só ${fontesPermitidas.join(', ')} (mais as genéricas)${pesos}`, falhas);
  }
}

// 3. Textos
{
  const falhas = [];
  let pulado = null;
  if (!opcoes.textos) pulado = 'precisa dos textos do frame; passe --textos textos.txt';
  else if (ehCss) pulado = 'a entrada é um .css';
  else {
    const norm = (s) => s.replace(/\s+/g, ' ').trim();
    const doFrame = ler(opcoes.textos).split('\n').map(norm).filter(Boolean);
    const decod = (s) =>
      s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
        .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
    const corpo = htmlLimpo.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
    const inicio = corpo ? corpo.index + corpo[0].indexOf('>') + 1 : 0;
    const miolo = apagar(apagar(corpo ? corpo[1] : htmlLimpo, /<script\b[\s\S]*?<\/script>/gi), /<style\b[\s\S]*?<\/style>/gi);
    const nos = [];
    for (const m of miolo.matchAll(/>([^<]+)</g)) {
      const t = norm(decod(m[1]));
      if (t) nos.push({ t, onde: `${nomePagina}:${linhaDaPagina(inicio + m.index + 1)}` });
    }
    const juntar = (lista) => norm(lista.join(' '));
    const quantas = (texto, parte) => texto.split(parte).length - 1;
    const vezes = (n) => `${n} ${n === 1 ? 'vez' : 'vezes'}`;
    const textoDoFrame = juntar(doFrame);
    const textoDaPagina = juntar(nos.map((n) => n.t));
    for (const t of new Set(doFrame)) {
      const tem = quantas(textoDaPagina, t);
      const pede = quantas(textoDoFrame, t);
      if (!tem) falhas.push(`frame: "${t}"  (não está na página)`);
      else if (tem < pede) falhas.push(`frame: "${t}"  (${vezes(pede)} no frame, ${vezes(tem)} na página)`);
    }
    const conhecidos = [];
    for (const n of nos) {
      if (doFrame.some((t) => t.includes(n.t))) conhecidos.push(n);
      else falhas.push(`${n.onde}  "${n.t}"  (não está no frame)`);
    }
    // Texto repetido: conta só entre os conhecidos, para um texto a mais não virar duas falhas.
    const textoConhecido = juntar(conhecidos.map((n) => n.t));
    for (const t of new Set(conhecidos.map((n) => n.t))) {
      const tem = quantas(textoConhecido, t);
      const pede = quantas(textoDoFrame, t);
      const onde = conhecidos.filter((n) => n.t === t).at(-1).onde;
      if (tem > pede) falhas.push(`${onde}  "${t}"  (repetido: ${vezes(tem)} na página, ${vezes(pede)} no frame)`);
    }
  }
  registrar('Textos', 'iguais aos do frame, palavra por palavra, sem texto a mais', falhas, pulado);
}

// 4. Links
{
  const falhas = [];
  const decodificar = (s) =>
    s.replace(/&#(\d+);?/g, (_, n) => String.fromCodePoint(n)).replace(/&#x([0-9a-f]+);?/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
      .replace(/&colon;/gi, ':').replace(/&amp;/gi, '&').replace(/[\u0000- ]/g, '');
  const ids = new Set([...htmlLimpo.matchAll(/\sid\s*=\s*["']?([^"'\s>]+)/gi)].map((m) => m[1]));
  const MODELO = /seu@email\.com|seu-perfil|TROQUE/i;
  for (const m of htmlLimpo.matchAll(/<a\b[^>]*>/gi)) {
    const tag = m[0];
    const onde = `${nomePagina}:${linhaDaPagina(m.index)}`;
    const h = tag.match(/\shref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (!h) { falhas.push(`${onde}  ${tag}  (link sem href)`); continue; }
    const valor = decodificar(h[1] ?? h[2] ?? h[3] ?? '');
    const esquema = valor.match(/^([a-z][a-z0-9+.-]*):/i)?.[1]?.toLowerCase();
    if (valor === '' || valor === '#') falhas.push(`${onde}  ${tag}  (href vazio ou "#")`);
    else if (valor.startsWith('#') && !ids.has(valor.slice(1))) falhas.push(`${onde}  ${tag}  (âncora ${valor} sem elemento com esse id)`);
    else if (esquema && !['http', 'https', 'mailto', 'tel'].includes(esquema)) falhas.push(`${onde}  ${tag}  (esquema ${esquema}: não é destino real)`);
    else if (MODELO.test(valor)) falhas.push(`${onde}  ${tag}  (endereço do modelo, troque pelo seu)`);
  }
  registrar('Links', 'todo botão e link com destino real, sem # vazio', falhas);
}

// 5. Celular

const CELULAR = 390;

// A condição de um @media vale numa tela de 390 px? O que o script não sabe ler conta como "vale":
// na dúvida, a largura fixa é conferida em vez de passar calada.
function valeNoCelular(condicao) {
  const px = (n, unidade) => Number(n) * (unidade === 'px' ? 1 : 16);
  const compara = { '<': (a, b) => a < b, '<=': (a, b) => a <= b, '>': (a, b) => a > b, '>=': (a, b) => a >= b, '=': (a, b) => a === b };
  return condicao.toLowerCase().split(',').some((alternativa) => {
    const q = alternativa.trim();
    if (/\bor\b/.test(q)) return true;
    const nega = /^not\b/.test(q);
    if (!nega && /^(only\s+)?print\b/.test(q)) return false;
    let vale = true;
    let leuTudo = true;
    for (const [, dentro] of q.matchAll(/\(([^()]*)\)/g)) {
      const t = dentro.trim();
      const antigo = t.match(/^(min|max)-width\s*:\s*([\d.]+)(px|em|rem)$/);
      const depois = t.match(/^width\s*(<=|>=|<|>|=)\s*([\d.]+)(px|em|rem)$/);
      const antes = t.match(/^([\d.]+)(px|em|rem)\s*(<=|>=|<|>|=)\s*width(?:\s*(<=|>=|<|>|=)\s*([\d.]+)(px|em|rem))?$/);
      if (antigo) vale &&= compara[antigo[1] === 'min' ? '>=' : '<='](CELULAR, px(antigo[2], antigo[3]));
      else if (depois) vale &&= compara[depois[1]](CELULAR, px(depois[2], depois[3]));
      else if (antes) {
        vale &&= compara[antes[3]](px(antes[1], antes[2]), CELULAR);
        if (antes[4]) vale &&= compara[antes[4]](CELULAR, px(antes[5], antes[6]));
      } else leuTudo = false;
    }
    if (nega) return /^not\s+print\b/.test(q) || !leuTudo || !vale;
    return vale;
  });
}

{
  const falhas = [];
  let pulado = null;
  if (!ehCss && !/<meta[^>]+name\s*=\s*["']?viewport[^>]+width\s*=\s*device-width/i.test(htmlLimpo)) {
    falhas.push(`${nomePagina}  (sem <meta name="viewport" content="width=device-width, initial-scale=1">)`);
  }
  for (const d of declaracoes) {
    if (!d.medias.every((m) => valeNoCelular(m.replace(/^@media/i, '').replace(/\{$/, '')))) continue;
    if (!['width', 'min-width', 'flex-basis'].includes(d.prop)) continue;
    const px = d.valor.match(/^(\d+(?:\.\d+)?)px$/);
    if (px && Number(px[1]) > CELULAR) falhas.push(`${d.onde}  ${d.prop}: ${d.valor}  (largura fixa acima de 390 px: rolagem lateral no celular)`);
  }
  if (ehCss) pulado = null;
  registrar('Celular', 'em 390 px, sem largura fixa que force rolagem lateral (leitura estática)', falhas, pulado);
}

// ---------- saída ----------

console.log(`check-ds: ${nomePagina} contra ${arqTokens} (${tokens.length} tokens)\n`);
let problemas = 0;
let passaram = 0;
resultados.forEach((r, i) => {
  const rotulo = `${i + 1}. ${r.nome}`;
  if (r.falhas.length) {
    problemas += r.falhas.length;
    console.log(`FALHA   ${rotulo}: ${r.descricao}`);
    for (const f of r.falhas) console.log(`        ${f}`);
  } else if (r.pulado) {
    console.log(`PULADO  ${rotulo}: ${r.pulado}`);
  } else {
    passaram++;
    console.log(`PASSA   ${rotulo}: ${r.descricao}`);
  }
});
const pulados = resultados.filter((r) => r.pulado && !r.falhas.length).length;
const resumo = `${passaram} de ${resultados.length} passaram${pulados ? `, ${pulados} pulado${pulados > 1 ? 's' : ''}` : ''}`;
console.log(problemas ? `\nResultado: FALHA, ${resumo} (${problemas} ${problemas === 1 ? 'problema' : 'problemas'})` : `\nResultado: PASSA, ${resumo}`);
process.exit(problemas ? 1 : 0);
