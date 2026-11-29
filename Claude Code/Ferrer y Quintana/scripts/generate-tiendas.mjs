// Uso: node scripts/generate-tiendas.mjs <madrid|sevilla> [...]
// Foto exterior de cada tienda para /tiendas (sustituye a los mapas esquemáticos).
// Modelo gpt-image-2, calidad media. Solo se envían los prompts; la clave se lee de .env.local y no se imprime.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const MASTER = path.join(ROOT, 'scripts/output/tiendas');
const WEB = path.join(ROOT, 'public/img/tiendas');
const REG = path.join(ROOT, 'scripts/output/registro-tiendas.csv');
const MODEL = 'gpt-image-2', QUALITY = 'medium', SIZE = '1536x1024';
const env = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8');
const KEY = env.match(/^\s*﻿?OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
if (!KEY) { console.error('Falta OPENAI_API_KEY en .env.local'); process.exit(1); }

const BASE = 'Realistic architectural photograph of the street frontage of an elegant classic Spanish menswear and womenswear shop, natural daylight, soft shadows, true-to-life muted colours (navy, bottle green, ecru, camel), sharp focus, 35mm lens, eye-level view. The shop sign is a blank painted board with no lettering. No readable text anywhere, no logos, no watermarks. No people in the frame. ';
const P = {
  madrid: 'Flagship store on a quiet central Madrid street: a refined 19th-century stone building with wrought-iron balconies, ground floor shop with a navy-painted wooden shopfront, large display windows with mannequins in a navy wool blazer and a camel knit, a brass handle on a glass-and-wood door, a stone doorway number plate area without readable digits, clean pavement, a cream awning. Late-morning light.',
  sevilla: 'Second store on a tree-lined Seville promenade, set under whitewashed arcades (soportales) with slender columns: terracotta-tiled walkway, wooden shopfront with large windows showing folded linen shirts and light knitwear on a display table, a bottle-green door, orange trees and a tram stop slightly out of focus in the background. Warm Andalusian afternoon light.',
};
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;
fs.mkdirSync(MASTER, { recursive: true }); fs.mkdirSync(WEB, { recursive: true });
if (!fs.existsSync(REG)) fs.writeFileSync(REG, 'id,fecha,intento,modelo,calidad,tamano,prompt,resultado,kb\n');
const intentos = (id) => fs.readFileSync(REG, 'utf8').split('\n').filter((l) => l.startsWith(csv(id))).length + 1;

for (const id of process.argv.slice(2)) {
  if (!P[id]) { console.error('Tienda desconocida:', id); continue; }
  const intento = intentos(id), prompt = BASE + P[id];
  const res = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` }, body: JSON.stringify({ model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1 }) });
  const j = await res.json(); const b64 = j.data?.[0]?.b64_json;
  if (!b64) { fs.appendFileSync(REG, [id, new Date().toISOString(), intento, MODEL, QUALITY, SIZE, prompt, 'error: ' + (j.error?.message ?? res.status), ''].map(csv).join(',') + '\n'); console.error(id, 'ERROR', j.error?.message ?? res.status); continue; }
  const png = path.join(MASTER, id + '.png'); fs.writeFileSync(png, Buffer.from(b64, 'base64'));
  let q = 82, out; do { out = await sharp(png).resize(1200, 780, { fit: 'cover' }).webp({ quality: q }).toBuffer(); q -= 5; } while (out.length > 250 * 1024 && q >= 50);
  fs.writeFileSync(path.join(WEB, id + '.webp'), out);
  fs.appendFileSync(REG, [id, new Date().toISOString(), intento, MODEL, QUALITY, SIZE, prompt, 'pendiente_revision', (out.length / 1024).toFixed(0)].map(csv).join(',') + '\n');
  console.log(id, 'OK', (out.length / 1024).toFixed(0) + 'KB', 'intento', intento);
}
