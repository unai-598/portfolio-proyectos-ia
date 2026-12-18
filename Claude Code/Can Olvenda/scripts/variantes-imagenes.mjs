// Crea versiones más pequeñas de cada foto de public/media/ para que el móvil no descargue la foto entera.
// Salen en public/media/_variantes/<misma ruta>-<ancho>.webp (solo los anchos menores que el original).
// El componente src/components/Imagen.astro las ofrece al navegador con srcset, que elige la que necesita.
// Se ejecuta solo antes de compilar (npm run build y npm run dev). Si la variante ya existe y es más nueva
// que la foto, no se vuelve a crear. Las fotos originales no se tocan.
import { existsSync, mkdirSync, readdirSync, statSync, rmSync } from 'node:fs'
import { dirname, join, relative, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

// Mismos anchos que en src/components/Imagen.astro (ANCHOS).
export const ANCHOS = [480, 800, 1200, 1600]
const CALIDAD = 74

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const media = join(raiz, 'public', 'media')
const salida = join(media, '_variantes')

const fotos = []
;(function recorrer(dir) {
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre)
    if (ruta === salida || nombre === 'og') continue // la Open Graph va entera
    if (statSync(ruta).isDirectory()) recorrer(ruta)
    else if (['.webp', '.jpg', '.jpeg', '.png'].includes(extname(nombre).toLowerCase())) fotos.push(ruta)
  }
})(media)

const esperadas = new Set()
let creadas = 0
for (const foto of fotos) {
  const { width } = await sharp(foto).metadata()
  const base = relative(media, foto).slice(0, -extname(foto).length)
  const fechaFoto = statSync(foto).mtimeMs
  for (const ancho of ANCHOS.filter((a) => a < (width ?? 0))) {
    const destino = join(salida, `${base}-${ancho}.webp`)
    esperadas.add(destino)
    if (existsSync(destino) && statSync(destino).mtimeMs >= fechaFoto) continue
    mkdirSync(dirname(destino), { recursive: true })
    await sharp(foto).resize({ width: ancho }).webp({ quality: CALIDAD }).toFile(destino)
    creadas++
  }
}

// Borra variantes de fotos que ya no existen.
let borradas = 0
;(function limpiar(dir) {
  if (!existsSync(dir)) return
  for (const nombre of readdirSync(dir)) {
    const ruta = join(dir, nombre)
    if (statSync(ruta).isDirectory()) limpiar(ruta)
    else if (!esperadas.has(ruta)) {
      rmSync(ruta)
      borradas++
    }
  }
})(salida)

console.log(`Variantes de fotos: ${fotos.length} fotos, ${esperadas.size} variantes (${creadas} nuevas, ${borradas} borradas).`)
