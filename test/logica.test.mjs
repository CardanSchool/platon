// El trimestre que toca, el enlace de la tarjeta y el archivo del aviso del viernes.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { logica as L } from '../src/build.mjs';

const f = (iso) => { const [a, m, d] = iso.split('-').map(Number); return { a, m, d }; };

test('el trimestre: el natural en curso, o el siguiente si quedan menos de seis semanas', () => {
  assert.deepEqual(L.trimestreDe(f('2026-12-01')), { a: 2027, t: 1 }, 'diciembre de 2026 → enero–marzo de 2027');
  assert.deepEqual(L.trimestreDe(f('2027-01-15')), { a: 2027, t: 1 });
  assert.deepEqual(L.trimestreDe(f('2027-02-17')), { a: 2027, t: 1 }, 'quedan 42 días: todavía este');
  assert.deepEqual(L.trimestreDe(f('2027-02-18')), { a: 2027, t: 2 }, 'quedan 41 días: el siguiente');
  assert.deepEqual(L.trimestreDe(f('2027-10-01')), { a: 2027, t: 4 });
  assert.equal(L.mesesDe({ a: 2027, t: 1 }), 'enero–marzo');
  assert.equal(L.nombreTrimestre({ a: 2027, t: 3 }), 'tercer trimestre de 2027');
});

test('los viernes: el siguiente a hoy y el último del trimestre', () => {
  assert.deepEqual(L.viernesSiguiente(f('2026-12-01')), f('2026-12-04'));
  assert.deepEqual(L.viernesSiguiente(f('2026-12-04')), f('2026-12-11'), 'si hoy es viernes, el de la semana siguiente');
  assert.deepEqual(L.ultimoViernes({ a: 2027, t: 1 }), f('2027-03-26'));
  assert.deepEqual(L.ultimoViernes({ a: 2027, t: 2 }), f('2027-06-25'));
  assert.equal(L.fechaLarga(f('2026-12-11')), 'viernes 11 de diciembre de 2026');
});

test('el enlace de la tarjeta se lee igual que se escribe, también con + en lugar de espacios', () => {
  const p = 'Probar cada idea con un prototipo propio, antes de pedirla (¡y sin «suposiciones»!) & más';
  const url = L.enlaceTarjeta(p, { a: 2027, t: 1 });
  assert.ok(url.startsWith(L.PAGINA));
  const r = L.leerEnlace(url.slice(url.indexOf('#')), f('2026-12-01'));
  assert.equal(r.prioridad, p);
  assert.deepEqual(r.trimestre, { a: 2027, t: 1 });
  assert.equal(L.leerEnlace('#p=Una+prioridad+corta&t=2027-2', f('2026-12-01')).prioridad, 'Una prioridad corta');
  assert.deepEqual(L.leerEnlace('#p=x', f('2026-12-01')).trimestre, { a: 2027, t: 1 }, 'sin t, el que toca hoy');
  assert.deepEqual(L.leerEnlace('#p=x&t=2027-9', f('2026-12-01')).trimestre, { a: 2027, t: 1 }, 'un t raro no rompe nada');
  assert.equal(L.leerEnlace(`#p=${'a'.repeat(300)}`, f('2026-12-01')).prioridad.length, L.MAX_PRIORIDAD);
  assert.equal(L.leerEnlace('#p=hola%0A%0Dmundo', f('2026-12-01')).prioridad, 'hola mundo');
});

