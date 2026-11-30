// La tarjeta que se comparte (1080 × 1350, 4:5): «Mi prioridad para el primer trimestre de 2027» y la prioridad,
// en una hoja recta. Mismo lenguaje que Builder Recap y ai-advent: papel, retícula, marcas de corte, gimbal de fondo,
// sin sombras y un solo acento. Solo lleva la prioridad: ni nombre, ni empresa, ni a qué renuncia.
const TW = 1080, TH = 1350, TM = 84, TCW = TW - 2 * TM;
const SERIF = '"Source Serif 4", Georgia, serif', MONO = '"Space Mono", ui-monospace, monospace';
const TINTA = '#1A1714', PAPEL = '#F2EDE6', APAGADO = '#6B6560', RAYA = '#DCD4C9', BLANCO = '#FFFFFF', ACENTO = '#C4693A';
const CREDITO = 'Hecho con Platón · www.cardanschool.com';
const LOCKUP = 232.49 / 31; // proporción del lockup horizontal
const logos = {};
let g = null; // el contexto del lienzo que se está pintando

function cargarLogos() {
  const A = { ...(window.ASSETS || {}), gimbal: window.GIMBAL_FONDO };
  return Promise.all(Object.keys(A).filter((k) => A[k]).map((k) => new Promise((res) => {
    const i = new Image(); i.onload = () => { logos[k] = i; res(); }; i.onerror = () => res(); i.src = A[k];
  })));
}
function cargarTipos() {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  return Promise.all(['600 60px "Source Serif 4"', '400 60px "Source Serif 4"', '400 20px "Space Mono"', '700 20px "Space Mono"'].map((f) => document.fonts.load(f).catch(() => {})));
}

function mono(txt, x, y, size, color, o = {}) {
  g.save(); g.font = `${o.peso || 400} ${size}px ${MONO}`;
  try { g.letterSpacing = `${size * (o.aire ?? 0.14)}px`; } catch { /* navegador sin letterSpacing en canvas */ }
  g.fillStyle = color; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  g.fillText(o.tal ? txt : txt.toLocaleUpperCase('es'), x, y); g.restore();
}
// Parte un texto en líneas que caben en maxW. Una palabra más ancha que la línea se corta por letras.
function partir(txt, maxW) {
  const out = []; let cur = '';
  for (let w of String(txt).split(/\s+/).filter(Boolean)) {
    while (g.measureText(w).width > maxW && w.length > 1) {
      let k = w.length - 1; while (k > 1 && g.measureText(w.slice(0, k) + '-').width > maxW) k--;
      if (cur) { out.push(cur); cur = ''; }
      out.push(w.slice(0, k) + '-'); w = w.slice(k);
    }
    const prueba = cur ? cur + ' ' + w : w;
    if (cur && g.measureText(prueba).width > maxW) { out.push(cur); cur = w; } else cur = prueba;
  }
  if (cur) out.push(cur); return out;
}
// El cuerpo más grande con el que el texto cabe en maxLineas. Si ni el menor cabe, recorta con «…».
function encajar(txt, peso, maxW, maxLineas, grande, chico) {
  let size = grande, lineas = [];
  for (; size >= chico; size -= 2) { g.font = `${peso} ${size}px ${SERIF}`; lineas = partir(txt, maxW); if (lineas.length <= maxLineas) return { size, lineas }; }
  size = chico; g.font = `${peso} ${size}px ${SERIF}`; lineas = partir(txt, maxW).slice(0, maxLineas);
  let ult = lineas[maxLineas - 1] || ''; while (ult.length > 1 && g.measureText(ult + '…').width > maxW) ult = ult.slice(0, -1);
  lineas[maxLineas - 1] = ult.trimEnd() + '…';
  return { size, lineas };
}
// Escribe líneas ya partidas; las palabras que caen dentro de `acento` van en el color de acento.
function escribir(lineas, size, peso, x, y, color, interlinea, acento) {
  g.save(); g.font = `${peso} ${size}px ${SERIF}`; g.textBaseline = 'alphabetic';
  let yy = y + size * 0.82, enAcento = false;
  for (const l of lineas) {
    let xx = x;
    for (const w of l.split(' ')) {
      if (acento && acento.inicio === w) enAcento = true;
      g.fillStyle = enAcento ? ACENTO : color; g.fillText(w, xx, yy); xx += g.measureText(w + ' ').width;
    }
    yy += size * interlinea;
  }
  g.restore(); return yy - size * 0.82;
}

