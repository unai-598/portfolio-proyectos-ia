// Genera supabase/functions/_shared/catalogo.ts a partir de src/data (fuente única de precios).
// Las Edge Functions (Deno) no pueden importar src/, así que llevan una copia mínima del catálogo
// para calcular los precios en el servidor y no fiarse del navegador.
// Uso: npm run catalogo:servidor   (repetir cada vez que cambien precios, tallas, colores u ofertas)
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const { productos } = await import(pathToFileURL(resolve(raiz, 'src/data/products.ts')).href)
const { OFERTAS, precioEfectivo } = await import(pathToFileURL(resolve(raiz, 'src/data/ofertas.ts')).href)

const catalogo = Object.fromEntries(
  productos.map((p) => [
    p.id,
    {
      nombre: p.nombre,
      precioEur: precioEfectivo(p), // precio con la oferta ya aplicada
      tallas: p.tallas.filter((t) => t.disponible).map((t) => t.talla),
      colores: p.colores.map((c) => c.nombre),
    },
  ]),
)

const salida = resolve(raiz, 'supabase/functions/_shared/catalogo.ts')
mkdirSync(dirname(salida), { recursive: true })
writeFileSync(
  salida,
  `// GENERADO por scripts/generar-catalogo-servidor.mjs. No editar a mano.\n` +
    `export interface ProductoServidor { nombre: string; precioEur: number; tallas: string[]; colores: string[] }\n` +
    `export const CATALOGO: Record<string, ProductoServidor> = ${JSON.stringify(catalogo, null, 2)}\n` +
    `export const UMBRAL_ENVIO_GRATIS_EUR = 150\n` +
    `export const GASTOS_ENVIO_EUR = 5.95\n`,
)
console.log(`Catálogo escrito: ${productos.length} productos, ${Object.keys(OFERTAS).length} con oferta -> ${salida}`)
