// Lo que leen buscadores, asistentes y redes: llms.txt, los datos estructurados y la imagen de los enlaces. Y los
// enlaces cruzados con el calendario de adviento y con la otra herramienta abierta de la escuela.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, llmsTxt, jsonLd, faq, OG, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const f = (iso) => { const [a, m, d] = iso.split('-').map(Number); return { a, m, d }; };
// Ancho y alto de un PNG: están en la cabecera IHDR, sin decodificar nada.
const medidas = (...p) => { const b = fs.readFileSync(path.join(root, ...p)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test('docs/llms.txt está al día (si falla: npm run build) y cuenta qué es, las dos frases y qué no se envía', () => {
  const txt = rd('docs', 'llms.txt');
  assert.equal(txt, llmsTxt());
  assert.ok(txt.startsWith('# Platón\n\n> Platón es una herramienta de código abierto (MIT) de Cardan School'));
  for (const t of [L.FRASE_EMPEZAR, L.FRASE_REVISION, L.REPO, L.PAGINA, 'hoja-de-ruta.md', 'se queda en el ordenador de la persona',
    'no llega al servidor', 'recalculandoruta.org', 'Licencia: MIT', 'YOUR AI-NATIVE SCHOOL', '## In English']) assert.ok(txt.includes(t), `llms.txt: falta «${t}»`);
});

test('los datos estructurados: aplicación, código, organización y preguntas frecuentes', () => {
  const html = buildPage();
  const m = /<script type="application\/ld\+json">(.+?)<\/script>/s.exec(html);
  assert.ok(m, 'la página lleva JSON-LD');
  const ld = JSON.parse(m[1]);
  assert.deepEqual(ld, JSON.parse(JSON.stringify(jsonLd())));
  const de = (tipo) => ld['@graph'].find((n) => n['@type'] === tipo);
  for (const tipo of ['WebApplication', 'SoftwareSourceCode', 'Organization', 'FAQPage']) assert.ok(de(tipo), `falta ${tipo}`);
  assert.equal(de('WebApplication').url, L.PAGINA);
  assert.equal(de('SoftwareSourceCode').codeRepository, L.REPO);
  assert.equal(de('SoftwareSourceCode').version, JSON.parse(rd('package.json')).version);
  assert.equal(de('Organization').name, 'Cardan School');
  assert.equal(de('Organization').url, L.WEB_ES);
  assert.equal(de('WebApplication').publisher['@id'], de('Organization')['@id']);
  const qs = faq();
  assert.ok(qs.length >= 5 && qs.length <= 8, `hay ${qs.length} preguntas y son de 5 a 8`);
  assert.deepEqual(de('FAQPage').mainEntity.map((q) => q.name), qs.map((q) => q.q));
  for (const { q, a } of qs) assert.ok(/^¿.+\?$/.test(q) && a.length > 40 && !/\]\(|`|\*\*/.test(a), `respuesta en texto plano: ${q}`);
});

test('lo que dicen las preguntas frecuentes es lo que dice AGENTS.md', () => {
  const a = rd('AGENTS.md'), todo = faq().map((q) => `${q.q} ${q.a}`).join(' ');
  for (const t of ['unos cinco minutos', 'unos diez minutos', 'menos de seis semanas', 'fuente por fuente', 'tres preguntas', 'hoja-de-ruta.md']) {
    assert.ok(a.includes(t), `AGENTS.md ya no dice «${t}»`);
    assert.ok(todo.includes(t), `las preguntas frecuentes no dicen «${t}»`);
  }
  for (const t of ['sueldo', 'ahorros', 'deudas', 'salud']) assert.ok(a.includes(t) && todo.includes(t), t);
  assert.ok(todo.includes(L.FRASE_EMPEZAR) && todo.includes(L.FRASE_REVISION), 'las dos frases, tal cual');
});

test('la imagen de los enlaces es horizontal, con sus medidas, su texto y su idioma', () => {
  const html = buildPage();
  for (const t of [`<meta property="og:image" content="${L.PAGINA}og.png">`, '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">', '<meta property="og:image:alt" content="', '<meta property="og:locale" content="es_ES">',
    `<meta name="twitter:image" content="${L.PAGINA}og.png">`, '<meta name="twitter:card" content="summary_large_image">']) assert.ok(html.includes(t), `falta ${t}`);
  assert.ok(!/<!--[A-Z_]+-->/.test(html), 'no queda ningún hueco sin rellenar');
  assert.deepEqual(medidas('docs', 'og.png'), [OG.ancho, OG.alto], 'docs/og.png: node src/og-image.mjs');
  assert.deepEqual(medidas('docs', 'img', 'repo.png'), [1280, 640], 'docs/img/repo.png: node src/og-image.mjs');
});

test('el calendario de adviento: la línea del pie y la del último mensaje cambian después del 25/12/2026', () => {
  // El pie de la página
  const durante = L.lineaAdviento(f('2026-12-25')), despues = L.lineaAdviento(f('2026-12-26'));
  assert.equal(`${durante.texto}${durante.enlace}`, 'Día 1 del calendario de adviento de Cardan School: cada día, una herramienta nueva en www.cardanschool.com/adviento');
  assert.equal(`${despues.texto}${despues.enlace}`, 'Forma parte del calendario de adviento 2026 de Cardan School');
  assert.ok(L.lineaAdviento(f('2026-12-01')).durante && !L.lineaAdviento(f('2027-01-15')).durante);
  const html = buildPage(), pie = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
  assert.ok(pie.indexOf('Hecho con Platón') < pie.indexOf('id="adviento"'), 'la línea va debajo del crédito');
  assert.ok(pie.includes(`<a href="${L.conUtm(L.ADVIENTO, 'pagina').replace(/&/g, '&amp;')}">${L.ADVIENTO_DESPUES}</a>`), 'sin JavaScript queda el texto que no caduca');
  assert.equal(L.ADVIENTO, 'https://www.cardanschool.com/adviento');
  // El último mensaje de Empezar (2.10), y solo ahí
  const a = rd('AGENTS.md').replace(/\r\n/g, '\n');
  const ultimo = a.slice(a.indexOf('### 2.10 '), a.indexOf('## 3. '));
  const plano = ultimo.replace(/\s+/g, ' ');
  const enlace = `[${L.ADVIENTO_VISIBLE}](${L.conUtm(L.ADVIENTO, 'asistente')})`;
  assert.ok(plano.includes(`Hasta el 25 de diciembre de 2026: «Platón es el día 1 del calendario de adviento de Cardan School: cada día, una herramienta nueva en ${enlace}»`));
  assert.ok(plano.includes(`Desde el 26 de diciembre de 2026: «Platón forma parte del calendario de adviento 2026 de Cardan School: ${enlace}»`));
  assert.equal(a.replace(ultimo, '').includes(L.ADVIENTO_VISIBLE), false, 'la línea del calendario solo está en el 2.10, no en la revisión del viernes');
});

test('los enlaces cruzados: el calendario, y Builder Recap como único repo ajeno', () => {
  const readme = rd('README.md'), llms = rd('docs', 'llms.txt'), ld = jsonLd()['@graph'];
  const mas = readme.slice(readme.indexOf('## Más herramientas de Cardan School'));
  assert.ok(readme.trimEnd().endsWith(mas.trimEnd()) && mas.length > 40, 'el README acaba con «Más herramientas de Cardan School»');
  for (const txt of [mas, llms]) assert.ok(txt.includes(L.BUILDER_RECAP) && txt.includes(L.ADVIENTO_VISIBLE));
  assert.ok(llms.includes('día 1 del calendario de adviento 2026 de Cardan School'));
  assert.equal(ld.find((n) => n['@type'] === 'WebApplication').isPartOf.url, L.ADVIENTO);
  assert.ok(ld.find((n) => n['@type'] === 'ItemList').itemListElement.some((i) => i.url === L.BUILDER_RECAP));
  assert.ok(!JSON.stringify(ld).includes(`"sameAs":["${L.BUILDER_RECAP}`), 'Builder Recap no es «lo mismo» que Platón');
  // Ningún otro repo de GitHub, y el calendario siempre con www
  const todo = { 'README.md': readme, 'docs/llms.txt': llms, 'AGENTS.md': rd('AGENTS.md'), 'docs/index.html': buildPage() };
  for (const [nombre, txt] of Object.entries(todo)) {
    for (const r of txt.match(/github\.com\/[\w.-]+\/[\w.-]+/g) || []) assert.ok([L.REPO, L.BUILDER_RECAP].includes(`https://${r}`), `${nombre} enlaza otro repo: ${r}`);
    for (const u of txt.match(/[\w.]*cardanschool\.com\/adviento/g) || []) assert.equal(u, L.ADVIENTO_VISIBLE, `${nombre}: el calendario, con www`);
  }
});
