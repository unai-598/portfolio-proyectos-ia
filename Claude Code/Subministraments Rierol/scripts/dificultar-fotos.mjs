// Hace difíciles de leer las fotos P094, P095, P096, P098 y P100 de la prueba, sin llamar a ninguna IA ni gastar.
// Separa la tinta del papel, deforma solo la tinta (letra temblorosa, apretada y con trazos perdidos) y empeora la foto
// (poca luz, sombra, desenfoque, movimiento y compresión de WhatsApp). Siempre da el mismo resultado.
//   node scripts/dificultar-fotos.mjs [P094 ...]
// Parte de scripts/output/anteriores/{id}-ronda1.png y guarda evaluacion/pedidos/{id}.webp.
import sharp from 'sharp';
import path from 'node:path';

const RAIZ = path.join(import.meta.dirname, '..');
const W = 1200, H = 1600;
// hoja: contorno de la zona escrita. letra: fuerza de la deformación de cada letra (px). palabra: ondulación del renglón (px).
// ancho: cuánto se aprietan las letras. seca: trazos perdidos (0 a 1). luz, contraste, foco (px), movido (px), ruido.
const FOTOS = {
  P094: { hoja: [[85, 185], [1040, 150], [1095, 900], [1130, 1400], [110, 1400]], semilla: 61, letra: 14, palabra: 15, ancho: 0.76, seca: 0.4, luz: 0.7, contraste: 0.72, foco: 1.7, movido: 7, angulo: 0.3, ruido: 13, sombra: [0.5, 1, 1000, 0.55] },
  P095: { hoja: [[108, 188], [1034, 145], [1078, 434], [1143, 1230], [101, 1230]], semilla: 11, letra: 15, palabra: 16, ancho: 0.72, seca: 0.4, luz: 0.72, contraste: 0.72, foco: 1.6, movido: 7, angulo: 0.5, ruido: 13, sombra: [0.2, 1, 620, 0.55] },
  P096: { hoja: [[108, 101], [1085, 29], [1117, 362], [1143, 1128], [87, 1128]], semilla: 23, letra: 13, palabra: 13, ancho: 0.75, seca: 0.4, luz: 0.85, contraste: 0.72, foco: 2, movido: 8, angulo: 0.2, ruido: 10, sombra: [1, 0.3, 900, 0.7] },
  P098: { hoja: [[65, 195], [976, 101], [1013, 362], [1092, 926], [1157, 1302], [101, 1316]], semilla: 37, letra: 15, palabra: 15, ancho: 0.74, seca: 0.4, luz: 0.8, contraste: 0.72, foco: 1.8, movido: 7, angulo: -0.6, ruido: 12, sombra: [1, 1, 1150, 0.45] },
  P100: { hoja: [[60, 118], [1085, 30], [1148, 897], [1165, 1400], [85, 1400]], semilla: 41, letra: 14, palabra: 15, ancho: 0.74, seca: 0.4, luz: 0.75, contraste: 0.72, foco: 1.6, movido: 6, angulo: 0.9, ruido: 12, sombra: [-0.4, 1, 700, 0.6] },
};

const azar = (n) => { let t = (n + 0x6d2b79f5) | 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const nudo = (x, y, s) => azar(Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177));
/** Ruido suave entre -1 y 1, con manchas de unos `t` px. */
function ruido(x, y, t, s) {
  x /= t; y /= t;
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const m = (p, q, k) => p + (q - p) * k;
  return m(m(nudo(i, j, s), nudo(i + 1, j, s), a), m(nudo(i, j + 1, s), nudo(i + 1, j + 1, s), a), b) * 2 - 1;
}
const suave = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function dentro(x, y, p) {
  let d = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) d = !d;
  return d;
}

