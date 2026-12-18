// Lee una hoja de ruta (`hoja-de-ruta.md`, formato en AGENTS.md, paso 4) y dice qué no cumple.
// Es el contrato de la hoja escrito como código: lo usan los tests y lo pueden usar las herramientas que la leen.
//   leerHoja(texto) → { errores: [...], avisos: [...], datos: { prioridad, trimestre, ultimaRevision, ... } }
// Los errores rompen el formato; los avisos son reglas de contenido que el código solo puede comprobar a medias.
import { logica } from './build.mjs';

export const APARTADOS = [
  '1. Mi prioridad del trimestre, y para qué',
  '2. A qué renuncio',
  '3. Horas a la semana',
  '4. Una meta por mes',
  '5. Acciones de la semana del ',
  '6. Cuándo cambio de plan',
  '7. Registro de revisiones',
];
export const ESTADOS = ['Pendiente', 'En curso', 'Cumplida', 'Replanteada'];
// El crédito del pie: una línea corta, la última, que enlaza a la web diciendo que viene de una hoja. Las hojas
// hechas con los créditos de antes (sin enlace, o con «Cardan School ·» delante) siguen valiendo.
export const CREDITO = `Hecho con Platón · [www.cardanschool.com](${logica.conUtm(logica.WEB_ES, 'hoja')})`;
export const CREDITOS_ANTES = ['Hecho con Platón · Cardan School · www.cardanschool.com',
  `Hecho con Platón · Cardan School · [www.cardanschool.com](${logica.conUtm(logica.WEB_ES, 'hoja')})`];
export const CREDITO_SIN_ENLACE = CREDITOS_ANTES[0];
export const INSPIRADO = 'Inspirado en el método de [recalculandoruta.org](https://recalculandoruta.org) y [www.beproduct.es](https://www.beproduct.es).';
export const INSPIRADO_ANTES = 'Inspirado en el método de [recalculandoruta.org](https://recalculandoruta.org).';
// Hasta el 19/12/2026, el pie sugiere el evento a todo el mundo: como sugerencia, no como anuncio.
export const EVENTO = 'Si estás buscando tu siguiente paso en producto, quizá te sirva el evento en directo y online del sábado 19 de diciembre de 2026, de 10:00 a 13:00 (hora peninsular española): [apúntate](https://www.beproduct.es/blog/evento-recalculando-ruta-buscar-trabajo-en-producto).';
export const EVENTO_ANTES = '¿Buscas tu siguiente paso en producto? Evento en directo y online el sábado 19 de diciembre de 2026, de 10:00 a 13:00 (hora peninsular española): [apúntate](https://www.beproduct.es/blog/evento-recalculando-ruta-buscar-trabajo-en-producto).';
// Una meta tiene que ser algo que otra persona pueda ver o contar: no «aprender X» ni «entender X».
export const VERBOS_DE_APRENDER = /^(aprender|entender|comprender|estudiar|conocer|familiarizarme|familiarizarse|formarme|formarse|mejorar|profundizar|investigar|explorar)\b/i;
export const ULTIMO_DIA_EVENTO = '2026-12-19';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const FECHA = /(lunes|martes|miércoles|jueves|viernes|sábado|domingo) (\d{1,2}) de (\p{L}+) de (\d{4})/iu;
// «viernes 11 de diciembre de 2026» → '2026-12-11', comprobando que el día de la semana es el que toca.
export function fechaIso(txt) {
  const m = FECHA.exec(txt || ''); if (!m) return null;
  const mes = MESES.indexOf(m[3].toLowerCase()); if (mes < 0) return null;
  const f = { a: Number(m[4]), m: mes + 1, d: Number(m[2]) };
  if (logica.fechaLarga(f).toLowerCase() !== `${m[1]} ${m[2]} de ${m[3]} de ${m[4]}`.toLowerCase()) return { malDia: m[0] };
  return `${f.a}-${String(f.m).padStart(2, '0')}-${String(f.d).padStart(2, '0')}`;
}
// Los números escritos en cifras: «3 prototipos» → ['3']. «Tres» y «varios» no cuentan.
export const cifras = (txt) => String(txt || '').match(/\d+(?:[.,]\d+)?/g) || [];
const filas = (bloque) => bloque.split('\n').filter((l) => /^\|/.test(l.trim())).slice(2)
  .map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));

