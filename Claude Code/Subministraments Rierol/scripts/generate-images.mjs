// Uso: node scripts/generate-images.mjs <ruta> [<ruta> ...]   (p. ej. home/hero carta/arroz-negro)
//      node scripts/generate-images.mjs --list                    lista las imágenes de ASSETS.md y si ya existen
//      node scripts/generate-images.mjs --prompt <ruta>...         muestra el prompt sin llamar a la API
//      node scripts/generate-images.mjs --process-only <ruta>...   rehace el WebP desde el master
// Los prompts salen de ASSETS.md (fuente única). Límites: calidad media, tope de generaciones
// (línea «**Tope de generaciones:** N» de ASSETS.md; si no está, 3 x nº de imágenes), máximo 3 intentos por imagen, secuencial.
// Detalle en .claude/agents/generation-image.md. Requiere `sharp` (npm i -D sharp).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const MASTER = path.join(ROOT, 'scripts/output/master');
const WEB = path.join(ROOT, 'public/media');
const REG = path.join(ROOT, 'scripts/output/registro.csv');
const QUALITY = 'medium';

// --- .env: clave (nunca se imprime ni se registra) ---
const envFile = ['clave-imagenes/.env', '.env'].map((f) => path.join(ROOT, f)).find((f) => fs.existsSync(f));
const envTxt = envFile ? fs.readFileSync(envFile, 'utf8') : '';
const leerEnv = (nombre) => envTxt.match(new RegExp(`^\\s*\\uFEFF?${nombre}=(.*)$`, 'm'))?.[1].trim().replace(/^["']|["']$/g, '') || undefined;
const KEY = leerEnv('OPENAI_API_KEY');
const MODEL = 'gpt-image-2.5-flare'; // modelo universal, siempre el mismo
const LIMITE_GASTO_USD = 10; // gasto máximo por web en imágenes

// --- lectura de ASSETS.md ---
// Formato:
//   ### Estilo base              -> bloque ``` obligatorio, se añade al final de cada prompt
//   **Estilo común de los retratos:** -> bloque ``` opcional
//   ### Título (`carpeta/`)      -> las filas siguientes van en esa carpeta (un «## » la reinicia)
//   ### Título (`carpeta/`) — retratos -> filas | `archivo.webp` | descripción | (tamaño en **Tamaño retratos:** AxB, por defecto 1200x1500)
//   **Grupo:** `texto`           -> se antepone a los prompts de esa carpeta (coherencia de un mismo plato, sala, edificio...)
//   | `ruta/archivo.webp` | 2400x1600 | prompt |  -> fila normal; sin carpeta, la ruta va completa en la fila
const MAX_INTENTOS = 3; // intentos máximos por imagen
function leerAssets() {
  const md = fs.readFileSync(path.join(ROOT, 'ASSETS.md'), 'utf8');
  if (md.includes('{{')) throw new Error('ASSETS.md está sin rellenar (quedan marcas {{...}})');
  const bloque = (titulo) => md.split(titulo)[1]?.match(/```\s*\n([\s\S]*?)```/)?.[1].trim();
  const ESTILO = bloque('### Estilo base');
  if (!ESTILO) throw new Error('ASSETS.md no tiene el bloque «### Estilo base»');
  const RETRATO = bloque('**Estilo común de los retratos:**') ?? ESTILO;
  const [rw, rh] = (md.match(/\*\*Tamaño retratos:\*\*\s*(\d+)x(\d+)/)?.slice(1) ?? [1200, 1500]).map(Number);
  const tope = Number(md.match(/\*\*Tope de generaciones:\*\*\s*(\d+)/)?.[1]) || 0;
  const coste = Number(md.match(/\*\*Coste por imagen:\*\*\s*\$?\s*([\d.,]+)/)?.[1].replace(',', '.'));
  if (!(coste > 0)) throw new Error('ASSETS.md no dice el «**Coste por imagen:**» en dólares (compruébalo en la documentación de OpenAI)');
  const items = [];
  let carpeta = '', grupo = '', retratos = false;
  for (const linea of md.split(/\r?\n/)) {
    if (linea.startsWith('## ')) { carpeta = ''; grupo = ''; retratos = false; }
    const h = linea.match(/^##+\s.*\(`([^`]+\/)`\)(.*)$/);
    if (h) { carpeta = h[1]; grupo = ''; retratos = /retratos/i.test(h[2]); }
    const g = linea.match(/^\*\*(?:Grupo|Proyecto):\*\*\s*`([^`]+)`/); if (g) grupo = g[1];
    const fila = linea.match(/^\|\s*`([^`]+)\.webp`\s*\|\s*(.+?)\s*\|\s*(?:(.+?)\s*\|)?\s*$/);
    if (!fila) continue;
    const [, archivo, c2, c3] = fila;
    const id = carpeta + archivo;
    if (retratos) {
      items.push({ id, w: rw, h: rh, retrato: true, prompt: `${RETRATO}\n\nPerson: ${c2}.\nDistinct, unique facial features; must not resemble the other people in this set.` });
    } else {
      const [w, h2] = c2.split('x').map(Number);
      if (!w || !h2) continue;
      const texto = c3.replace(/\*\*Antes\/después\.\*\*\s*/, '');
      items.push({ id, w, h: h2, prompt: [grupo && `Context: ${grupo}`, texto, ESTILO].filter(Boolean).join('\n\n') });
    }
  }
  const topeGasto = Math.floor(LIMITE_GASTO_USD / coste);
  return { items, coste, tope: Math.min(tope || items.length * MAX_INTENTOS, topeGasto) };
}
const { items: ITEMS, coste: COSTE, tope: MAX_GEN } = leerAssets();

// --- registro ---
const HDR = 'id,fecha,intento,tamano_api,prompt_usado,resultado,motivo\n';
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;
const regLines = () => (fs.existsSync(REG) ? fs.readFileSync(REG, 'utf8').trim().split('\n').slice(1) : []);
const nGen = () => regLines().length;
const masterDe = (id) => path.join(MASTER, id + '.png');
// Las fotos de la prueba de los 100 pedidos no se enseñan en la web: van a evaluacion/pedidos/.
const webDe = (id) => path.join(id.startsWith('evaluacion/') ? ROOT : WEB, id + '.webp');

// tamaño de la API según la proporción final (se recorta después a la medida de ASSETS.md)
const tamanoApi = ({ w, h }) => (w > h ? '1536x1024' : w < h ? '1024x1536' : '1024x1024');

async function post(it) {
  let q = 82, out;
  // retratos: recorte anclado arriba para no cortar la cabeza
  const buf = await sharp(masterDe(it.id)).resize(it.w, it.h, { fit: 'cover', position: it.retrato ? 'north' : 'centre' }).toBuffer();
  do { out = await sharp(buf).webp({ quality: q }).toBuffer(); q -= 5; } while (out.length > 450 * 1024 && q >= 60);
  fs.mkdirSync(path.dirname(webDe(it.id)), { recursive: true });
  fs.writeFileSync(webDe(it.id), out);
  return `${it.w}x${it.h} ${(out.length / 1024).toFixed(0)}KB`;
}

async function llamar(it, size) {
  // «antes» se crea editando la «despues» para que el encuadre coincida
  const despues = it.id.endsWith('/antes') && masterDe(it.id.replace(/antes$/, 'despues'));
  if (despues && !fs.existsSync(despues)) throw new Error('genera primero ' + it.id.replace(/antes$/, 'despues'));
  if (despues) {
    const fd = new FormData();
    fd.append('model', MODEL); fd.append('prompt', it.prompt); fd.append('size', size);
    fd.append('quality', QUALITY); fd.append('n', '1');
    fd.append('image[]', new Blob([fs.readFileSync(despues)], { type: 'image/png' }), 'despues.png');
    return fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: fd });
  }
  return fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ model: MODEL, prompt: it.prompt, size, quality: QUALITY, n: 1 }),
  });
}