async function hacer(id) {
  const f = FOTOS[id];
  const base = sharp(path.join(RAIZ, `scripts/output/anteriores/${id}-ronda1.png`)).resize(W, H, { fit: 'cover' }).removeAlpha();
  const foto = await base.clone().raw().toBuffer();
  // Tinta = lo que es bastante más oscuro que el papel de alrededor (las rayas de la libreta son más claras y se quedan).
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = Math.min(foto[i * 3], foto[i * 3 + 1]);
  const fondo = await sharp(foto, { raw: { width: W, height: H, channels: 3 } }).median(41).blur(6).raw().toBuffer();
  const tinta = new Float32Array(W * H), papel = Float32Array.from(foto);
  const hoja = new Uint8Array(W * H);
  let x0 = W, x1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (!dentro(x, y, f.hoja)) continue;
    hoja[i] = 1;
    const claro = Math.min(fondo[i * 3], fondo[i * 3 + 1]);
    tinta[i] = suave((claro - lum[i]) / claro, 0.16, 0.42);
    if (tinta[i] > 0.6) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  }
  // Se borra la tinta del papel (con un margen de 3 px) y se rellena con el papel de alrededor.
  for (let y = 3; y < H - 3; y++) for (let x = 3; x < W - 3; x++) {
    const i = y * W + x;
    if (!hoja[i]) continue;
    let m = 0;
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) m = Math.max(m, tinta[i + b * W + a]);
    const k = suave(m, 0.02, 0.3);
    if (k) for (let c = 0; c < 3; c++) papel[i * 3 + c] = foto[i * 3 + c] * (1 - k) + (fondo[i * 3 + c] + 3 * ruido(x, y, 2, 5)) * k;
  }
  const leer = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y);
    if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return 0;
    const u = x - i, v = y - j, k = j * W + i;
    return (tinta[k] * (1 - u) + tinta[k + 1] * u) * (1 - v) + (tinta[k + W] * (1 - u) + tinta[k + W + 1] * u) * v;
  };
  const s = f.semilla, sal = Buffer.alloc(W * H * 3);
  const [sx, sy, corte, fuerza] = f.sombra;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    let t = 0;
    if (hoja[i]) {
      const ox = x0 + (x - x0) / f.ancho;
      const dx = f.letra * (ruido(x, y, 46, s) + 0.22 * ruido(x, y, 20, s + 1)) + f.palabra * ruido(x, y, 120, s + 2);
      const dy = f.letra * (1.1 * ruido(x, y, 42, s + 3) + 0.2 * ruido(x, y, 19, s + 4)) + f.palabra * 1.3 * ruido(x, y, 170, s + 5);
      t = leer(ox + dx, y + dy);
      const falta = suave(ruido(x, y, 34, s + 6) + 0.5 * ruido(x, y, 9, s + 7), 0.05, 0.75);
      t *= 1 - f.seca * falta;
    }
    const sombra = 1 - (1 - fuerza) * suave(sx * x + sy * y + 40 * ruido(x, y, 260, s + 8), corte - 60, corte + 60);
    for (let c = 0; c < 3; c++) {
      const p = papel[i * 3 + c];
      sal[i * 3 + c] = Math.max(0, Math.min(255, p * (1 - t * f.contraste * [1, 0.98, 0.78][c]) * f.luz * sombra));
    }
  }
  // Movimiento: media de varias copias desplazadas en una dirección.
  const mov = new Float32Array(W * H * 3), n = f.movido;
  for (let k = 0; k < n; k++) {
    const a = Math.round((k - n / 2) * Math.cos(f.angulo)), b = Math.round((k - n / 2) * Math.sin(f.angulo));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const o = (Math.min(H - 1, Math.max(0, y + b)) * W + Math.min(W - 1, Math.max(0, x + a))) * 3, i = (y * W + x) * 3;
      mov[i] += sal[o] / n; mov[i + 1] += sal[o + 1] / n; mov[i + 2] += sal[o + 2] / n;
    }
  }
  const desenfocada = await sharp(Buffer.from(Uint8Array.from(mov)), { raw: { width: W, height: H, channels: 3 } }).blur(f.foco).raw().toBuffer();
  for (let i = 0; i < W * H; i++) {
    const g = (azar(i * 7 + s) + azar(i * 7 + s + 99991) - 1) * f.ruido;
    for (let c = 0; c < 3; c++) desenfocada[i * 3 + c] = Math.max(0, Math.min(255, desenfocada[i * 3 + c] + g + (azar(i * 21 + c) - 0.5) * f.ruido * 0.5));
  }
  const jpg = await sharp(desenfocada, { raw: { width: W, height: H, channels: 3 } }).resize(900, 1200).jpeg({ quality: 45 }).toBuffer();
  const info = await sharp(jpg).resize(W, H).webp({ quality: 80 }).toFile(path.join(RAIZ, `evaluacion/pedidos/${id}.webp`));
  console.log(`${id} hecha · ${Math.round(info.size / 1024)} KB`);
}

for (const id of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(FOTOS)) await hacer(id);
