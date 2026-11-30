# Proponer una mejora

Platón es de código abierto: si al usarlo has echado algo en falta, puedes proponer el cambio con un *pull
request*. No hace falta saber programar. Pega en tu asistente:

> Quiero proponer una mejora a Platón siguiendo github.com/CardanSchool/platon

y te acompaña paso a paso (`AGENTS.md`, «Proponer una mejora»): te enseña qué se envía y no manda nada sin tu OK.
Necesitas una cuenta de GitHub.

## Qué aceptamos

- **Arreglos**: algo que el asistente hace mal o distinto de lo que dice `AGENTS.md`, una fecha mal calculada,
  la página que no pinta bien la tarjeta o el recorrido.
- **Textos más claros**: una pregunta que se entiende mal, un paso que se puede decir con menos palabras.
- **Casos que faltan**: una situación que las instrucciones no cubren (otro país, otro tipo de trabajo, una
  semana rara).

## Qué no

- Cambios que rompan el formato de la hoja (`src/hoja.mjs`): otras herramientas y la revisión del viernes la
  leen sin adivinar.
- Dependencias nuevas, llamadas a internet desde la página o pasos que pidan instalar algo.
- Cambios que hagan que el asistente consulte o guarde más datos de la persona.

## Antes de enviarlo

- Ni tu hoja de ruta ni nada tuyo (tu prioridad, tu empresa, tus horas) va en el cambio ni en el texto del
  *pull request*. Si pones un ejemplo, que sea inventado.
- Si tocas código o `AGENTS.md`: `npm test` (Node 18 o superior, sin dependencias). Si tocas `src/app`, también
  `npm run build`.
- Un cambio por *pull request*, con una frase que diga qué cambia y por qué.

Lo revisa el equipo de Cardan School. Te contestamos en el propio *pull request*; si no lo aceptamos, te decimos
por qué.

Si lo que has encontrado es un fallo de seguridad, no abras un *pull request* ni un issue: mira
[`SECURITY.md`](SECURITY.md).