export function leerHoja(texto) {
  const errores = [], avisos = [], datos = {};
  const t = String(texto).replace(/\r\n/g, '\n');
  const lineas = t.split('\n');

  const tit = /^# Mi hoja de ruta · (\p{L}+)–(\p{L}+) de (\d{4})$/u.exec(lineas[0] || '');
  if (!tit) errores.push('La primera línea tiene que ser «# Mi hoja de ruta · <meses> de <año>».');
  else {
    const m1 = MESES.indexOf(tit[1]), m3 = MESES.indexOf(tit[2]);
    if (m1 < 0 || m1 % 3 !== 0 || m3 !== m1 + 2) errores.push(`«${tit[1]}–${tit[2]}» no es un trimestre natural.`);
    else datos.trimestre = { a: Number(tit[3]), t: m1 / 3 + 1 };
  }

  const meta = lineas.find((l) => l.startsWith('Empezada el ')) || '';
  if (!/^Empezada el .+ · Última revisión: .+ · Próxima revisión: .+$/.test(meta)) errores.push('Falta la línea «Empezada el … · Última revisión: … · Próxima revisión: …».');
  else {
    const [emp, ult, prox] = meta.split(' · ');
    datos.empezada = fechaIso(emp); datos.proxima = fechaIso(prox);
    datos.ultimaRevision = /todavía ninguna/.test(ult) ? null : fechaIso(ult);
    for (const [k, v] of Object.entries({ empezada: datos.empezada, proxima: datos.proxima, ultimaRevision: datos.ultimaRevision })) {
      if (v && v.malDia) errores.push(`Fecha con el día de la semana equivocado: «${v.malDia}».`);
      else if (v === null && k !== 'ultimaRevision') errores.push(`La fecha de «${k}» no se entiende.`);
    }
  }

  // Los siete apartados, en orden y con su título exacto
  const heads = lineas.map((l, i) => [l, i]).filter(([l]) => l.startsWith('## '));
  if (heads.length !== 7) errores.push(`Tiene ${heads.length} apartados y son 7.`);
  const sec = {};
  APARTADOS.forEach((a, i) => {
    const h = heads[i];
    if (!h || !(a.endsWith(' ') ? h[0].slice(3).startsWith(a) : h[0].slice(3) === a)) { errores.push(`El apartado ${i + 1} tiene que ser «${a.trim()}».`); return; }
    const fin = heads[i + 1] ? heads[i + 1][1] : lineas.findIndex((l, j) => j > h[1] && l.trim() === '---');
    sec[i + 1] = lineas.slice(h[1] + 1, fin < 0 ? undefined : fin).join('\n');
  });

  const campo = (s, rotulo) => { const m = new RegExp(`^- \\*\\*${rotulo}:\\*\\* (.+)$`, 'm').exec(s || ''); return m ? m[1].trim() : null; };
  const largo = (nombre, v, max) => { if (v && [...v].length > max) errores.push(`${nombre}: ${[...v].length} caracteres, como mucho ${max}.`); };
  if (sec[1] !== undefined) {
    datos.prioridad = campo(sec[1], 'Prioridad'); datos.paraQue = campo(sec[1], 'Para qué');
    datos.loSabre = campo(sec[1], 'Lo sabré al acabar el trimestre si');
    for (const [k, v] of [['Prioridad', datos.prioridad], ['Para qué', datos.paraQue], ['Lo sabré al acabar el trimestre si', datos.loSabre]]) if (!v) errores.push(`Falta «- **${k}:**» en el apartado 1.`);
    largo('Prioridad', datos.prioridad, logica.MAX_PRIORIDAD); largo('Para qué', datos.paraQue, 200); largo('Lo sabré', datos.loSabre, 200);
  }
  if (sec[2] !== undefined) { datos.renuncia = sec[2].trim(); if (!datos.renuncia) errores.push('El apartado 2 está vacío.'); largo('A qué renuncio', datos.renuncia, 200); }
  if (sec[3] !== undefined && !/^\d+([,.]\d+)? horas?\b/m.test(sec[3].trim())) errores.push('El apartado 3 empieza por el número de horas («3 horas…»).');
  if (sec[4] !== undefined) {
    const f = filas(sec[4]);
    if (f.length !== 3) errores.push(`La tabla de metas tiene ${f.length} filas y son 3, una por mes.`);
    f.forEach((c, i) => {
      if (datos.trimestre && c[0] && c[0].toLowerCase() !== MESES[(datos.trimestre.t - 1) * 3 + i]) errores.push(`La fila ${i + 1} de metas es «${c[0]}» y tocaba ${MESES[(datos.trimestre.t - 1) * 3 + i]}.`);
      if (!ESTADOS.includes(c[3])) errores.push(`Estado de la meta de ${c[0]}: «${c[3]}» (vale ${ESTADOS.join(', ')}).`);
      largo(`Meta de ${c[0]}`, c[1], 120); largo(`Cómo lo compruebo (${c[0]})`, c[2], 120);
    });
    datos.metas = f.map((c) => ({ mes: c[0], meta: c[1], comprobar: c[2], estado: c[3] }));
    // Cada meta, algo que otra persona pueda ver o contar, con su número; y cada mes, un escalón hacia el siguiente
    f.forEach((c) => {
      if (!c[1]) return;
      if (VERBOS_DE_APRENDER.test(c[1])) avisos.push(`La meta de ${c[0].toLowerCase()} es aprender algo («${c[1]}»): tiene que ser algo que otra persona pueda ver o contar.`);
      else if (!cifras(c[1]).length) avisos.push(`La meta de ${c[0].toLowerCase()} no lleva ningún número en cifras.`);
    });
    const escalones = f.map((c) => Number(String(cifras(c[1])[0] || '').replace(',', '.')));
    if (f.length === 3 && escalones.every((n) => n > 0) && !(escalones[0] <= escalones[1] && escalones[1] <= escalones[2])) {
      avisos.push('Las metas no suben de mes a mes: cada una es un escalón hacia la del tercer mes.');
    }
    // «Lo sabré…» y la meta del último mes llevan el mismo número
    if (datos.loSabre && f.length === 3) {
      const mio = cifras(datos.loSabre), final = cifras(f[2][1]);
      if (!mio.length) avisos.push('«Lo sabré al acabar el trimestre si» no lleva ningún número en cifras.');
      else if (!mio.some((n) => final.includes(n))) avisos.push(`«Lo sabré al acabar el trimestre si» y la meta de ${f[2][0].toLowerCase()} no llevan el mismo número.`);
    }
  }
  if (sec[5] !== undefined) {
    // El título del 5 lleva las fechas de su semana con el año: la hoja se lee semanas después (aviso, para que las
    // hojas de antes sigan valiendo)
    if (!/\b\d{4}$/.test(heads[4][0].trim())) avisos.push('El título del apartado 5 lleva el año («… al 18 de diciembre de 2026»).');
    const acc = sec[5].split('\n').filter((l) => /^- \[[ xX]\] /.test(l));
    if (acc.length !== 3) errores.push(`Hay ${acc.length} acciones y son 3.`);
    acc.forEach((l, i) => largo(`Acción ${i + 1}`, l.slice(6), 120));
  }
  if (sec[6] !== undefined && !/^Lo reviso con: .+/m.test(sec[6])) errores.push('Falta «Lo reviso con: …» en el apartado 6.');
  if (sec[7] !== undefined) {
    const f = filas(sec[7]); datos.revisiones = f.length;
    const fechas = f.map((c) => fechaIso(c[0]));
    fechas.forEach((x, i) => { if (!x || x.malDia) errores.push(`Fecha del registro que no se entiende: «${f[i][0]}».`); });
    for (let i = 1; i < fechas.length; i++) if (typeof fechas[i] === 'string' && typeof fechas[i - 1] === 'string' && fechas[i] > fechas[i - 1]) errores.push('El registro va con la revisión más reciente arriba.');
    f.forEach((c) => { largo('Qué hice', c[1], 160); largo('Decisión', c[2], 160); });
    if (typeof fechas[0] === 'string' && typeof datos.ultimaRevision === 'string' && fechas[0] !== datos.ultimaRevision) errores.push('La «Última revisión» de arriba no coincide con la primera fila del registro.');
  }

  // El pie: el crédito siempre; la línea del evento, solo si la hoja se tocó por última vez hasta el 19/12/2026
  const pie = t.slice(t.lastIndexOf('\n---\n') + 1);
  if (!t.includes('\n---\n')) errores.push('Falta el pie (una línea «---» y el crédito).');
  const lineasPie = pie.split('\n').map((l) => l.trim());
  if (![CREDITO, ...CREDITOS_ANTES].some((c) => lineasPie.includes(c))) errores.push(`El pie lleva «${CREDITO}».`);
  if (!pie.includes(INSPIRADO) && !pie.includes(INSPIRADO_ANTES)) errores.push('El pie lleva la línea «Inspirado en…».');
  const tocada = datos.ultimaRevision && typeof datos.ultimaRevision === 'string' ? datos.ultimaRevision : datos.empezada;
  if (typeof tocada === 'string') {
    const toca = tocada <= ULTIMO_DIA_EVENTO;
    if (toca && !pie.includes(EVENTO) && !pie.includes(EVENTO_ANTES)) errores.push('Hasta el 19/12/2026, el pie lleva la línea del evento tal cual.');
    if (!toca && pie.includes('19 de diciembre de 2026')) errores.push('Desde el 20/12/2026, la línea del evento se quita.');
  }
  return { errores, avisos, datos };
}
