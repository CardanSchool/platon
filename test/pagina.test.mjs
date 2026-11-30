// La página publicada es la que sale de src/, no llama a nada de fuera y pinta lo que llega como texto.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');

test('docs/index.html está al día con src/ (si falla: npm run build)', () => {
  assert.equal(rd('docs', 'index.html'), buildPage());
});

test('la página no carga nada de fuera: solo enlaza a la escuela y al repo', () => {
  const html = buildPage();
  assert.ok(!/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\s*\(/.test(html), 'sin llamadas de red');
  assert.ok(!/<(script|link|img|iframe)[^>]+(src|href)="https?:/i.test(html.replace(/<link rel="canonical"[^>]*>/, '')), 'nada se carga desde fuera');
  assert.ok(!/url\(\s*["']?https?:/i.test(html), 'el CSS no carga nada de fuera');
  // Además de la escuela y del repo: la otra herramienta abierta y el vocabulario de los datos estructurados (no se carga).
  const permitidas = [L.PAGINA, L.REPO, L.WEB, L.BUILDER_RECAP, 'https://schema.org'];
  for (const u of html.match(/https?:\/\/[^\s"'<>)`]+/g) || []) {
    assert.ok(permitidas.some((p) => u.startsWith(p)) || u.startsWith('https://www.cardanschool.com'), `dirección no prevista: ${u}`);
  }
});

test('lo que llega por el enlace se pinta como texto, nunca como HTML', () => {
  for (const f of ['logica.js', 'tarjeta.js', 'pagina.js']) {
    const js = rd('src', 'app', f);
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/.test(js), `${f} no usa HTML ni evalúa texto`);
  }
});

test('el recorrido: una sección con la prioridad, tres hitos y tres metas que no van a la tarjeta ni se guardan', () => {
  const html = buildPage();
  assert.ok(html.includes('<section id="recorrido" class="bloque" hidden>'));
  for (const i of [1, 2, 3]) {
    assert.ok(html.includes(`id="hito-${i}"`), `falta el hito ${i}`);
    assert.ok(html.includes(`<textarea id="meta-${i}" maxlength="${L.MAX_META}"`), `la meta ${i}, con el mismo límite que la hoja`);
  }
  // Las metas no se dibujan en la tarjeta que se descarga, ni se guardan en el navegador
  assert.doesNotMatch(rd('src', 'app', 'tarjeta.js'), /meta/i, 'la tarjeta solo lleva la prioridad');
  assert.doesNotMatch(rd('src', 'app', 'pagina.js'), /localStorage|sessionStorage|indexedDB|cookie/, 'no se guarda nada');
  assert.ok(html.indexOf('id="tarjeta"') < html.indexOf('id="recorrido"') && html.indexOf('id="recorrido"') < html.indexOf('id="aviso"'));
});

test('la frase de la página es la misma que en AGENTS.md, el README y el aviso', () => {
  for (const f of ['AGENTS.md', 'README.md']) {
    const txt = rd(f);
    assert.ok(txt.includes(L.FRASE_EMPEZAR) && txt.includes(L.FRASE_REVISION), `${f} lleva las dos frases tal cual`);
  }
  assert.ok(buildPage().includes(L.FRASE_EMPEZAR));
  assert.ok(rd('AGENTS.md').includes(L.PAGINA), 'AGENTS.md da la dirección de la página');
});
