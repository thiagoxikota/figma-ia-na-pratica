// Testes do check-ds.mjs. Rode: node --test testes/check-ds.test.mjs (Node 18+, sem dependências)
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'check-ds.mjs');

function rodar({ corpo = '<p>Oi</p>', css = 'p { margin: 0 }', textos = 'Oi' }) {
  const pasta = mkdtempSync(join(tmpdir(), 'check-ds-'));
  try {
    writeFileSync(join(pasta, 'index.html'),
      `<html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body>${corpo}</body></html>`);
    writeFileSync(join(pasta, 'tokens.json'), '{"color/a": "#000000"}');
    writeFileSync(join(pasta, 'textos.txt'), textos);
    const r = spawnSync(process.execPath, [SCRIPT, 'index.html', 'tokens.json', '--fontes', 'Inter', '--textos', 'textos.txt'],
      { cwd: pasta, encoding: 'utf8' });
    return { codigo: r.status, saida: r.stdout + r.stderr };
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
}
const passa = (caso) => { const r = rodar(caso); assert.equal(r.codigo, 0, r.saida); };
const falha = (caso, re) => { const r = rodar(caso); assert.equal(r.codigo, 1, r.saida); assert.match(r.saida, re); };

test('texto do frame repetido na página falha', () => {
  falha({ corpo: '<h1>Comece agora</h1><p>Comece agora</p>', textos: 'Comece agora' }, /repetido: 2 vezes na página, 1 vez no frame/);
});
test('pedaço de um texto, repetido solto, falha', () => {
  falha({ corpo: '<h1>Design com <b>IA</b></h1><p>IA</p>', textos: 'Design com IA' }, /"IA"  \(repetido/);
});
test('texto que o frame repete passa, e falha se a página só tem um', () => {
  passa({ corpo: '<a href="https://a.com">Ver</a><a href="https://b.com">Ver</a>', textos: 'Ver\nVer' });
  falha({ corpo: '<a href="https://a.com">Ver</a>', textos: 'Ver\nVer' }, /2 vezes no frame, 1 vez na página/);
});
test('texto quebrado em tags e palavra comum a dois textos passam', () => {
  passa({ corpo: '<h1>Design com <b>IA</b></h1><p>IA na prática</p>', textos: 'Design com IA\nIA na prática' });
});

const regra = (media, decl = 'width: 800px') => ({ css: `${media} { p { ${decl} } }` });
for (const media of [
  '@media (max-width: 1200px)', '@media (min-width: 320px)', '@media (min-width: 20em)', '@media screen and (max-width: 48rem)',
  '@media (width <= 900px)', '@media (300px <= width <= 900px)', '@media (min-width: 900px), (max-width: 600px)', '@media (hover: hover)',
  '@media not print', '@media not all and (min-width: 900px)',
]) {
  test(`vale em 390 px, largura fixa falha: ${media}`, () => {
    falha(regra(media), /largura fixa acima de 390 px/);
    falha(regra(media, 'min-width: 500px'), /min-width: 500px/);
  });
}
for (const media of [
  '@media (min-width: 768px)', '@media (min-width: 48em)', '@media (max-width: 380px)', '@media (width >= 900px)',
  '@media (600px <= width <= 900px)', '@media (min-width: 600px) and (max-width: 900px)', '@media print',
]) {
  test(`não vale em 390 px, largura fixa passa: ${media}`, () => passa(regra(media)));
}
test('@media aninhado: basta um não valer', () => {
  passa({ css: '@media (max-width: 1200px) { @media (min-width: 768px) { p { width: 800px } } }' });
});
