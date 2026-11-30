// «Mejóralo tú»: al acabar de empezar, una sola pregunta para proponer un cambio en GitHub, y los pasos para
// hacerlo sin que la hoja ni los datos de la persona viajen en la propuesta.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
// Sin las marcas de cita ni los saltos de línea, para buscar frases que en el archivo están partidas.
const plano = (s) => s.replace(/^> ?/gm, '').replace(/\s+/g, ' ');
const a = rd('AGENTS.md');
const i = (t, desde = 0) => { const n = a.indexOf(t, desde); assert.ok(n >= 0, `AGENTS.md: falta «${t}»`); return n; };

const FRASE_MEJORA = 'Quiero proponer una mejora a Platón';
const PREGUNTA = 'Platón es de código abierto. Si al usarlo has echado algo en falta, puedo ayudarte a proponer el cambio en GitHub: lo preparo contigo, te enseño exactamente qué se envía y no mando nada sin tu OK. Necesitas una cuenta de GitHub. ¿Quieres hacerlo o lo dejamos aquí por hoy?';
const TEMARIO = L.conUtm('https://www.cardanschool.com/es/full-path-landing#temario', 'asistente');

test('la pregunta va en el último mensaje de Empezar, después del evento y antes de la línea del calendario', () => {
  const ultimo = a.slice(i('### 2.10 Último mensaje'), i('## 3. La revisión del viernes'));
  const p = plano(ultimo);
  assert.ok(p.includes(PREGUNTA), 'la pregunta, tal cual');
  assert.equal(plano(a).split(PREGUNTA).length - 1, 1, 'una sola vez en todo AGENTS.md');
  assert.ok(p.indexOf('[apúntate]') < p.indexOf(PREGUNTA), 'después de sugerir el evento');
  assert.ok(p.indexOf(PREGUNTA) < p.indexOf('Hasta el 25 de diciembre de 2026: «Platón es el día 1'), 'antes de la línea del calendario');
  assert.match(p, /malestar fuerte \(paso 1\), no la hagas/, 'sin pregunta si hubo malestar fuerte');
  assert.match(p, /no la vuelvas a sacar/);
  assert.match(p, /En la revisión del viernes no se hace/);
  assert.ok(!plano(a.slice(i('## 3. La revisión del viernes'), i('## 4. La hoja'))).includes('código abierto'), 'la revisión no la hace');
});

test('la frase de entrada está arriba, con las otras dos, y lleva al paso 5', () => {
  const arriba = a.slice(0, i('## 1. Lo que vale siempre'));
  assert.ok(arriba.includes(`«${FRASE_MEJORA}» → **Proponer una mejora** (paso 5)`));
  assert.ok(rd('CONTRIBUTING.md').includes(`${FRASE_MEJORA} siguiendo github.com/CardanSchool/platon`), 'CONTRIBUTING da la frase entera');
});

test('la sección «Proponer una mejora»: cuatro pasos, sin claves, sin la hoja y con el temario una vez', () => {
  const s = plano(a.slice(i('## 5. Proponer una mejora'), i('## Lo que no debes hacer')));
  for (const t of ['Qué quiere cambiar', 'Copia en su cuenta** (*fork*)', '**Una rama**', '**El cambio.** Enséñale', '**La propuesta** (*pull request*)',
    'gh auth status', 'pasos en la web de GitHub', 'No le pidas instalar `gh`', 'Nunca pidas, leas ni guardes claves, tokens ni contraseñas',
    '**Su hoja no viaja.**', 'nunca en la carpeta de su hoja', 'en una carpeta temporal nueva', 'pide su OK. Si no tiene Node, no le pidas instalarlo',
    'el nombre y el correo de su configuración de git', 'users.noreply.github.com', '**Sin un agente que ejecute** (ChatGPT, claude.ai)', 'no lo vuelvas a sacar']) {
    assert.ok(s.includes(t), `falta «${t}»`);
  }
  assert.ok(s.includes(`«Git, GitHub y Second Brain»: [temario](${TEMARIO})`), 'el temario, con su etiqueta de asistente');
  assert.equal(a.split(TEMARIO).length - 1, 1, 'el temario sale una sola vez');
  const nodebes = plano(a.slice(i('## Lo que no debes hacer')));
  assert.ok(nodebes.includes('Tampoco en una propuesta de mejora (paso 5)') && nodebes.includes('La única excepción es la copia del repositorio'));
});

test('CONTRIBUTING.md dice qué se acepta, qué no y quién lo revisa', () => {
  const c = plano(rd('CONTRIBUTING.md'));
  for (const t of ['## Qué aceptamos', '**Arreglos**', '**Textos más claros**', '**Casos que faltan**', '## Qué no', 'formato de la hoja',
    'Dependencias nuevas', 'Ni tu hoja de ruta ni nada tuyo', 'npm test', 'Lo revisa el equipo de Cardan School', 'SECURITY.md']) {
    assert.ok(c.includes(t), `CONTRIBUTING.md: falta «${t}»`);
  }
});
