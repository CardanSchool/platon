// Los textos que ve alguien de fuera: la voz de la marca, de quién es y lo que no se sube.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const publicos = () => {
  const out = {};
  for (const f of ['README.md', 'AGENTS.md', 'SECURITY.md', 'CONTRIBUTING.md', 'LICENSE', 'ejemplo/hoja-de-ruta.md', 'docs/llms.txt']) out[f] = rd(...f.split('/'));
  for (const f of ['logica.js', 'tarjeta.js', 'pagina.js', 'shell.html']) out[`src/app/${f}`] = rd('src', 'app', f);
  return out;
};

// Palabras que la marca no usa (cardan:brand-guide).
const VETADAS = /(?<![\p{L}])(fácil(es|mente)?|facilísim[oa]s?|trucos?|hacks?|secretos?|democratiz\p{L}*|disruptiv[oa]s?|revolucionari[oa]s?|atelier|oficios?)(?![\p{L}])/giu;
test('ningún texto público usa las palabras vetadas por la marca', () => {
  for (const [f, txt] of Object.entries(publicos())) {
    const m = txt.match(VETADAS);
    assert.equal(m, null, `${f}: ${m && [...new Set(m)].join(', ')}`);
  }
});

// Otra marca y un dominio antiguo que no salen en una pieza de la escuela. Codificados para no escribirlos aquí.
const NO_SE_NOMBRAN = ['Y2FyZGFuIGhvdXNl', 'Zm91bmRpbmdwcm9kdWN0ZW5naW5lZXI='].map((b) => Buffer.from(b, 'base64').toString());
test('se ve de quién es: Cardan School y su web, y ninguna otra marca ni dominio antiguo', () => {
  assert.ok(rd('README.md').includes('www.cardanschool.com') && rd('README.md').includes('YOUR AI-NATIVE SCHOOL'));
  assert.ok(rd('src', 'app', 'tarjeta.js').includes('www.cardanschool.com'), 'la tarjeta lleva la web');
  for (const [f, txt] of Object.entries(publicos())) for (const n of NO_SE_NOMBRAN) assert.ok(!txt.toLowerCase().includes(n), `${f}: nombra algo que la marca no nombra`);
});

test('no se vende por precio', () => {
  const VENTA = /descuento|cuenta atrás|plazas limitadas|últimas plazas|€|\bgratis\b|\bprecio/i;
  for (const f of ['README.md', 'ejemplo/hoja-de-ruta.md', 'src/app/shell.html']) assert.ok(!VENTA.test(rd(...f.split('/'))), f);
});

test('las instrucciones protegen los datos de la persona', () => {
  const a = rd('AGENTS.md');
  for (const t of ['sueldo', 'salud', 'fuente por fuente', 'Una pregunta cada vez', '024', 'no te fíes de tu memoria',
    'comprueba solo si existe esa ruta', 'No listes ni recorras sus carpetas', 'sin listar ni recorrer sus carpetas']) assert.ok(a.toLowerCase().includes(t.toLowerCase()), `AGENTS.md: falta «${t}»`);
});

// Quien lo prueba por primera vez no quiere que lo primero sea «¿puedo mirar tu calendario?».
test('al empezar no se ofrece consultar nada: solo al afinar y en la revisión', () => {
  const a = rd('AGENTS.md');
  const i = (t) => { const n = a.indexOf(t); assert.ok(n >= 0, `AGENTS.md: falta «${t}»`); return n; };
  const primer = a.slice(i('### 2.1 Primer mensaje'), i('### 2.2 '));
  assert.ok(primer.includes('«Son tres preguntas, unos cinco minutos»'), 'el primer mensaje dice cuánto se tarda');
  assert.ok(!/conexi[oó]n|consult|calendario|tareas|archivos/i.test(primer), 'el primer mensaje no habla de consultar');
  assert.ok(a.slice(i('### 2.2 '), i('### 2.3 ')).includes('no ofrezcas mirarlos'));
  // De las preguntas a la tarjeta, nada da por hecho que se haya consultado algo
  const antes = a.slice(i('### 2.3 '), i('### 2.7 '));
  assert.ok(!/has consultado|Puedo mirar|\*\*La conexión/.test(antes), 'entre el 2.3 y el 2.6 no hay conexión');
  assert.ok(a.slice(i('### 2.7 '), i('### 2.8 ')).includes('Puedo mirar tu calendario'), 'la conexión se ofrece al afinar');
  assert.ok(a.slice(i('## 3. La revisión del viernes')).includes('**La conexión**, como en el 2.7'));
});

test('lo interno no se sube y la licencia es MIT', () => {
  const ignorados = rd('.gitignore').split('\n').map((l) => l.trim());
  assert.ok(ignorados.includes('CLAUDE.md'), 'CLAUDE.md en .gitignore');
  assert.ok(ignorados.includes('hoja-de-ruta.md') && ignorados.includes('*.ics'), 'las hojas y avisos de quien prueba no se suben');
  assert.equal(JSON.parse(rd('package.json')).license, 'MIT');
  assert.ok(/^MIT License/.test(rd('LICENSE')));
});

test('el repo es el mismo en todas partes', () => {
  for (const f of ['README.md', 'AGENTS.md', 'SECURITY.md', 'CONTRIBUTING.md']) {
    // El único repo ajeno que se enlaza es el de la otra herramienta abierta, y solo en el README.
    const ajenos = f === 'README.md' ? [L.BUILDER_RECAP] : [];
    for (const r of rd(f).match(/github\.com\/[\w.-]+\/[\w.-]+/g) || []) assert.ok([L.REPO, ...ajenos].includes(`https://${r}`), `${f} apunta a otro repo: ${r}`);
  }
  assert.equal(JSON.parse(rd('package.json')).repository.url, `git+${L.REPO}.git`);
});
