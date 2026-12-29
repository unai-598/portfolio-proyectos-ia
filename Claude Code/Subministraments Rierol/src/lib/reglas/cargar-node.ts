// Carga los datos de datos/ con el sistema de archivos. SOLO para Node (tests y `npm run evaluar`);
// en la web se usan src/data/catalogo.ts y src/data/lecturas-ejemplo.ts.
import { readFileSync } from 'node:fs'
import { crearCatalogo, type Catalogo, type Producto } from './catalogo.ts'
import type { Cliente } from './clientes.ts'
import { validarRespuestaIA, type RespuestaIA } from './ia.ts'

const raiz = new URL('../../../', import.meta.url)
const leerJson = (ruta: string): unknown => JSON.parse(readFileSync(new URL(ruta, raiz), 'utf8'))

export const cargarProductos = () => leerJson('datos/catalogo.json') as Producto[]
export const cargarCatalogo = (): Catalogo => crearCatalogo(cargarProductos())
export const cargarClientes = () => leerJson('datos/clientes.json') as Cliente[]

export interface LecturasGuardadas {
  aviso?: string
  origen: string
  fecha: string | null
  modelo: string | null
  pedidos: Record<string, RespuestaIA>
}

/** Lecturas de E1–E9 escritas a mano (solo para los tests de las reglas). */
export const cargarLecturasReferencia = () => cargarLecturas('datos/lecturas-referencia.json')
/** Lecturas reales de E1–E9 que enseña la demo. */
export const cargarLecturasEjemplo = () => cargarLecturas('datos/lecturas-ejemplo.json')

function cargarLecturas(ruta: string): LecturasGuardadas {
  const bruto = leerJson(ruta) as LecturasGuardadas
  const pedidos: Record<string, RespuestaIA> = {}
  for (const [id, lectura] of Object.entries(bruto.pedidos)) {
    const v = validarRespuestaIA(lectura)
    if (!v.ok) throw new Error(`Lectura de ${id} no válida: ${v.errores.join('; ')}`)
    pedidos[id] = v.valor
  }
  return { ...bruto, pedidos }
}
