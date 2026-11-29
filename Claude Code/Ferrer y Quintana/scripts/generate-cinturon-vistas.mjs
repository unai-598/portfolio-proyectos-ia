// Uso: node scripts/generate-cinturon-vistas.mjs <2|3>
// Genera vistas extra del cinturón con la imagen frontal como referencia (images/edits). Calidad media.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const ROOT = path.resolve(import.meta.dirname, '..');
const BASE = 'cinturon-piel-marron';
const REG = path.join(ROOT, 'scripts/output/registro.csv');
const env = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8');
const KEY = env.match(/^\s*﻿?OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const ESTILO = 'Fotografía de producto de catálogo sobrio. Fondo de estudio liso color ecru #F3EEE3, sin degradado ni decoración, solo una sombra suave y corta. Luz natural y suave desde la izquierda, sin reflejos fuertes ni sombras duras. Color real y apagado. Textura de piel visible, costuras limpias. Sin logotipos, etiquetas, texto ni marcas de agua.';
const MISMO = 'Es el mismo cinturón que en la imagen de referencia: piel marrón medio con costura fina en tono coñac, hebilla rectangular metálica plateada mate sencilla, un pasador de piel, ojales redondos. ';
const V = {
  2: { persp: 'detalle', plano: 'primer plano', p: `${ESTILO}\n\n${MISMO}Primer plano de la hebilla, el pasador de piel y los ojales del cinturón, puesto en la cinturilla de un pantalón claro. Se ve el cuero, la costura y el canto. No aparece la cara ni ninguna persona, solo la cinturilla. El cinturón ocupa gran parte del encuadre.\n\nUna sola prenda. Sin texto, sin logotipos.` },
  3: { persp: 'desde arriba', plano: 'entero', p: `${ESTILO}\n\n${MISMO}El cinturón enrollado en espiral sobre una superficie lisa ecru, visto desde arriba con cámara elevada, con la hebilla visible arriba y el reverso y grosor del cuero visibles en el borde. Sin persona.\n\nSin texto, sin logotipos.` },
};
const n = process.argv[2]; const v = V[n]; if (!v || !KEY) throw new Error('uso o clave');
const fd = new FormData();
fd.append('model', 'gpt-image-2'); fd.append('quality', 'medium'); fd.append('size', '1024x1536'); fd.append('n', '1');
fd.append('prompt', v.p);
fd.append('image', new Blob([fs.readFileSync(path.join(ROOT, `scripts/output/master/${BASE}.png`))], { type: 'image/png' }), 'ref.png');
const res = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: fd });
const j = await res.json();
const b64 = j.data?.[0]?.b64_json;
const id = `cinturon-piel-marron-${n}`;
const intento = fs.readFileSync(REG, 'utf8').split('\n').filter((l) => l.startsWith(`"${id}"`)).length + 1;
fs.appendFileSync(REG, [id, new Date().toISOString(), intento, 'P-ref', v.persp, v.plano, v.p.replace(/\n+/g, ' / '), b64 ? 'pendiente_revision' : 'rehacer', b64 ? 'vista extra galeria cinturon-piel-marron' : (j.error?.message ?? res.status)].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',') + '\n');
if (!b64) throw new Error(j.error?.message ?? res.status);
const buf = Buffer.from(b64, 'base64');
fs.writeFileSync(path.join(ROOT, `scripts/output/master/${id}.png`), buf);
let q = 85, out;
do { out = await sharp(buf).resize(1000, 1250, { fit: 'cover' }).webp({ quality: q }).toBuffer(); q -= 5; } while (out.length > 250 * 1024 && q >= 60);
fs.writeFileSync(path.join(ROOT, `public/img/products/${id}.webp`), out);
console.log(id, 'OK', (out.length / 1024).toFixed(0) + 'KB');
