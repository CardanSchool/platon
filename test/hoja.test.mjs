// La hoja de ejemplo cumple el formato, el formato de AGENTS.md es el mismo que lee el código, y el lector caza
// los fallos habituales.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { leerHoja, APARTADOS, CREDITO, CREDITOS_ANTES, INSPIRADO, INSPIRADO_ANTES, EVENTO, EVENTO_ANTES, VERBOS_DE_APRENDER, fechaIso, cifras } from '../src/hoja.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const ejemplo = rd('ejemplo', 'hoja-de-ruta.md');

test('la hoja de ejemplo cumple el formato', () => {
  const { errores, datos } = leerHoja(ejemplo);
  assert.deepEqual(errores, []);
  assert.deepEqual(datos.trimestre, { a: 2027, t: 1 });
  assert.equal(datos.ultimaRevision, '2026-12-11');
  assert.equal(datos.revisiones, 2);
});

test('en el ejemplo, «Lo sabré…» lleva una cifra y es la misma que la de la meta de marzo', () => {
  const { avisos, datos } = leerHoja(ejemplo);
  const marzo = datos.metas[2];
  assert.equal(marzo.mes, 'Marzo');
  assert.ok(cifras(datos.loSabre).length > 0, `«Lo sabré…» sin cifra: ${datos.loSabre}`);
  assert.equal(cifras(datos.loSabre)[0], cifras(marzo.meta)[0], `«${datos.loSabre}» y «${marzo.meta}» no llevan la misma cifra`);
  assert.deepEqual(avisos, []);
  // Lo que encontró quien lo probó: «varios» con una meta de 3, y un número que no es el de la meta
  const con = (texto) => leerHoja(ejemplo.replace(/(- \*\*Lo sabré al acabar el trimestre si:\*\* ).+/, `$1${texto}`)).avisos;
  assert.ok(con('tengo varios prototipos probados.').some((a) => a.includes('ningún número')));
  assert.ok(con('tengo 5 prototipos probados.').some((a) => a.includes('el mismo número')));
});

test('en el ejemplo, cada meta es un escalón que se puede contar y la de marzo es «Lo sabré…»', () => {
  const { avisos, datos } = leerHoja(ejemplo);
  assert.deepEqual(avisos, []);
  const n = datos.metas.map((m) => Number(cifras(m.meta)[0]));
  assert.ok(n.every((x) => x > 0), `cada meta lleva su número: ${n}`);
  assert.ok(n[0] < n[1] && n[1] < n[2], `las metas suben de mes a mes: ${n}`);
  for (const m of datos.metas) {
    assert.doesNotMatch(m.meta, VERBOS_DE_APRENDER, `«${m.meta}» es aprender algo, no algo que se vea`);
    assert.ok(cifras(m.comprobar).length || /enlace|se abre|enviad|publicad/i.test(m.comprobar), `«${m.comprobar}» no dice qué vería otra persona`);
  }
  // La de marzo es «Lo sabré…» dicha como meta: el mismo número y las mismas palabras
  const palabras = (t) => new Set(t.toLowerCase().match(/\p{L}{5,}/gu));
  const marzo = palabras(datos.metas[2].meta), sabre = [...palabras(datos.loSabre)];
  assert.equal(cifras(datos.metas[2].meta)[0], cifras(datos.loSabre)[0]);
  assert.ok(sabre.filter((w) => marzo.has(w)).length / sabre.length >= 0.8, `marzo («${datos.metas[2].meta}») no es «${datos.loSabre}»`);
  // El lector avisa de una meta de aprender, de una sin número y de unas metas que no suben
  const con = (de, a) => leerHoja(ejemplo.replace(de, a)).avisos;
  assert.ok(con('| Enero | 2 ideas probadas con un prototipo propio |', '| Enero | Aprender a prototipar con IA |').some((a) => a.includes('aprender algo')));
  assert.ok(con('| Enero | 2 ideas probadas con un prototipo propio |', '| Enero | Unas ideas probadas con prototipo |').some((a) => a.includes('ningún número')));
  assert.ok(con('| Febrero | 5 ideas', '| Febrero | 1 ideas').some((a) => a.includes('no suben')));
});

