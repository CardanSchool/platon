// Los enlaces que se pulsan hacia la web de la escuela dicen de dónde vienen (utm_source, utm_medium y
// utm_campaign); los identificadores que leen buscadores y redes, no. Y la web nunca va a secas: acaba en inglés.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, jsonLd, llmsTxt, logica as L } from '../src/build.mjs';
import { CREDITO, CREDITO_SIN_ENLACE, leerHoja } from '../src/hoja.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const WEB = /https?:\/\/(?:www\.)?cardanschool\.com[^\s"'<>)\]»`]*/g;
// Un enlace a la web está bien si va a /es o a /adviento y lleva las tres etiquetas, con un medio de los previstos.
function revisar(url, medios, donde) {
  const u = new URL(url);
  assert.equal(u.origin, L.WEB, `${donde}: la web, con https y www: ${url}`);
  assert.ok(/^\/(es|adviento)(\/|$)/.test(u.pathname), `${donde}: la web a secas acaba en inglés; usa /es o /adviento: ${url}`);
  assert.equal(u.searchParams.get('utm_source'), L.UTM_ORIGEN, `${donde}: falta utm_source en ${url}`);
  assert.equal(u.searchParams.get('utm_campaign'), L.UTM_CAMPANA, `${donde}: falta utm_campaign en ${url}`);
  assert.ok(medios.includes(u.searchParams.get('utm_medium')), `${donde}: utm_medium tiene que ser ${medios.join(' o ')} en ${url}`);
}

test('conUtm añade las tres etiquetas, respeta lo que ya lleve la dirección y no admite medios nuevos sin querer', () => {
  assert.equal(L.conUtm('https://www.cardanschool.com/es', 'readme'), 'https://www.cardanschool.com/es?utm_source=platon&utm_medium=readme&utm_campaign=adviento-2026');
  assert.equal(L.conUtm('https://www.cardanschool.com/adviento?x=1#dia-1', 'pagina'), 'https://www.cardanschool.com/adviento?x=1&utm_source=platon&utm_medium=pagina&utm_campaign=adviento-2026#dia-1');
  assert.deepEqual(L.UTM_MEDIOS, ['readme', 'pagina', 'asistente', 'hoja']);
  assert.throws(() => L.conUtm(L.WEB_ES, 'correo'));
  assert.equal(L.WEB_ES, 'https://www.cardanschool.com/es');
});

test('en el README, en AGENTS.md y en la hoja de ejemplo, cada enlace a la web lleva su etiqueta', () => {
  const medios = { 'README.md': ['readme'], 'AGENTS.md': ['asistente', 'hoja'], 'ejemplo/hoja-de-ruta.md': ['hoja'], 'SECURITY.md': ['readme'], 'CONTRIBUTING.md': ['readme'] };
  for (const [f, m] of Object.entries(medios)) for (const u of rd(...f.split('/')).match(WEB) || []) revisar(u, m, f);
  assert.equal((rd('README.md').match(WEB) || []).length, 3, 'el README enlaza la web tres veces: cabecera, créditos y calendario');
  // Lo que escribe el asistente: el crédito de la hoja (medio «hoja») y la línea del último mensaje (medio «asistente»)
  const a = rd('AGENTS.md');
  assert.ok(a.includes(CREDITO) && rd('ejemplo', 'hoja-de-ruta.md').includes(CREDITO), 'el crédito de la hoja, con su enlace');
  assert.equal(CREDITO, `Hecho con Platón · [www.cardanschool.com](${L.conUtm(L.WEB_ES, 'hoja')})`);
  assert.equal(a.split(`[${L.ADVIENTO_VISIBLE}](${L.conUtm(L.ADVIENTO, 'asistente')})`).length - 1, 2, 'la línea del último mensaje, con su enlace en las dos fechas');
});

test('una hoja con el crédito de antes, sin enlace, sigue valiendo', () => {
  const ejemplo = rd('ejemplo', 'hoja-de-ruta.md');
  assert.deepEqual(leerHoja(ejemplo.replace(CREDITO, CREDITO_SIN_ENLACE)).errores, []);
  assert.ok(leerHoja(ejemplo.replace(CREDITO, 'Hecho con Platón')).errores.some((e) => e.includes('El pie lleva')));
});

test('en la página, cada enlace que se pulsa hacia la web lleva utm_medium=pagina', () => {
  const html = buildPage();
  const enlaces = [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')).filter((u) => /cardanschool\.com/.test(u) && !u.startsWith(L.PAGINA));
  assert.equal(enlaces.length, 3, 'tres enlaces a la web: la cabecera, el pie y el calendario');
  for (const u of enlaces) revisar(u, ['pagina'], 'docs/index.html');
  assert.ok(enlaces.includes(L.conUtm(L.ADVIENTO, 'pagina')) && enlaces.includes(L.conUtm(L.WEB_ES, 'pagina')));
  // El código de la página no escribe la web a mano: sale de las dos constantes
  for (const f of ['pagina.js', 'tarjeta.js', 'shell.html']) assert.ok(!/https?:\/\/(www\.)?cardanschool\.com/.test(rd('src', 'app', f)), `${f} no lleva la dirección escrita`);
});

test('los identificadores no llevan etiquetas: canonical, og, datos estructurados y llms.txt', () => {
  const html = buildPage();
  const sinEtiqueta = (txt, donde) => assert.ok(!/utm_/.test(txt), `${donde} no lleva utm`);
  for (const [donde, re] of Object.entries({
    canonical: /<link rel="canonical"[^>]*>/, 'og:url': /<meta property="og:url"[^>]*>/, 'og:image': /<meta property="og:image"[^>]*>/,
    'twitter:image': /<meta name="twitter:image"[^>]*>/, 'JSON-LD': /<script type="application\/ld\+json">.+?<\/script>/s,
  })) { const m = re.exec(html); assert.ok(m, `falta ${donde}`); sinEtiqueta(m[0], donde); }
  sinEtiqueta(JSON.stringify(jsonLd()), 'jsonLd()');
  sinEtiqueta(llmsTxt(), 'llms.txt'); sinEtiqueta(rd('docs', 'llms.txt'), 'docs/llms.txt');
  // Y tampoco van a secas: ni en los datos estructurados ni en llms.txt
  for (const [donde, txt] of Object.entries({ 'JSON-LD': JSON.stringify(jsonLd()), 'llms.txt': llmsTxt() })) {
    for (const u of txt.match(WEB) || []) assert.ok(/cardanschool\.com\/(es|adviento|#)/.test(u), `${donde}: la web a secas: ${u}`);
  }
});
