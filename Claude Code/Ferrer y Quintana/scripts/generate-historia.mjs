// Uso: node scripts/generate-historia.mjs <id> [<id> ...]
// Imágenes de archivo para /historia. Modelo gpt-image-2, calidad media. Solo se envían los prompts.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const MASTER = path.join(ROOT, 'scripts/output/historia');
const WEB = path.join(ROOT, 'public/img/historia');
const REG = path.join(ROOT, 'scripts/output/registro-historia.csv');
const MODEL = 'gpt-image-2', QUALITY = 'medium', SIZE = '1536x1024';
const env = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8');
const KEY = env.match(/^\s*\uFEFF?OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');

const BASE = 'Authentic documentary archive photograph, warm faded ecru and sepia tones, soft film grain, gentle vignette, slightly low contrast, natural window light, subtle age wear. No readable text, no signage lettering, no logos, no watermarks, no borders. No recognizable real people; any person is anonymous, seen from behind, in shadow or cropped at the hands. Spanish setting. ';
const P = {
  'taller-1974': ['1970s', 'Interior of a small Spanish tailor workshop in 1974: a long wooden cutting table with a navy wool length, tailor chalk and shears, a dressmaker mannequin with a half-finished jacket, wooden hangers, a treadle-style sewing machine by a tall window. One tailor seen from behind in shirtsleeves and waistcoat, leaning over the table. Wide shot, shallow depth, 35mm look.'],
  'telas-tijeras': ['1970s', 'Close-up still life on a worn wooden bench: heavy steel tailor shears, a yellow cloth tape measure, tailor chalk, a thimble, folded swatches of camel wool, navy flannel and herringbone tweed, spools of thread. Soft window light from the left, macro-ish 50mm look, warm sepia archive feel.'],
  'patrones': ['1970s', 'Brown paper sewing patterns for jackets and trousers pinned to a workshop wall and hanging from hooks, with hand-drawn chalk and pencil marks but no readable writing, a wooden ruler and curved pattern rule on a table in the foreground. Soft diffused window light, archival 1970s photograph.'],
  'primera-tienda': ['1970s', 'Street view of a small classic Spanish menswear shop in the 1970s on a quiet Madrid street: wooden-framed shop window with a mannequin in a navy double-breasted jacket and a folded knit, a striped awning, glass door, cobbled pavement, a vintage bicycle against the wall. The shop sign is a blank painted board with no lettering. Late afternoon golden light, documentary photograph.'],
  'prueba-1990': ['1990s', 'Interior of a classic tailoring shop in the 1990s: a customer seen from behind standing on a small fitting platform in front of a tall mirror while a tailor kneels and pins the hem of a trouser, face hidden; wooden shelves of folded sweaters and shirts, brass lamp, green carpet. Warm tungsten light, slightly faded 1990s film colours.'],
  'tienda-sevilla': ['2000s', 'Interior of an elegant Andalusian clothing shop in the 2000s: whitewashed arches, terracotta floor tiles, dark wood display tables with folded linen shirts and knitwear, rails of jackets, soft daylight entering from an inner patio with potted plants. No people. Slightly faded warm colours, documentary photograph.'],
  'taller-hoy': ['today', 'Hands of a seamstress hand-stitching a buttonhole on a navy wool jacket lapel in a bright workshop, wooden table, spools of thread and shears nearby, soft natural light, shallow depth of field, warm ecru palette, timeless documentary photograph, face not visible.'],
};
const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;
fs.mkdirSync(MASTER, { recursive: true }); fs.mkdirSync(WEB, { recursive: true });
if (!fs.existsSync(REG)) fs.writeFileSync(REG, 'id,fecha,intento,modelo,calidad,tamano,prompt,resultado,kb\n');
const intentos = (id) => fs.readFileSync(REG, 'utf8').split('\n').filter((l) => l.startsWith(csv(id))).length + 1;

for (const id of process.argv.slice(2)) {
  const intento = intentos(id), prompt = BASE + P[id][1];
  const res = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` }, body: JSON.stringify({ model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1 }) });
  const j = await res.json(); const b64 = j.data?.[0]?.b64_json;
  if (!b64) { fs.appendFileSync(REG, [id, new Date().toISOString(), intento, MODEL, QUALITY, SIZE, prompt, 'error: ' + (j.error?.message ?? res.status), ''].map(csv).join(',') + '\n'); console.error(id, 'ERROR', j.error?.message ?? res.status); continue; }
  const png = path.join(MASTER, id + '.png'); fs.writeFileSync(png, Buffer.from(b64, 'base64'));
  let q = 80, out; do { out = await sharp(png).resize(1500, 1000, { fit: 'cover' }).webp({ quality: q }).toBuffer(); q -= 5; } while (out.length > 250 * 1024 && q >= 50);
  fs.writeFileSync(path.join(WEB, id + '.webp'), out);
  fs.appendFileSync(REG, [id, new Date().toISOString(), intento, MODEL, QUALITY, SIZE, prompt, 'pendiente_revision', (out.length / 1024).toFixed(0)].map(csv).join(',') + '\n');
  console.log(id, 'OK', (out.length / 1024).toFixed(0) + 'KB', 'intento', intento);
}