test('las metas viajan detrás del # (m1, m2, m3), sin punto final y con su límite; sin ellas, el enlace es el de antes', () => {
  const q = { a: 2027, t: 1 }, metas = ['2 ideas probadas.', '5 ideas probadas desde enero & más', '8 ideas probadas, y ninguna petición sin el suyo'];
  const url = L.enlaceTarjeta('Probar cada idea', q, metas);
  assert.ok(url.includes('&m1=2%20ideas%20probadas&m2='), 'sin el punto final');
  const r = L.leerEnlace(url.slice(url.indexOf('#')), f('2026-12-01'));
  assert.deepEqual(r.metas, ['2 ideas probadas', metas[1], metas[2]]);
  assert.equal(L.enlaceTarjeta('Probar cada idea', q), L.enlaceTarjeta('Probar cada idea', q, []));
  assert.deepEqual(L.leerEnlace('#p=x&t=2027-1', f('2026-12-01')).metas, ['', '', ''], 'un enlace viejo no rompe nada');
  assert.equal(L.leerEnlace(`#p=x&m2=${'a'.repeat(300)}`, f('2026-12-01')).metas[1].length, L.MAX_META);
  assert.equal(L.leerEnlace('#p=x&m3=hola%0Amundo', f('2026-12-01')).metas[2], 'hola mundo');
  // El enlace del ejemplo de AGENTS.md lleva las tres metas en ese orden
  assert.match(fs.readFileSync(new URL('../AGENTS.md', import.meta.url), 'utf8'), /#p=<prioridad codificada>&t=<año>-<trimestre>&m1=<meta del primer mes>&m2=<meta del segundo mes>&m3=<meta del tercer mes>`/);
});

test('el recorrido: semanas del trimestre, la de hoy, los tres hitos y la preparación antes de empezar', () => {
  const q = { a: 2027, t: 1 };
  const antes = L.recorrido(q, f('2026-12-01'));
  assert.equal(antes.fase, 'antes'); assert.equal(antes.pos, 0); assert.equal(antes.semanas, 13); assert.equal(antes.faltan, 5);
  assert.deepEqual(antes.hitos.map((h) => h.mes), ['enero', 'febrero', 'marzo']);
  assert.deepEqual(antes.hitos.map((h) => h.fin), [f('2027-01-31'), f('2027-02-28'), f('2027-03-31')]);
  assert.equal(antes.hitos[2].pos, 1, 'el último hito es el final del trimestre');
  assert.ok(antes.hitos[0].pos < antes.hitos[1].pos && antes.hitos[1].pos < 1);
  assert.equal(L.recorrido(q, f('2027-01-01')).semana, 1);
  assert.equal(L.recorrido(q, f('2027-01-07')).semana, 1);
  assert.equal(L.recorrido(q, f('2027-01-08')).semana, 2);
  const feb = L.recorrido(q, f('2027-02-10'));
  assert.equal(feb.texto, 'Semana 6 de 13');
  assert.ok(feb.pos > feb.hitos[0].pos && feb.pos < feb.hitos[1].pos, 'en febrero, entre el primer hito y el segundo');
  assert.equal(L.recorrido(q, f('2027-03-31')).texto, 'Semana 13 de 13');
  assert.deepEqual(L.recorrido(q, f('2027-04-05')), { ...L.recorrido(q, f('2027-04-05')), fase: 'despues', pos: 1, texto: 'Trimestre terminado' });
  assert.equal(L.recorrido({ a: 2028, t: 1 }, f('2028-02-29')).hitos[1].fin.d, 29, 'año bisiesto');
});

test('el punto final no viaja en el enlace y la tarjeta sale igual con él que sin él', () => {
  const q = { a: 2027, t: 1 };
  assert.equal(L.enlaceTarjeta('Probar cada idea con un prototipo propio.', q), L.enlaceTarjeta('Probar cada idea con un prototipo propio', q));
  assert.ok(L.enlaceTarjeta('Tener 3 prototipos probados. ', q).includes('probados&t=2027-1'));
  for (const p of ['tener 3 prototipos probados', 'tener 3 prototipos probados.', 'tener 3 prototipos probados…', 'tener 3 prototipos probados, ']) {
    assert.equal(L.conPuntoFinal(p), 'tener 3 prototipos probados.');
  }
  assert.equal(L.conPuntoFinal('probarlo «de verdad»'), 'probarlo «de verdad».');
  assert.equal(L.conPuntoFinal('¡Lanzar el piloto!'), '¡Lanzar el piloto!', 'una exclamación o una pregunta no llevan punto');
  assert.equal(L.conPuntoFinal(''), '', 'sin prioridad no se inventa un punto');
});

test('el aviso: cada viernes hasta el último del trimestre, a la hora elegida, con la frase de la revisión', () => {
  const ahora = new Date(Date.UTC(2026, 11, 1, 10, 0, 0));
  const { texto, desde, hasta } = L.icsAviso({ hoy: f('2026-12-01'), trimestre: { a: 2027, t: 1 }, hora: '18:30', ahora });
  assert.deepEqual(desde, f('2026-12-04')); assert.deepEqual(hasta, f('2027-03-26'));
  assert.ok(texto.endsWith('\r\n') && !/[^\r]\n/.test(texto), 'líneas terminadas en CRLF');
  const lineas = texto.replace(/\r\n /g, '').split('\r\n');
  for (const l of ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'DTSTART:20261204T183000', 'DTEND:20261204T184500',
    'RRULE:FREQ=WEEKLY;BYDAY=FR;UNTIL=20270326T235959', 'DTSTAMP:20261201T100000Z', 'END:VEVENT', 'END:VCALENDAR']) assert.ok(lineas.includes(l), `falta ${l}`);
  const desc = lineas.find((l) => l.startsWith('DESCRIPTION:Pega'));
  assert.ok(desc.includes(L.FRASE_REVISION), 'la descripción lleva la frase tal cual');
  for (const l of texto.split('\r\n')) assert.ok(new TextEncoder().encode(l).length <= 75, `línea de más de 75 bytes: ${l}`);
  // A última hora, el final pasa al día siguiente
  assert.ok(L.icsAviso({ hoy: f('2026-12-01'), trimestre: { a: 2027, t: 1 }, hora: '23:50', ahora }).texto.includes('DTEND:20261205T000500'));
});
