// Lo que la página y los tests comparten: el trimestre que toca, leer el enlace y el archivo del aviso del viernes.
// Sin DOM y sin red. No es un módulo: build.mjs lo junta con los demás en un solo ámbito, y los tests lo cargan igual.
const REPO = 'https://github.com/CardanSchool/platon';
const PAGINA = 'https://cardanschool.github.io/platon/';
const WEB = 'https://www.cardanschool.com';
const FRASE_EMPEZAR = 'Haz mi hoja de ruta siguiendo github.com/CardanSchool/platon';
const FRASE_REVISION = 'Haz mi revisión de la semana siguiendo github.com/CardanSchool/platon';
const MAX_PRIORIDAD = 110;
// Lo que se enlaza además de la escuela y del repo: el calendario de adviento del que Platón es el día 1, y la otra
// herramienta abierta. La dirección del calendario que se enseña es siempre la de www.
const ADVIENTO = `${WEB}/adviento`;
// La web, en español: la dirección a secas acaba en la versión en inglés.
const WEB_ES = `${WEB}/es`;
// Los enlaces que se pulsan hacia la web de la escuela dicen de dónde vienen. `medio`: readme, pagina, asistente
// (lo que escribe el asistente) u hoja (el pie de la hoja de ruta). Los identificadores (canonical, og:url, datos
// estructurados) y llms.txt van sin nada.
const UTM_ORIGEN = 'platon', UTM_CAMPANA = 'adviento-2026', UTM_MEDIOS = ['readme', 'pagina', 'asistente', 'hoja'];
function conUtm(url, medio) {
  if (!UTM_MEDIOS.includes(medio)) throw new Error(`Medio desconocido: ${medio}`);
  const [base, ancla] = String(url).split('#');
  return `${base}${base.includes('?') ? '&' : '?'}utm_source=${UTM_ORIGEN}&utm_medium=${medio}&utm_campaign=${UTM_CAMPANA}${ancla ? `#${ancla}` : ''}`;
}
const ADVIENTO_VISIBLE = 'www.cardanschool.com/adviento';
const BUILDER_RECAP = 'https://github.com/CardanSchool/builder-recap';
const ADVIENTO_DURANTE = 'Día 1 del calendario de adviento de Cardan School: cada día, una herramienta nueva en';
const ADVIENTO_DESPUES = 'Forma parte del calendario de adviento 2026 de Cardan School';
// La línea del pie: mientras dura el calendario (hasta el 25/12/2026) invita a verlo; después lo cuenta en pasado.
function lineaAdviento(hoy) {
  const durante = hoy.a * 10000 + hoy.m * 100 + hoy.d <= 20261225;
  return durante ? { durante, texto: `${ADVIENTO_DURANTE} `, enlace: ADVIENTO_VISIBLE } : { durante, texto: '', enlace: ADVIENTO_DESPUES };
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const ORDINALES = ['primer', 'segundo', 'tercer', 'cuarto'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

// Fechas sin hora ni zona: { a, m, d } con el mes de 1 a 12. Se calcula en UTC para que no haya saltos de horario.
const utc = (f) => Date.UTC(f.a, f.m - 1, f.d);
const deUtc = (ms) => { const x = new Date(ms); return { a: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; };
const sumarDias = (f, n) => deUtc(utc(f) + n * 86400000);
const diaSemana = (f) => new Date(utc(f)).getUTCDay();
const hoyLocal = (ahora = new Date()) => ({ a: ahora.getFullYear(), m: ahora.getMonth() + 1, d: ahora.getDate() });

// El trimestre que toca: el natural en curso, salvo que queden menos de seis semanas para que acabe (AGENTS.md, paso 1).
function trimestreDe(f) {
  let a = f.a, t = Math.ceil(f.m / 3);
  const fin = deUtc(Date.UTC(a, t * 3, 1) - 86400000);
  if ((utc(fin) - utc(f)) / 86400000 < 42) { t += 1; if (t > 4) { t = 1; a += 1; } }
  return { a, t };
}
const primerDia = (q) => ({ a: q.a, m: q.t * 3 - 2, d: 1 });
const ultimoDia = (q) => deUtc(Date.UTC(q.a, q.t * 3, 1) - 86400000);
// El último viernes del trimestre: hasta ahí se repite el aviso.
function ultimoViernes(q) { let f = ultimoDia(q); while (diaSemana(f) !== 5) f = sumarDias(f, -1); return f; }
// El primer viernes después de hoy (si hoy es viernes, el de la semana siguiente: hoy se acaba de hacer la hoja).
function viernesSiguiente(f) { let x = sumarDias(f, 1); while (diaSemana(x) !== 5) x = sumarDias(x, 1); return x; }

const mesesDe = (q) => `${MESES[q.t * 3 - 3]}–${MESES[q.t * 3 - 1]}`;
const nombreTrimestre = (q) => `${ORDINALES[q.t - 1]} trimestre de ${q.a}`;
const fechaLarga = (f) => `${DIAS[diaSemana(f)]} ${f.d} de ${MESES[f.m - 1]} de ${f.a}`;
const codigoTrimestre = (q) => `${q.a}-${q.t}`;
function leerTrimestre(txt) {
  const m = /^(\d{4})-([1-4])$/.exec(String(txt || '').trim());
  return m ? { a: Number(m[1]), t: Number(m[2]) } : null;
}

// Lo que va detrás de `#` en el enlace que da el asistente: `p` (la prioridad), `t` (el trimestre, `2027-1`) y, si
// las hay, `m1`, `m2` y `m3` (la meta de cada mes). Nada de eso sale del navegador.
// Algunos asistentes escriben los espacios como `+`: URLSearchParams ya los lee así.
const MAX_META = 120;
function leerEnlace(hash, hoy) {
  const q = new URLSearchParams(String(hash || '').replace(/^#/, ''));
  const prioridad = limpiar(q.get('p') || '');
  const metas = ['m1', 'm2', 'm3'].map((k) => limpiar(q.get(k) || '', MAX_META));
  return { prioridad, metas, trimestre: leerTrimestre(q.get('t')) || trimestreDe(hoy) };
}
const limpiar = (s, max = MAX_PRIORIDAD) => String(s).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
// El punto final no viaja en el enlace (los chats lo cortan si queda al final): la tarjeta lo pone al dibujar,
// así sale igual con el punto que sin él.
const sinPuntoFinal = (s) => String(s).replace(/[\s.,;:…]+$/, '');
const conPuntoFinal = (s) => { const t = sinPuntoFinal(s); return !t || /[!?]$/.test(t) ? t : `${t}.`; };
function enlaceTarjeta(prioridad, q, metas = []) {
  const m = metas.map((x, i) => (x ? `&m${i + 1}=${encodeURIComponent(sinPuntoFinal(x))}` : '')).join('');
  return `${PAGINA}#p=${encodeURIComponent(sinPuntoFinal(prioridad))}&t=${codigoTrimestre(q)}${m}`;
}

// El recorrido del trimestre: cuántas semanas tiene, en cuál está hoy y dónde cae el final de cada mes (los hitos).
// Las posiciones van de 0 (el primer día) a 1 (el último). Antes de empezar, son semanas de preparación.
function recorrido(q, hoy) {
  const ini = utc(primerDia(q)), fin = utc(ultimoDia(q)), dias = (fin - ini) / 86400000 + 1, h = utc(hoy);
  const semanas = Math.ceil(dias / 7);
  const hitos = [0, 1, 2].map((i) => {
    const finMes = utc(deUtc(Date.UTC(q.a, q.t * 3 - 2 + i, 1) - 86400000));
    return { mes: MESES[q.t * 3 - 3 + i], pos: ((finMes - ini) / 86400000 + 1) / dias, fin: deUtc(finMes) };
  });
  if (h < ini) {
    const faltan = Math.ceil((ini - h) / 86400000 / 7);
    return { fase: 'antes', semanas, semana: 0, pos: 0, hitos, faltan, texto: `Preparación: empieza el ${fechaLarga(primerDia(q))}` };
  }
  if (h > fin) return { fase: 'despues', semanas, semana: semanas, pos: 1, hitos, texto: 'Trimestre terminado' };
  const dia = (h - ini) / 86400000, semana = Math.floor(dia / 7) + 1;
  return { fase: 'durante', semanas, semana, pos: (dia + 0.5) / dias, hitos, texto: `Semana ${semana} de ${semanas}` };
}

// El aviso del viernes: un evento que se repite cada viernes, a la hora elegida, hasta el último del trimestre.
// Hora flotante (sin zona): suena a esa hora allí donde esté la persona.
const dos = (n) => String(n).padStart(2, '0');
const sello = (f, h, mi) => `${f.a}${dos(f.m)}${dos(f.d)}T${dos(h)}${dos(mi)}00`;
const escaparIcs = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
// Las líneas de más de 75 bytes se parten (RFC 5545): la continuación empieza por un espacio. Sin partir una letra.
function plegar(linea) {
  const out = []; let cur = '', bytes = 0;
  for (const ch of linea) {
    const b = new TextEncoder().encode(ch).length;
    if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0; }
    cur += ch; bytes += b;
  }
  out.push(cur);
  return out.join('\r\n ');
}
function icsAviso({ hoy, trimestre, hora = '09:00', ahora = new Date() }) {
  const [h, mi] = (/^(\d{1,2}):(\d{2})$/.exec(hora) || [0, '9', '00']).slice(1).map(Number);
  const desde = viernesSiguiente(hoy), hasta = ultimoViernes(trimestre);
  const finMin = h * 60 + mi + 15;
  const fin = finMin >= 1440 ? sello(sumarDias(desde, 1), Math.floor((finMin - 1440) / 60), finMin % 60) : sello(desde, Math.floor(finMin / 60), finMin % 60);
  const stamp = `${ahora.getUTCFullYear()}${dos(ahora.getUTCMonth() + 1)}${dos(ahora.getUTCDate())}T${dos(ahora.getUTCHours())}${dos(ahora.getUTCMinutes())}${dos(ahora.getUTCSeconds())}Z`;
  const lineas = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cardan School//Platon//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:platon-${sello(desde, h, mi)}-${codigoTrimestre(trimestre)}@cardanschool.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${sello(desde, h, mi)}`,
    `DTEND:${fin}`,
    `RRULE:FREQ=WEEKLY;BYDAY=FR;UNTIL=${hasta.a}${dos(hasta.m)}${dos(hasta.d)}T235959`,
    `SUMMARY:${escaparIcs('Revisión de la semana (Platón)')}`,
    `DESCRIPTION:${escaparIcs(`Pega en tu asistente: «${FRASE_REVISION}» y adjunta tu hoja-de-ruta.md.`)}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escaparIcs('Revisión de la semana')}`, 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ];
  return { texto: lineas.map(plegar).join('\r\n') + '\r\n', desde, hasta };
}
