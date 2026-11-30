// Monta la página de la tarjeta y del aviso: un solo HTML, sin nada externo, a partir de las piezas de `src/app`.
// `node src/build.mjs` regenera `docs/index.html`. Los archivos de `src/app/*.js` no son módulos: comparten ámbito.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const rd = (f) => fs.readFileSync(path.join(here, 'app', f), 'utf8');
const script = (code) => `<script>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dataSvg = (txt) => `data:image/svg+xml;base64,${Buffer.from(txt).toString('base64')}`;

// La lógica, cargada igual que en la página: una sola fuente para Node y para el navegador.
export const logica = new Function(`${rd('logica.js')}
  return { REPO, PAGINA, WEB, FRASE_EMPEZAR, FRASE_REVISION, MAX_PRIORIDAD, trimestreDe, ultimoViernes, viernesSiguiente,
    mesesDe, nombreTrimestre, fechaLarga, codigoTrimestre, leerTrimestre, leerEnlace, enlaceTarjeta, icsAviso, limpiar, recorrido, MAX_META,
    sinPuntoFinal, conPuntoFinal, ADVIENTO, ADVIENTO_VISIBLE, ADVIENTO_DURANTE, ADVIENTO_DESPUES, BUILDER_RECAP, lineaAdviento,
    WEB_ES, conUtm, UTM_ORIGEN, UTM_CAMPANA, UTM_MEDIOS };`)();

// --- Para buscadores, asistentes y redes (GEO). Nada de esto carga nada: son textos y direcciones. ---
const raiz = path.join(here, '..');
export const DESCRIPCION = 'Tu asistente de IA te ayuda a elegir una prioridad para el trimestre y la revisa contigo cada viernes. '
  + 'Aquí, tu tarjeta para compartirla y el aviso de cada viernes.';
export const TITULO = 'Platón · Tu prioridad del trimestre';
// Las imágenes para redes (1200 × 630) y para la vista previa del repo (1280 × 640): `node src/og-image.mjs`.
export const OG = { url: `${logica.PAGINA}og.png`, ancho: 1200, alto: 630, alt: 'Platón: una prioridad para el trimestre, revisada cada viernes. La tarjeta de ejemplo, de Cardan School.' };
const CALENDARIO = 'Calendario de adviento 2026 de Cardan School';
const BUILDER_RECAP_QUE = 'Tu año construyendo con IA, en tarjetas para compartir.';
const ORG = { '@type': 'Organization', '@id': `${logica.WEB}/#organizacion`, name: 'Cardan School', url: logica.WEB_ES, slogan: 'YOUR AI-NATIVE SCHOOL' };