async function gen(it, intento) {
  if (intento > MAX_INTENTOS) throw new Error(`${it.id}: ya lleva ${MAX_INTENTOS} intentos, el máximo por imagen: pregunta al usuario antes de seguir`);
  if (nGen() >= MAX_GEN) throw new Error(`Tope de ${MAX_GEN} generaciones (límite ${LIMITE_GASTO_USD} $) alcanzado: pregunta al usuario antes de seguir`);
  const size = tamanoApi(it);
  const res = await llamar(it, size);
  const j = await res.json();
  // la llamada cuenta como generación aunque falle
  if (!fs.existsSync(REG)) fs.writeFileSync(REG, HDR);
  const b64 = j.data?.[0]?.b64_json;
  fs.appendFileSync(REG, [it.id, new Date().toISOString(), intento, size, it.prompt.replace(/\n+/g, ' / '), b64 ? 'pendiente_revision' : 'rehacer', b64 ? '' : (j.error?.message ?? res.status)].map(csv).join(',') + '\n');
  if (!b64) throw new Error('API: ' + (j.error?.message ?? res.status));
  fs.mkdirSync(path.dirname(masterDe(it.id)), { recursive: true });
  fs.writeFileSync(masterDe(it.id), Buffer.from(b64, 'base64'));
  console.log(it.id, 'OK', await post(it), `generaciones=${nGen()}/${MAX_GEN}`);
}

const buscar = (id) => ITEMS.find((i) => i.id === id.replace(/\.webp$/, '')) ?? (() => { throw new Error('ruta desconocida ' + id); })();
const args = process.argv.slice(2);
fs.mkdirSync(MASTER, { recursive: true });

if (!args.length || args[0] === '--list') {
  for (const it of ITEMS) console.log(fs.existsSync(webDe(it.id)) ? '✔' : '·', it.id, `${it.w}x${it.h}`);
  console.log(`${ITEMS.length} imágenes · generaciones usadas ${nGen()}/${MAX_GEN} · gasto ${(nGen() * COSTE).toFixed(2)}/${LIMITE_GASTO_USD} $ · modelo ${MODEL}`);
} else if (args[0] === '--prompt') {
  for (const id of args.slice(1)) { const it = buscar(id); console.log(`--- ${it.id} (API ${tamanoApi(it)} → ${it.w}x${it.h})\n${it.prompt}\n`); }
} else if (args[0] === '--process-only') {
  for (const id of args.slice(1)) console.log(id, await post(buscar(id)));
} else {
  if (!KEY) throw new Error('Falta OPENAI_API_KEY en clave-imagenes/.env');
  console.log(`Modelo: ${MODEL} · calidad ${QUALITY} · tope ${MAX_GEN} · límite ${LIMITE_GASTO_USD} $`);
  for (const id of args) {
    try {
      const it = buscar(id);
      const intento = regLines().filter((l) => l.startsWith(csv(it.id))).length + 1;
      await gen(it, intento);
    } catch (e) { console.error(id, 'ERROR', e.message); }
  }
}
