# Platón · Tu prioridad del trimestre, revisada cada viernes

**Una herramienta abierta de [Cardan School](https://www.cardanschool.com/es?utm_source=platon&utm_medium=readme&utm_campaign=adviento-2026) · YOUR AI-NATIVE SCHOOL.**

Platón te ayuda a elegir **una prioridad para el trimestre** con el asistente de IA que ya usas para trabajar, y
la revisa contigo cada viernes para que no se quede en un propósito. Tu asistente te hace tres preguntas y deja en
tu ordenador tu **hoja de ruta**: una página con tu prioridad, a qué renuncias, una meta por mes y las acciones de
esta semana.

Pega esto en Claude, ChatGPT, Gemini o el agente que uses en tu ordenador:

```
Haz mi hoja de ruta siguiendo github.com/CardanSchool/platon
```

Y cada viernes, con tu hoja adjunta:

```
Haz mi revisión de la semana siguiendo github.com/CardanSchool/platon
```

**In English.** Platón helps you pick one priority for the quarter with the AI assistant you already use, and
reviews it with you every Friday. It leaves a one-page plan on your computer. For now the instructions and the
plan are in Spanish.

## Qué sale

| | |
|---|---|
| **Tu hoja de ruta** | `hoja-de-ruta.md`: tu prioridad y para qué, a qué renuncias, tus horas a la semana, una meta por mes, tres acciones para esta semana, cuándo cambias de plan y el registro de cada revisión |
| **Tu tarjeta** | «Mi prioridad para el primer trimestre de 2027», para compartir si quieres. Solo lleva la prioridad |
| **Tu recorrido** | En la misma página, el trimestre de un vistazo: tu prioridad, las tres metas como hitos al final de cada mes y la semana en la que estás |
| **El aviso del viernes** | Un archivo de calendario que se repite cada viernes con la frase de la revisión. Vale en Google Calendar, Outlook y el calendario de Apple |

Hay una hoja completa, de una persona inventada, en [`ejemplo/hoja-de-ruta.md`](ejemplo/hoja-de-ruta.md), y su
tarjeta:

![La tarjeta de la hoja de ejemplo](docs/img/tarjeta-ejemplo.png)

## Cómo funciona

Tu asistente lee este repo y sigue [`AGENTS.md`](AGENTS.md), que aplica a un trimestre el método del libro
«Recalculando ruta» ([recalculandoruta.org](https://recalculandoruta.org)): metas que otra persona puede ver o
contar, cada mes un escalón hacia la del último, y decisiones con lo que pasa cada viernes.

1. **Empezar (unos cinco minutos).** Tres preguntas, de una en una: qué quieres que sea distinto al acabar el
   trimestre y para qué, cuántas horas a la semana puedes dedicarle de verdad y qué vas a dejar de hacer. Con eso
   te propone la hoja y la ajustáis juntos; si lo que dejas de hacer no te da las horas que pide la prioridad,
   te lo dice. Al empezar no mira nada tuyo. Si después quieres afinarla, te dice
   qué podría consultar para preguntarte menos (tu calendario, tus tareas, tu CV) y solo lo mira si dices que sí,
   fuente por fuente.
2. **Cada viernes (unos diez minutos).** Lee tu hoja y te pregunta solo lo que no puede saber: qué hiciste, qué
   se ha movido, qué te frena y cómo estás. La hoja se queda con una decisión y tres acciones para la semana
   siguiente.
3. **A final de mes y de trimestre**, la revisión mira si se cumplió la meta y si sigue siendo tu prioridad.

Si tu asistente puede escribir en tu ordenador (Claude Code, Codex, Cursor), guarda la hoja en una carpeta.
Si es un chat, te la da para descargar o para copiar, y el viernes se la vuelves a dar: Platón no se fía de la
memoria del asistente.

La tarjeta, el recorrido y el aviso salen de una página sin servidor:
[cardanschool.github.io/platon](https://cardanschool.github.io/platon/). Tu asistente te da el enlace con tu
prioridad y tus metas dentro.

## Qué lee y qué no

- **No hay que instalar nada.** Tu asistente solo lee estas instrucciones y escribe un archivo de texto.
- **Solo consulta lo que autorizas**, y lo usa para preguntarte mejor: no lo copia en la hoja.
- **No te pide** nombres, empresa, sueldo, ahorros ni salud. Si los cuentas, no van en la hoja ni en la tarjeta.
- **Nosotros no vemos nada.** La hoja vive en tu ordenador. La página de la tarjeta no envía nada: tu prioridad
  y tus metas van detrás del `#` del enlace, que no sale de tu navegador.
- **No es terapia.** Si en algún momento aparece malestar fuerte, el asistente te recomienda hablar con alguien de
  confianza o con un profesional (en España, el 024).

## Preguntas frecuentes

**¿Qué es Platón?**
Una herramienta abierta de Cardan School para elegir una prioridad para el trimestre con el asistente de IA que
ya usas, y revisarla con él cada viernes. Lo que sale es tu hoja de ruta: una página, `hoja-de-ruta.md`, que se
queda en tu ordenador.

**¿Con qué asistentes funciona?**
Con el que ya uses: Claude, ChatGPT, Gemini o un agente que trabaje en tu ordenador, como Claude Code, Codex o
Cursor. Le pegas la frase «Haz mi hoja de ruta siguiendo github.com/CardanSchool/platon». Si puede escribir
archivos, guarda la hoja en una carpeta; si es un chat, te la da para descargar o para copiar.

**¿Cuánto se tarda?**
Empezar, unos cinco minutos: son tres preguntas, de una en una (qué quieres que sea distinto al acabar el
trimestre y para qué, cuántas horas a la semana puedes dedicarle de verdad y qué vas a dejar de hacer). La
revisión de cada viernes, unos diez minutos.

**¿Qué es la revisión del viernes?**
Cada viernes le das tu hoja al asistente con la frase «Haz mi revisión de la semana siguiendo
github.com/CardanSchool/platon». Te pregunta solo lo que no puede saber: qué hiciste de las tres acciones, qué
se ha movido, qué te frena y cómo estás. La hoja se queda con una decisión y tres acciones para la semana
siguiente. A final de mes mira si se cumplió la meta y, a final de trimestre, si sigue siendo tu prioridad.

**¿Qué trimestre cubre?**
El trimestre natural en curso, o el siguiente si quedan menos de seis semanas para que acabe: quien empieza en
diciembre de 2026 hace el de enero–marzo de 2027. Las semanas que haya antes cuentan como preparación.

**¿Qué guarda y qué envía?**
La hoja es un archivo de texto en tu ordenador: Cardan School no la recibe ni la ve. La página de la tarjeta no
envía nada: tu prioridad y tus metas van detrás del `#` del enlace, que no llega al servidor. El asistente no te pide nombres,
empresa, sueldo, ahorros, deudas ni salud y, si se los cuentas, no los escribe en la hoja. Al empezar no consulta
nada tuyo; al afinar la hoja o en la revisión solo mira lo que autorices, fuente por fuente. Lo que le cuentas a
tu asistente lo trata tu asistente, como cualquier otra conversación con él.

**¿Qué son la tarjeta y el aviso del viernes?**
La tarjeta es una imagen para compartir tu prioridad, si quieres: solo lleva la prioridad. Debajo, la página
dibuja tu recorrido del trimestre con las tres metas como hitos y la semana en la que estás. El aviso es un archivo
de calendario (`.ics`) que se repite cada viernes hasta el último del trimestre, con la frase de la revisión
dentro. Los dos salen de la página cardanschool.github.io/platon, que funciona sin servidor.

**¿Cuánto cuesta?**
Nada. Es de código abierto, con licencia MIT, y no hay que instalar nada: funciona con el asistente que ya
tienes.

## Para desarrollar

```
npm run build   # regenera docs/index.html desde src/
npm test        # sin dependencias ni red; Node 18 o superior
```

- `AGENTS.md`: lo que hace el asistente. Es el producto.
- `src/app/`: la página de la tarjeta y del aviso (`logica.js`, `tarjeta.js`, `pagina.js`). No son módulos:
  `src/build.mjs` los junta en un solo HTML autónomo, `docs/index.html`.
- `src/hoja.mjs`: lee una hoja de ruta y dice qué no cumple. Es el formato de la hoja escrito como código, para
  quien quiera leerla desde otra herramienta.
- `test/`: los tests, incluido que la hoja de ejemplo cumple el formato y que la página no carga nada de fuera.

¿Has echado algo en falta? Pega en tu asistente «Quiero proponer una mejora a Platón siguiendo
github.com/CardanSchool/platon» y te ayuda a proponer el cambio. Qué aceptamos, en [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Créditos

Inspirado en el método de [recalculandoruta.org](https://recalculandoruta.org) y [www.beproduct.es](https://www.beproduct.es).
Hecho por [Cardan School](https://www.cardanschool.com/es?utm_source=platon&utm_medium=readme&utm_campaign=adviento-2026).

Código con licencia [MIT](LICENSE). Las tipografías (Inter, Source Serif 4 y Space Mono) tienen la suya, SIL Open
Font License 1.1 ([`licenses/`](licenses/)). Los logos de Cardan School no entran en la licencia.

## Más herramientas de Cardan School

- [Builder Recap](https://github.com/CardanSchool/builder-recap): tu año construyendo con IA, en tarjetas para
  compartir.
- [El calendario de adviento de Cardan School](https://www.cardanschool.com/adviento?utm_source=platon&utm_medium=readme&utm_campaign=adviento-2026): Platón es el día 1. Cada
  día, una herramienta nueva en www.cardanschool.com/adviento.