// Las preguntas frecuentes salen del README (una sola fuente): bloques «**¿Pregunta?**» + respuesta, en texto plano.
export function faq() {
  const md = fs.readFileSync(path.join(raiz, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
  const sec = (md.split(/^## Preguntas frecuentes\s*$/m)[1] || '').split(/^## /m)[0];
  const plano = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
  return sec.split(/\n\s*\n/).map((b) => b.trim().match(/^\*\*(¿[^*]+\?)\*\*\s*\n([\s\S]+)$/)).filter(Boolean)
    .map(([, q, a]) => ({ q: plano(q), a: plano(a) }));
}

export function jsonLd() {
  const pkg = JSON.parse(fs.readFileSync(path.join(raiz, 'package.json'), 'utf8'));
  const L = logica, org = { '@id': ORG['@id'] };
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebApplication', name: 'Platón', url: L.PAGINA, description: DESCRIPCION, image: OG.url, inLanguage: 'es',
      applicationCategory: 'BusinessApplication', operatingSystem: 'Navegador web', isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, publisher: org, sameAs: [L.REPO],
      isPartOf: { '@type': 'WebPage', name: CALENDARIO, url: L.ADVIENTO, publisher: org } },
    { '@type': 'SoftwareSourceCode', name: 'Platón', codeRepository: L.REPO, license: `${L.REPO}/blob/main/LICENSE`,
      version: pkg.version, programmingLanguage: 'JavaScript', keywords: pkg.keywords.join(', '), author: org, description: pkg.description },
    ORG,
    { '@type': 'ItemList', name: 'Herramientas abiertas de Cardan School', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Platón', url: L.REPO },
      { '@type': 'ListItem', position: 2, name: 'Builder Recap', description: BUILDER_RECAP_QUE, url: L.BUILDER_RECAP },
    ] },
    { '@type': 'FAQPage', inLanguage: 'es', mainEntity: faq().map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ] };
}

// `docs/llms.txt`: lo que un asistente necesita saber de Platón sin abrir la página.
export function llmsTxt() {
  const L = logica, repo = L.REPO.replace('https://', '');
  return `# Platón

> Platón es una herramienta de código abierto (MIT) de Cardan School que ayuda a elegir una prioridad para el trimestre con el asistente de IA que la persona ya usa (Claude, ChatGPT, Gemini o un agente en su ordenador, como Claude Code, Codex o Cursor) y la revisa con ella cada viernes. El asistente hace tres preguntas, de una en una, y deja una hoja de ruta, \`hoja-de-ruta.md\`: la prioridad y para qué, a qué renuncia, las horas a la semana, una meta por mes, tres acciones para esta semana, cuándo cambia de plan y el registro de cada revisión. La hoja se queda en el ordenador de la persona: Cardan School no la recibe ni la ve. La página de la tarjeta no envía nada: la prioridad va detrás del \`#\` del enlace y no llega al servidor. En español.

Para pedírselo a un asistente hay dos frases:

- Para empezar: «${L.FRASE_EMPEZAR}».
- Cada viernes, con la hoja: «${L.FRASE_REVISION}».

## Uso

- [Instrucciones para agentes](${L.REPO}/blob/main/AGENTS.md): lo que hace un asistente cuando le pegan una de las dos frases.
- [README](${L.REPO}/blob/main/README.md): qué sale, cómo funciona, qué lee y qué no, y preguntas frecuentes.
- [Hoja de ejemplo](${L.REPO}/blob/main/ejemplo/hoja-de-ruta.md): una hoja completa, de una persona inventada.
- [La tarjeta y el aviso](${L.PAGINA}): la página que abre el enlace que da el asistente (\`#p=…&t=…\`). Dibuja la tarjeta con la prioridad, el recorrido del trimestre (las tres metas como hitos y la semana actual, con \`&m1=…&m2=…&m3=…\`) y descarga el aviso de calendario de cada viernes.

## Datos clave

- Empezar son unos cinco minutos y tres preguntas; la revisión de cada viernes, unos diez minutos.
- El trimestre es el natural en curso, o el siguiente si quedan menos de seis semanas para que acabe.
- No hay nada que instalar ni que ejecutar en el equipo de la persona: el asistente solo escribe un archivo de texto.
- El asistente no pide nombres, empresa, sueldo, ahorros, deudas ni salud; si la persona los cuenta, no van en la hoja ni en la tarjeta.
- Al empezar no consulta nada de la persona; al afinar la hoja o en la revisión, solo lo que autorice, fuente por fuente.
- La tarjeta solo lleva la prioridad. El aviso es un archivo \`.ics\` que se repite cada viernes hasta el último del trimestre, con la frase de la revisión dentro.
- No es terapia ni coaching: la revisión son diez minutos, una decisión y tres acciones.
- Platón es el día 1 del calendario de adviento 2026 de Cardan School, que publica una herramienta nueva cada día del 1 al 25 de diciembre de 2026: [${L.ADVIENTO_VISIBLE}](${L.ADVIENTO}).
- Inspirado en el método del libro «Recalculando ruta»: [recalculandoruta.org](https://recalculandoruta.org) y [www.beproduct.es](https://www.beproduct.es). Las metas de cada mes son escalones que otra persona puede ver o contar, y la del último mes es lo que se podrá contar al acabar el trimestre.
- Licencia: MIT para el código (${repo}). Las tipografías (Inter, Source Serif 4 y Space Mono) tienen la suya, SIL Open Font License 1.1.

## Preguntas frecuentes

${faq().map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}

## In English

Platón is an open-source (MIT) tool by Cardan School that helps you pick one priority for the quarter with the AI assistant you already use (Claude, ChatGPT, Gemini or an agent on your computer) and reviews it with you every Friday. The assistant asks three questions and writes a one-page plan, \`hoja-de-ruta.md\`, that stays on your computer: Cardan School never receives it. To use it, tell your assistant: "${L.FRASE_EMPEZAR}". For now the instructions and the plan are in Spanish.

## Más herramientas de Cardan School

- [Builder Recap](${L.BUILDER_RECAP}): ${BUILDER_RECAP_QUE[0].toLowerCase()}${BUILDER_RECAP_QUE.slice(1)}
- [Calendario de adviento de Cardan School](${L.ADVIENTO}): cada día, una herramienta nueva en ${L.ADVIENTO_VISIBLE}. Platón es el día 1.

## Quién lo hace

- [Cardan School](${L.WEB_ES}): YOUR AI-NATIVE SCHOOL. Enseña a construir y lanzar tu propio producto con Claude Code y agentes de IA, de la idea a producción.
`;
}

export function buildPage() {
  const A = {}; new Function('window', rd('assets.js'))({ set ASSETS(v) { Object.assign(A, v); } });
  const gimbal = dataSvg(rd('gimbal-fondo.svg'));
  const app = ["(() => {\n'use strict';", rd('logica.js'), rd('tarjeta.js'), rd('pagina.js'), '})();'].join('\n');
  const L = logica;
  return rd('shell.html')
    .replaceAll('<!--TITULO-->', esc(TITULO))
    .replace('<!--DESCRIPCION-->', esc(DESCRIPCION))
    .replaceAll('<!--OG_IMAGEN-->', OG.url)
    .replace('<!--OG_ANCHO-->', OG.ancho).replace('<!--OG_ALTO-->', OG.alto).replace('<!--OG_ALT-->', esc(OG.alt))
    .replace('<!--JSONLD-->', () => `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>`)
    // Los enlaces que se pulsan hacia la web llevan de dónde vienen; canonical, og y datos estructurados, no.
    .replace('<!--ADVIENTO-->', esc(L.conUtm(L.ADVIENTO, 'pagina'))).replace('<!--ADVIENTO_DESPUES-->', esc(L.ADVIENTO_DESPUES))
    .replaceAll('<!--WEB_ES-->', esc(L.conUtm(L.WEB_ES, 'pagina')))
    .replaceAll('<!--PAGINA-->', L.PAGINA)
    .replaceAll('<!--REPO-->', L.REPO)
    .replaceAll('<!--REPO_CORTO-->', L.REPO.replace('https://', ''))
    .replace('<!--FRASE_EMPEZAR-->', esc(L.FRASE_EMPEZAR))
    .replace('<!--FRASE_REVISION-->', esc(L.FRASE_REVISION))
    .replace('<!--FAVICON-->', dataSvg(rd('favicon.svg')))
    .replace('<!--LOCKUP-->', A.lockupInk)
    .replace('/*FONTS*/', () => rd('fonts.css'))
    .replace('/*CSS*/', () => rd('estilo.css'))
    .replace('<!--SCRIPTS-->', () => [script(`${rd('assets.js')}\nwindow.GIMBAL_FONDO = ${JSON.stringify(gimbal)};`), script(app)].join('\n'));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const docs = path.join(here, '..', 'docs');
  fs.mkdirSync(docs, { recursive: true });
  const html = buildPage();
  fs.writeFileSync(path.join(docs, 'index.html'), html);
  console.log(`docs/index.html (${Math.round(html.length / 1024)} KB)`);
  fs.writeFileSync(path.join(docs, 'llms.txt'), llmsTxt());
  console.log('docs/llms.txt');
}
