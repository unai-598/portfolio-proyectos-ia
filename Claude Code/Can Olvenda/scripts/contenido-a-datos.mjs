// Convierte las tablas de CONTENIDO.md en los JSON de src/data/ (carta, categorías, equipo, opiniones)
// y en la carta resumida que usa el chat Caliu (supabase/functions/_shared/carta-caliu.json).
// Uso: node contenido-a-datos.mjs "<ruta del proyecto>"
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const raiz = process.argv[2]
const md = readFileSync(join(raiz, 'CONTENIDO.md'), 'utf8').replace(/\r\n/g, '\n')
const lineas = md.split('\n')
const celdas = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())

// --- Categorías ---
const iCat = lineas.findIndex((l) => l.startsWith('### Categorías (índice'))
const categorias = []
for (let i = iCat + 3; lineas[i]?.startsWith('|'); i++) {
  const [es, ca, en, ancla] = celdas(lineas[i])
  categorias.push({ id: ancla.replace(/`/g, ''), orden: categorias.length + 1, nombre: { es, ca, en } })
}
// Notas bajo el título de la categoría
const notaRe = /^Nota bajo el título de \*\*(.+?)\*\*: ES «(.+?)» · CA «(.+?)» · EN «(.+?)»$/
for (const l of lineas) {
  const m = l.match(notaRe)
  if (m) {
    const cat = categorias.find((c) => c.nombre.es === m[1])
    if (!cat) throw new Error('Categoría de nota no encontrada: ' + m[1])
    cat.nota = { es: m[2], ca: m[3], en: m[4] }
  }
}

// --- Resumen de fichas (slug, categoría, precio) ---
const iRes = lineas.findIndex((l) => l.startsWith('### Resumen de fichas'))
const resumen = []
for (let i = iRes + 3; lineas[i]?.startsWith('|'); i++) {
  const [n, , slug, cat] = celdas(lineas[i])
  resumen.push({ n: Number(n), slug, cat })
}

// --- Fichas 5.N ---
const campos = {
  Nombre: 'nombre',
  'Descripción corta': 'descripcionCorta',
  'Descripción completa': 'descripcion',
  Ingredientes: 'ingredientes',
  'Zona y uva': 'zonaUva',
  Alérgenos: 'alergenos',
  Pases: 'pases',
  Maridaje: 'maridaje',
  Precio: 'precioTexto',
}
const carta = []
for (let i = 0; i < lineas.length; i++) {
  const m = lineas[i].match(/^#### 5\.(\d+) /)
  if (!m) continue
  const n = Number(m[1])
  const r = resumen.find((x) => x.n === n)
  const cat = categorias.find((c) => c.nombre.es === r.cat)
  const ficha = { id: r.slug, orden: n, categoria: cat.id, foto: `carta/${r.slug}.webp` }
  for (let j = i + 3; lineas[j]?.startsWith('|'); j++) {
    const [campo, es, ca, en] = celdas(lineas[j])
    const clave = campos[campo]
    if (!clave) throw new Error(`Campo desconocido en 5.${n}: ${campo}`)
    ficha[clave] = { es, ca, en }
  }
  ficha.precio = Number(ficha.precioTexto.es.replace(/[^\d]/g, ''))
  delete ficha.precioTexto
  ficha.sinAlergenos = ficha.alergenos.es === 'Ninguno'
  carta.push(ficha)
}
if (carta.length !== resumen.length) throw new Error('Faltan fichas')

// --- Alérgenos (14) ---
const iAl = lineas.findIndex((l) => l.startsWith('### Nombres de los 14 alérgenos'))
const alergenos = []
for (let i = iAl + 3; lineas[i]?.startsWith('|'); i++) {
  const [es, ca, en] = celdas(lineas[i])
  alergenos.push({ es, ca, en })
}

// --- Equipo ---
const iEq = lineas.findIndex((l) => l.startsWith('| # | Nombre | Cargo'))
const slugify = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-')
const equipo = []
for (let i = iEq + 2; lineas[i]?.startsWith('|'); i++) {
  const [n, nombre, cargo, bes, bca, ben] = celdas(lineas[i])
  const [ces, cca, cen] = cargo.split(' / ')
  const id = slugify(nombre)
  equipo.push({ id, orden: Number(n), nombre, cargo: { es: ces, ca: cca, en: cen }, biografia: { es: bes, ca: bca, en: ben }, foto: `equipo/${id}.webp` })
}

// --- Opiniones ---
const iOp = lineas.findIndex((l) => l.startsWith('| # | ES | CA | EN | Firma y ocasión'))
const opiniones = []
for (let i = iOp + 2; lineas[i]?.startsWith('|'); i++) {
  const [n, es, ca, en, firma] = celdas(lineas[i])
  const [autorYes, resto] = [firma.split(' · ')[0], firma.split(' · ').slice(1).join(' · ')]
  const [oes, oca, oen] = resto.split(' / ')
  const quitar = (s) => s.replace(/^«/, '').replace(/»$/, '')
  opiniones.push({ id: `opinion-${n}`, orden: Number(n), autor: autorYes, cita: { es: quitar(es), ca: quitar(ca), en: quitar(en) }, ocasion: { es: oes, ca: oca, en: oen } })
}

const dir = join(raiz, 'src', 'data')
mkdirSync(dir, { recursive: true })
const guardar = (nombre, datos) => writeFileSync(join(dir, nombre), JSON.stringify(datos, null, 2) + '\n')
guardar('categorias.json', categorias)
guardar('carta.json', carta)
guardar('alergenos.json', alergenos)
guardar('equipo.json', equipo)
guardar('opiniones.json', opiniones)
// Carta resumida para Caliu (función `chat` de Supabase), en castellano: el modelo la traduce al responder.
// Los nombres van en los 3 idiomas, para que use los mismos que la web.
const cartaCaliu = categorias.map((c) => ({
  categoria: c.nombre.es,
  ...(c.nota ? { nota: c.nota.es } : {}),
  platos: carta
    .filter((p) => p.categoria === c.id)
    .map((p) => ({
      nombre: p.nombre.es,
      nombreCa: p.nombre.ca,
      nombreEn: p.nombre.en,
      descripcion: p.descripcionCorta.es,
      ...(p.ingredientes ? { ingredientes: p.ingredientes.es } : {}),
      ...(p.pases ? { pases: p.pases.es } : {}),
      ...(p.maridaje ? { maridaje: p.maridaje.es } : {}),
      ...(p.zonaUva ? { zonaUva: p.zonaUva.es } : {}),
      alergenos: p.alergenos.es,
      precioEuros: p.precio,
    })),
}))
writeFileSync(join(raiz, 'supabase', 'functions', '_shared', 'carta-caliu.json'), JSON.stringify(cartaCaliu, null, 2) + '\n')

console.log({ categorias: categorias.length, carta: carta.length, alergenos: alergenos.length, equipo: equipo.length, opiniones: opiniones.length })
