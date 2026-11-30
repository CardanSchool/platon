// La página: lee el enlace que dio el asistente (#p=…&t=…), dibuja la tarjeta y prepara el aviso del viernes.
// Lo que escribe la persona se pinta siempre como texto (value, textContent o el lienzo), nunca como HTML.
const $ = (id) => document.getElementById(id);
const hoy = hoyLocal();
const enlace = leerEnlace(location.hash, hoy);
const campo = $('prioridad'), selector = $('trimestre'), lienzo = $('lienzo');

// Los trimestres que se pueden elegir: el que toca hoy y los tres siguientes, y el del enlace si es otro.
const opciones = [];
for (let q = trimestreDe(hoy), i = 0; i < 4; i++) {
  opciones.push(q);
  q = q.t === 4 ? { a: q.a + 1, t: 1 } : { a: q.a, t: q.t + 1 };
}
if (!opciones.some((q) => codigoTrimestre(q) === codigoTrimestre(enlace.trimestre))) opciones.unshift(enlace.trimestre);
for (const q of opciones) {
  const o = document.createElement('option');
  o.value = codigoTrimestre(q); o.textContent = `${mesesDe(q)} de ${q.a}`;
  selector.append(o);
}
selector.value = codigoTrimestre(enlace.trimestre);
campo.value = enlace.prioridad;

const metas = [1, 2, 3].map((i) => $(`meta-${i}`));
metas.forEach((m, i) => { m.value = enlace.metas[i]; });

const trimestreElegido = () => leerTrimestre(selector.value) || trimestreDe(hoy);
const mayuscula = (s) => s.charAt(0).toLocaleUpperCase('es') + s.slice(1);

// El recorrido: la prioridad, los tres hitos al final de cada mes y la semana de hoy. Todo como texto o posición.
function pintarRecorrido() {
  const q = trimestreElegido(), r = recorrido(q, hoy);
  $('ruta-meses').textContent = `${mesesDe(q)} de ${q.a}`;
  $('ruta-prioridad').textContent = mayuscula(conPuntoFinal(limpiar(campo.value)));
  $('ruta-pista').style.setProperty('--semanas', String(r.semanas));
  $('ruta-hecho').style.width = `${r.pos * 100}%`;
  r.hitos.forEach((h, i) => {
    const punto = $(`hito-${i + 1}`);
    punto.style.left = `${h.pos * 100}%`;
    punto.classList.toggle('pasado', r.fase === 'despues' || (r.fase === 'durante' && r.pos >= h.pos));
    $(`mes-${i + 1}`).textContent = i < 2 ? `${mayuscula(h.mes)} · hasta el ${h.fin.d}` : `${mayuscula(h.mes)} · al acabar el trimestre`;
  });
  const marca = $('ruta-hoy');
  marca.style.left = `${r.pos * 100}%`;
  marca.classList.toggle('inicio', r.pos < 0.2); marca.classList.toggle('final', r.pos > 0.8);
  $('ruta-hoy-texto').textContent = r.fase === 'antes' ? `Hoy · preparación, faltan ${r.faltan} ${r.faltan === 1 ? 'semana' : 'semanas'}` : `Hoy · ${r.texto}`;
  $('ruta-hoy').title = r.texto;
}

let listo = false;
function pintar() {
  $('cuenta').textContent = String(campo.value.length);
  pintarRecorrido();
  if (listo) dibujarTarjeta(lienzo, limpiar(campo.value), trimestreElegido());
  const { desde, hasta } = icsAviso({ hoy, trimestre: trimestreElegido() });
  $('aviso-fechas').textContent = `Cada viernes, del ${fechaLarga(desde)} al ${fechaLarga(hasta)}.`;
}
campo.addEventListener('input', pintar);
metas.forEach((m) => m.addEventListener('input', pintarRecorrido));
selector.addEventListener('change', pintar);

function descargar(blob, nombre) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = nombre;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const nombrePng = () => `mi-prioridad-${codigoTrimestre(trimestreElegido())}.png`;
$('descargar').addEventListener('click', () => lienzo.toBlob((b) => b && descargar(b, nombrePng()), 'image/png'));

// Compartir: solo donde el navegador sabe compartir archivos (sobre todo en el móvil).
const compartir = $('compartir');
try {
  if (navigator.canShare && navigator.canShare({ files: [new File([''], 'x.png', { type: 'image/png' })] })) compartir.hidden = false;
} catch { /* sin compartir archivos */ }
compartir.addEventListener('click', () => lienzo.toBlob((b) => {
  if (!b) return;
  navigator.share({ files: [new File([b], nombrePng(), { type: 'image/png' })] }).catch(() => {});
}, 'image/png'));

$('ics').addEventListener('click', () => {
  const { texto } = icsAviso({ hoy, trimestre: trimestreElegido(), hora: $('hora').value });
  descargar(new Blob([texto], { type: 'text/calendar;charset=utf-8' }), 'revision-viernes.ics');
});

// Copiar las frases
for (const b of document.querySelectorAll('[data-copiar]')) {
  b.addEventListener('click', () => {
    const txt = $(b.dataset.copiar).textContent;
    const hecho = () => { b.textContent = 'Copiada'; setTimeout(() => { b.textContent = 'Copiar'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(hecho, () => {});
  });
}

// El pie: mientras dura el calendario de adviento, «Día 1 del calendario…»; después se queda el texto fijo.
const adviento = lineaAdviento(hoy);
if (adviento.durante) {
  const p = $('adviento'), a = p.querySelector('a');
  a.textContent = adviento.enlace; p.textContent = adviento.texto; p.append(a, '.');
}

// Con prioridad en el enlace, la tarjeta va primero; sin ella, primero las frases.
$('tarjeta').hidden = false; $('recorrido').hidden = false; $('aviso').hidden = false;
if (enlace.prioridad) document.body.classList.add('con-tarjeta');
pintar();
Promise.all([cargarLogos(), cargarTipos()]).then(() => { listo = true; pintar(); });
