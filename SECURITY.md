# Seguridad

Si encuentras un fallo de seguridad (por ejemplo, un enlace de tarjeta que consigue ejecutar código en la página
de quien lo abre), **no abras un issue público**. Usa «Report a vulnerability» en la pestaña Security de este
repositorio: el informe nos llega solo a nosotros.

Lo que la herramienta promete, y que está escrito como tests:

- La página de la tarjeta y del aviso no tiene dependencias ni hace ninguna llamada a internet.
- Lo que llega por el enlace se pinta siempre como texto, nunca como HTML.
- La prioridad va detrás del `#` del enlace: no sale del navegador de quien lo abre.
- Las instrucciones (`AGENTS.md`) no piden instalar nada, solo consultan lo que la persona autoriza y no
  escriben en la hoja nombres, empresa, sueldo, ahorros ni salud.

Si ves que un asistente, siguiendo `AGENTS.md`, hace algo que esas instrucciones no permiten (subir la hoja a
algún sitio, leer algo sin permiso), cuéntanoslo igual: lo arreglamos en las instrucciones.

Respondemos en cuanto podamos y te contamos qué vamos a hacer.