function dibujarTarjeta(cv, prioridad, trimestre) {
  cv.width = TW; cv.height = TH; g = cv.getContext('2d');
  prioridad = conPuntoFinal(prioridad || '');
  if (prioridad) prioridad = prioridad.charAt(0).toLocaleUpperCase('es') + prioridad.slice(1);
  // Papel y retícula
  g.fillStyle = PAPEL; g.fillRect(0, 0, TW, TH);
  g.save(); g.globalAlpha = 0.045; g.strokeStyle = TINTA; g.lineWidth = 1; g.beginPath();
  for (let x = 72; x < TW; x += 72) { g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, TH); }
  for (let y = 72; y < TH; y += 72) { g.moveTo(0, y + 0.5); g.lineTo(TW, y + 0.5); }
  g.stroke(); g.restore();
  // Gimbal de fondo (marca): al 7 %, sangrando por la derecha
  if (logos.gimbal) { g.save(); g.globalAlpha = 0.07; g.drawImage(logos.gimbal, TW - 640, 420, 940, 940); g.restore(); }
  // Marcas de corte de 44 px a 40 px de cada esquina
  g.save(); g.globalAlpha = 0.4; g.strokeStyle = APAGADO; g.lineWidth = 1.5; g.beginPath();
  for (const [cx, cy, dx, dy] of [[40, 40, 1, 1], [TW - 40, 40, -1, 1], [40, TH - 40, 1, -1], [TW - 40, TH - 40, -1, -1]]) { g.moveTo(cx + dx * 44, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + dy * 44); }
  g.stroke(); g.restore();

  // Cabecera: los meses a la izquierda, la web a la derecha
  mono(`${mesesDe(trimestre)} ${trimestre.a}`, TM, 126, 18, APAGADO);
  mono('www.cardanschool.com', TW - TM, 126, 18, APAGADO, { align: 'right', tal: true, aire: 0.06 });

  // Titular en dos tonos: el trimestre, en el acento
  const titular = `Mi prioridad para el ${nombreTrimestre(trimestre)}`;
  const t = encajar(titular, 600, TCW, 3, 76, 56);
  const yHoja = escribir(t.lineas, t.size, 600, TM, 196, TINTA, 1.08, { inicio: ORDINALES[trimestre.t - 1] }) + 56;

  // La hoja con la prioridad
  const hHoja = TH - 250 - yHoja;
  g.fillStyle = BLANCO; g.fillRect(TM, yHoja, TCW, hHoja);
  g.strokeStyle = RAYA; g.lineWidth = 2; g.strokeRect(TM + 1, yHoja + 1, TCW - 2, hHoja - 2);
  const pad = 56;
  mono('Prioridad', TM + pad, yHoja + pad + 14, 16, APAGADO, { aire: 0.18 });
  const p = encajar(prioridad || 'Escribe tu prioridad', 400, TCW - 2 * pad, 6, 72, 40);
  const altoTexto = p.lineas.length * p.size * 1.18;
  const libre = hHoja - pad * 2 - 40;
  escribir(p.lineas, p.size, 400, TM + pad, yHoja + pad + 40 + Math.max(0, (libre - altoTexto) / 2), prioridad ? TINTA : APAGADO, 1.18);
  mono(`Revisión cada viernes`, TM + pad, yHoja + hHoja - pad + 4, 16, APAGADO, { aire: 0.18 });

  // Pie: con qué está hecha y quién firma
  g.fillStyle = TINTA; g.globalAlpha = 0.18; g.fillRect(TM, TH - 196, TCW, 2); g.globalAlpha = 1;
  const lw = 30 * LOCKUP;
  if (logos.lockupInk) g.drawImage(logos.lockupInk, TM, TH - 78 - 30, lw, 30);
  mono(CREDITO, TW - TM, TH - 78 - 6, 15, APAGADO, { tal: true, aire: 0.03, align: 'right' });
}
