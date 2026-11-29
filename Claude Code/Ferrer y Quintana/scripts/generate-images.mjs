// Uso: node scripts/generate-images.mjs <id> [<id> ...]   |   --process-only <id>...
// Límites: calidad media, máx. 60 generaciones (contador en registro.csv), secuencial.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { T } from './products-data.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const MASTER = path.join(ROOT, 'scripts/output/master');
const WEB = path.join(ROOT, 'public/img/products');
const REG = path.join(ROOT, 'scripts/output/registro.csv');
const CAST = path.join(ROOT, 'scripts/casting/reparto.csv');
const MODEL = 'gpt-image-2', QUALITY = 'medium', SIZE = '1024x1536', MAX_GEN = 60;

const env = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8');
const KEY = env.match(/^\s*﻿?OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');

const ESTILO = `Fotografía de producto de catálogo sobrio, aspecto natural, sin pose de anuncio. Fondo de estudio liso color ecru #F3EEE3, sin degradado, texturas ni decoración; solo una sombra suave y corta bajo la persona. Luz natural y suave desde la izquierda, como un ventanal, sin reflejos fuertes, contraluz ni sombras duras. Color real y apagado, sin colores saturados. Texturas de lana, punto, algodón, lino, piel, ante y seda visibles; costuras y botones limpios; arrugas naturales. Prenda completa, bien ajustada y con caída natural, persona centrada con margen amplio arriba y abajo, nada que tape la prenda. Una sola persona sintética, expresión tranquila, manos con cinco dedos, cuerpo proporcionado. Sin logotipos, etiquetas, texto, marcas de agua ni objetos de decoración.`;

const HDR = 'id,fecha,intento,persona_id,perspectiva,plano,prompt_usado,resultado,motivo\n';
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;
const regLines = () => (fs.existsSync(REG) ? fs.readFileSync(REG, 'utf8').trim().split('\n').slice(1) : []);
const nGen = () => regLines().length;
const idx = (id) => T.findIndex((r) => r[0] === id);
const pid = (i) => 'P' + String(i + 1).padStart(2, '0');

function writeCasting() {
  const rows = ['persona_id,producto_id,presentacion,edad,tono_piel,pelo,complexion,expresion'];
  T.forEach((r, i) => rows.push([pid(i), r[0], ...r[7]].map(csv).join(',')));
  fs.writeFileSync(CAST, '﻿' + rows.join('\n') + '\n');
}

function prompt(i) {
  const [, prenda, color, mat, det, persp, plano, p] = T[i];
  const nocara = persp === 'detalle' ? ' No aparece la cara.' : '';
  return `${ESTILO}\n\nPrenda: ${prenda}\nColor: ${color}\nMaterial y textura: ${mat}\nDetalles a destacar: ${det}\nPerspectiva: ${persp}${nocara}\nPlano: ${plano}\nPersona: ${p[0]}, ${p[1]} años, piel ${p[2]}, pelo ${p[3]}, complexión ${p[4]}, expresión ${p[5]}.\n\nUna sola persona. Sin texto, sin logotipos.`;
}

async function post(id) {
  // recorte a 4:5 y WebP 1000x1250
  const src = path.join(MASTER, id + '.png');
  const buf = await sharp(src).resize(1000, 1250, { fit: 'cover', position: 'top' }).toBuffer();
  let q = 85, out;
  do { out = await sharp(buf).webp({ quality: q }).toBuffer(); q -= 5; } while (out.length > 250 * 1024 && q >= 60);
  fs.writeFileSync(path.join(WEB, id + '.webp'), out);
  const { data } = await sharp(out).extract({ left: 5, top: 5, width: 10, height: 10 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const m = [0, 1, 2].map((c) => Math.round(data.filter((_, k) => k % 3 === c).reduce((a, b) => a + b, 0) / 100));
  return `${(out.length / 1024).toFixed(0)}KB bg=${m.join(',')}`;
}

async function gen(id, intento) {
  const i = idx(id);
  if (i < 0) throw new Error('id desconocido ' + id);
  if (nGen() >= MAX_GEN) throw new Error('Límite de 60 generaciones alcanzado');
  const pr = prompt(i);
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ model: MODEL, prompt: pr, size: SIZE, quality: QUALITY, n: 1 }),
  });
  const j = await res.json();
  // la llamada cuenta como generación aunque falle
  if (!fs.existsSync(REG)) fs.writeFileSync(REG, HDR);
  const b64 = j.data?.[0]?.b64_json;
  const ok = !!b64;
  fs.appendFileSync(REG, [id, new Date().toISOString(), intento, pid(i), T[i][5], T[i][6], pr.replace(/\n+/g, ' / '), ok ? 'pendiente_revision' : 'rehacer', ok ? '' : (j.error?.message ?? res.status)].map(csv).join(',') + '\n');
  if (!ok) throw new Error('API: ' + (j.error?.message ?? res.status));
  fs.writeFileSync(path.join(MASTER, id + '.png'), Buffer.from(b64, 'base64'));
  console.log(id, 'OK', await post(id), `generaciones=${nGen()}`);
}

fs.mkdirSync(MASTER, { recursive: true }); fs.mkdirSync(WEB, { recursive: true });
writeCasting();
const args = process.argv.slice(2);
if (args[0] === '--process-only') for (const id of args.slice(1)) console.log(id, await post(id));
else {
  if (!KEY) throw new Error('Falta OPENAI_API_KEY');
  for (const id of args) {
    const intento = regLines().filter((l) => l.startsWith(csv(id))).length + 1;
    try { await gen(id, intento); } catch (e) { console.error(id, 'ERROR', e.message); }
  }
}
