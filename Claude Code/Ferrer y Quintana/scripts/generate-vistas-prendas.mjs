// Uso: node scripts/generate-vistas-prendas.mjs <id> <2|3>
// Vistas extra de prendas con la imagen actual como referencia (images/edits). Calidad media. No usa el contador de generate-images.mjs.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
const ROOT = path.resolve(import.meta.dirname, '..');
const REG = path.join(ROOT, 'scripts/output/registro.csv');
const env = fs.readFileSync(path.join(ROOT, '.env.local'), 'utf8');
const KEY = env.match(/^\s*\uFEFF?OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const ESTILO = 'Fotografía de producto de catálogo sobrio. Fondo de estudio liso color ecru #F3EEE3, sin degradado ni decoración, solo una sombra suave y corta. Luz natural y suave desde la izquierda, sin reflejos fuertes ni sombras duras. Color real y apagado. Textura del tejido visible, costuras y botones limpios. Expresión tranquila, manos con cinco dedos, postura natural. Sin logotipos, etiquetas, texto ni marcas de agua.';
const SAME = 'Es la misma persona, la misma prenda, el mismo color, tejido y pantalón/calzado que en la imagen de referencia. ';
const FIN = '\n\nUna sola persona. Sin texto, sin logotipos.';
const DET = ' Primer plano sin cara: la cabeza queda fuera del encuadre.';
const D = {
  'camiseta-algodon-pima': { 2: ['frontal','medio','Vista frontal de la camiseta blanco roto de cuello redondo, de frente, plano medio, cuello redondo limpio y sin estampado.'], 3: ['lateral','medio','Vista lateral, de perfil, de la camiseta blanco roto de manga corta, plano medio, se ve la caída y la costura del hombro.'] },
  'polo-manga-larga': { 2: ['frontal','medio','Vista frontal del polo azul marino de manga larga, de frente, plano medio, cuello de punto, abertura de botones y puños de punto.'], 3: ['detalle','primer plano','Primer plano del cuello de punto, la abertura de botones y el puño de punto del polo azul marino.'+DET] },
  'camisa-popelin-blanca': { 2: ['frontal','medio','Vista frontal de la camisa de popelín blanco roto, de frente, plano medio, cuello clásico, tapeta de botones y puños con botón.'], 3: ['lateral','medio','Vista lateral, de perfil, de la camisa de popelín blanco roto, plano medio, se ve la manga, el puño y la caída.'] },
  'camisa-vichy-marino': { 2: ['frontal','medio','Vista frontal de la camisa de cuadro vichy azul marino y blanco, de frente, plano medio, cuadros pequeños regulares idénticos a los de la referencia, cuello clásico y botones.'], 3: ['detalle','primer plano','Primer plano del cuello, los botones y el tejido de cuadro vichy azul marino y blanco, con los cuadros idénticos a los de la referencia.'+DET] },
  'traje-principe-gales': { 2: ['frontal','entero','Vista frontal del traje gris de príncipe de Gales con camisa blanca, de frente, plano entero con zapatos visibles, americana de un pecho y pantalón a juego, cuadro discreto idéntico al de la referencia.'], 3: ['detalle','primer plano','Primer plano de la solapa, los botones y el tejido gris de príncipe de Gales de la americana, cuadro idéntico al de la referencia.'+DET] },
  'americana-lana-camel': { 2: ['frontal','medio','Vista frontal de la americana camel de un pecho y tres botones, de frente, plano medio, solapa clásica, camisa blanca debajo.'], 3: ['lateral','medio','Vista lateral, de perfil, de la americana camel, plano medio, se ve la manga, el hombro y la caída.'] },
  // n = 'main': sustituye la imagen principal (la referencia pasa a ser el archivo -2 ya archivado).
  'cardigan-lana-verde': { main: ['frontal','medio','Vista frontal del cárdigan abotonado verde botella de lana merino, de frente, plano medio, escote en pico, tapeta de botones de pasta, bordes de canalé y caída natural del punto, camisa clara debajo.'], alejar: ['frontal','medio','Misma vista frontal del cárdigan verde botella, pero con la cámara más alejada: la cabeza y el pelo completos con un margen amplio de fondo por encima, nunca cortados por el borde superior. Plano medio-largo, de la cabeza a medio muslo, la persona algo más pequeña en el encuadre y centrada, mismo escote en pico, botones de pasta y canalé.'] },
  // n = 'frontal': sustituye la principal lateral por su frontal; la referencia es la propia principal (copia previa en master/*-lateral-v1.png).
  'bermuda-marino': { frontal: ['frontal','entero','Vista frontal, de frente, de la bermuda azul marino de algodón con cinturilla y bolsillos, plano entero con piernas y pies a la vista, largo justo sobre la rodilla, polo blanco debajo, brazos relajados a los lados, misma luz y mismo encuadre que la referencia.'] },
  'pantalon-pinzas-lana': { frontal: ['frontal','entero','Vista frontal, de frente, del pantalón de vestir gris perla de lana fría con pinzas dobles, raya marcada y bajo recto, camisa blanca, plano entero con pies a la vista, brazos relajados a los lados, cabeza completa con margen por encima, misma luz y mismo encuadre que la referencia.'] },
  'chaleco-lana': { 2: ['frontal','medio','Vista frontal del chaleco de traje gris perla de cinco botones sobre camisa blanca, de frente, plano medio, escote en pico y botones.'], 3: ['detalle','primer plano','Primer plano del escote en pico, los cinco botones y el tejido de lana gris perla del chaleco.'+DET] },
};
const [id, n] = process.argv.slice(2); const v = D[id]?.[n]; if (!v || !KEY) throw new Error('uso o clave');
const prompt = `${ESTILO}\n\n${SAME}${v[2]}${FIN}`;
const fd = new FormData();
fd.append('model', 'gpt-image-2'); fd.append('quality', 'medium'); fd.append('size', '1024x1536'); fd.append('n', '1');
fd.append('prompt', prompt);
fd.append('image', new Blob([fs.readFileSync(path.join(ROOT, `scripts/output/master/${n === 'main' ? `${id}-2` : id}.png`))], { type: 'image/png' }), 'ref.png');
const res = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: `Bearer ${KEY}` }, body: fd });
const j = await res.json();
const b64 = j.data?.[0]?.b64_json;
const out_id = (n === 'main' || n === 'alejar' || n === 'frontal') ? id : `${id}-${n}`;
const intento = fs.readFileSync(REG, 'utf8').split('\n').filter((l) => l.startsWith(`"${out_id}"`)).length + 1;
fs.appendFileSync(REG, [out_id, new Date().toISOString(), intento, `P-ref(${id})`, v[0], v[1], prompt.replace(/\n+/g, ' / '), b64 ? 'pendiente_revision' : 'rehacer', b64 ? (n === 'frontal' ? `principal frontal (sustituye a la lateral, eliminada; copia local master/${id}-lateral-v1.png)` : n === 'main' ? `principal frontal (sustituye a la trasera, archivada como ${id}-2)` : n === 'alejar' ? 'principal frontal con plano más abierto: la anterior cortaba la cabeza (copia en master/*-frontal-v1.png)' : `vista extra galeria ${id}`) : (j.error?.message ?? res.status)].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',') + '\n');
if (!b64) throw new Error(j.error?.message ?? res.status);
const buf = Buffer.from(b64, 'base64');
fs.writeFileSync(path.join(ROOT, `scripts/output/master/${out_id}.png`), buf);
let q = 85, out;
do { out = await sharp(buf).resize(1000, 1250, { fit: 'cover' }).webp({ quality: q }).toBuffer(); q -= 5; } while (out.length > 250 * 1024 && q >= 60);
fs.writeFileSync(path.join(ROOT, `public/img/products/${out_id}.webp`), out);
console.log(out_id, 'OK', (out.length / 1024).toFixed(0) + 'KB');