test('AGENTS.md pide metas que se puedan contar, cuadra la renuncia con las horas, nombra el método y avisa del viernes', () => {
  const a = rd('AGENTS.md').replace(/\r\n/g, '\n'), plano = a.replace(/\s+/g, ' ');
  for (const t of ['la del tercer mes es exactamente «Lo sabré…»', 'algo que otra persona podría ver o contar', '**Nunca «aprender X»',
    'cuadra la prioridad con lo que deja de hacer', 'cuántas horas a la semana le devuelve', 'el método del libro «Recalculando ruta»',
    'no copies textos del libro', 'No hagas de coach']) assert.ok(plano.includes(t), `AGENTS.md: falta «${t}»`);
  const primer = a.slice(a.indexOf('### 2.1 Primer mensaje'), a.indexOf('### 2.2 ')).replace(/\s+/g, ' ');
  assert.ok(primer.includes('cada viernes la revisaréis juntos') && primer.includes('Recalculando ruta'), 'el primer mensaje avisa del viernes y nombra el método');
  // El evento: en el pie y sugerido en el último mensaje, hasta el 19/12; el crédito, la última línea y corta
  const ultimo = a.slice(a.indexOf('### 2.10 '), a.indexOf('## 3. ')).replace(/\s+/g, ' ');
  assert.ok(ultimo.includes('quizá te sirva') && ultimo.includes('[apúntate](https://www.beproduct.es/'), 'el último mensaje sugiere el evento');
  assert.ok(EVENTO.startsWith('Si estás buscando') && !/^¿/.test(EVENTO), 'el evento, como sugerencia');
  const plantilla = a.slice(a.indexOf('```markdown'), a.indexOf('```', a.indexOf('```markdown') + 3)).trimEnd().split('\n');
  assert.equal(plantilla[plantilla.length - 1], CREDITO, 'el crédito es la última línea de la hoja');
  assert.ok(CREDITO.replace(/\(.*\)/, '').length <= 45, 'el crédito, corto');
  assert.ok(rd('README.md').includes(INSPIRADO), 'el README da la misma mención');
});

test('AGENTS.md enseña el mismo formato que lee el código', () => {
  const a = rd('AGENTS.md');
  for (const t of APARTADOS) assert.ok(a.includes(`## ${t}`), `AGENTS.md no lleva el apartado «${t.trim()}»`);
  for (const l of [CREDITO, INSPIRADO, EVENTO]) assert.ok(a.includes(l), `AGENTS.md no lleva tal cual: ${l.slice(0, 50)}…`);
  for (const r of ['Prioridad', 'Para qué', 'Lo sabré al acabar el trimestre si']) assert.ok(a.includes(`- **${r}:**`));
});

test('las fechas se comprueban con su día de la semana', () => {
  assert.equal(fechaIso('viernes 4 de diciembre de 2026'), '2026-12-04');
  assert.deepEqual(fechaIso('jueves 4 de diciembre de 2026'), { malDia: 'jueves 4 de diciembre de 2026' });
});

test('el lector caza los fallos habituales', () => {
  const caso = (de, a, espera) => {
    const { errores } = leerHoja(ejemplo.replace(de, a));
    assert.ok(errores.some((e) => e.includes(espera)), `esperaba «${espera}» y salió: ${errores.join(' | ')}`);
  };
  caso('## 6. Cuándo cambio de plan', '## 6. Mi regla para cambiar de plan', 'apartado 6');
  caso('· enero–marzo de 2027', '· febrero–abril de 2027', 'trimestre natural');
  caso('- **Prioridad:** probar', `- **Prioridad:** ${'x'.repeat(120)} probar`, 'Prioridad:');
  caso('| Pendiente |\n| Febrero', '| Hecha |\n| Febrero', 'Estado');
  caso('- [ ] Escribir las tres preguntas que haré a quien lo pruebe.\n', '', 'acciones y son 3');
  caso('Viernes 11 de diciembre de 2026 |', 'Jueves 11 de diciembre de 2026 |', 'no se entiende');
  caso(CREDITO, 'Hecho con Platón', 'El pie lleva');
  caso(EVENTO, '', 'línea del evento');
  // Las hojas hechas con el pie de antes siguen valiendo
  const vieja = ejemplo.replace(EVENTO, EVENTO_ANTES).replace(INSPIRADO, INSPIRADO_ANTES).replace(CREDITO, CREDITOS_ANTES[1]);
  assert.deepEqual(leerHoja(vieja).errores, []);
  // Después del 19/12, la línea del evento sobra
  const tarde = ejemplo.replace('Última revisión: viernes 11 de diciembre de 2026', 'Última revisión: viernes 8 de enero de 2027')
    .replace('| Viernes 11 de diciembre de 2026 |', '| Viernes 8 de enero de 2027 | x | y |\n| Viernes 11 de diciembre de 2026 |');
  assert.ok(leerHoja(tarde).errores.some((e) => e.includes('se quita')));
});
