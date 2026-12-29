// Corrector de la prueba (npm run evaluar): compara lo que deja la herramienta en la pantalla de revisión
// con la solución de evaluacion/soluciones.json. Sin IA y sin gastar nada.
//
// Reglas:
//   - Línea correcta: producto y cantidad bien. Una línea amarilla con el producto bueno también vale:
//     solo hay que pulsar «Aceptar».
//   - Si la solución admite 2 o 3 productos (el cliente no lo aclara), lo correcto es dudar. Elegir uno
//     en verde es un error colado, aunque sea uno de ellos.
//   - Si la solución no admite ninguno, lo correcto es «No lo encuentro».
//   - Error colado en verde: línea «Segura» que no corresponde a ninguna línea de la solución.
//   - Pedido perfecto: mismas líneas, todas correctas, y el cliente bien reconocido.
import type { ResultadoPedido } from '../evaluacion.ts'
import type { TipoPedido } from '../reglas/ia.ts'
import type { LineaEvaluada, VistaRevision } from '../reglas/revision.ts'

export interface LineaSolucion {
  /** Lo que escribe el cliente. Solo para que una persona pueda revisar la hoja. */
  pide: string
  /** 1 = ese producto. 2 o 3 = no está claro y hay que preguntar. Vacío = no está en el catálogo. */
  referencias: string[]
  /** null = vale cualquiera, porque el cliente pide algo que no tiene cantidad («lo de siempre»). */
  cantidad: number | null
}

export interface Solucion {
  id: string
  canal: ResultadoPedido['canal']
  dificil: boolean
  catalan: boolean
  tipo: TipoPedido
  /** Código del cliente. null = «Cliente no encontrado». En lo que no es un pedido no se corrige. */
  cliente: string | null
  lineas: LineaSolucion[]
}

function coincide(s: LineaSolucion, l: LineaEvaluada): boolean {
  if (s.cantidad !== null && l.linea.cantidad !== s.cantidad) return false
  if (s.referencias.length === 0) return l.producto === null
  if (l.producto === null || !s.referencias.includes(l.producto.referencia)) return false
  return s.referencias.length === 1 || l.linea.dudaProducto !== null
}

/** `vista` es null si la IA no ha contestado: ninguna línea cuenta como correcta. */
export function compararPedido(s: Solucion, vista: VistaRevision | null, tokens: ResultadoPedido['tokens']): ResultadoPedido {
  const libres = new Set(vista?.activas ?? [])
  let correctas = 0
  // Primero las líneas claras; las dudosas admiten más de un producto y podrían quitarles el sitio.
  const orden = [...s.lineas].sort((a, b) => Number(a.referencias.length > 1) - Number(b.referencias.length > 1))
  for (const linea of orden) {
    const encontrada = [...libres].find((l) => coincide(linea, l))
    if (!encontrada) continue
    libres.delete(encontrada)
    correctas++
  }
  const cliente = vista?.revision.cliente
  const codigo = cliente?.estado === 'encontrado' ? cliente.cliente.codigo : null
  return {
    id: s.id,
    canal: s.canal,
    dificil: s.dificil,
    lineas: s.lineas.length,
    lineasCorrectas: correctas,
    lineasVerdes: vista?.conteo.verdes ?? 0,
    verdesMal: [...libres].filter((l) => l.estado === 'segura').length,
    perfecto:
      vista?.revision.tipo === s.tipo &&
      correctas === s.lineas.length &&
      libres.size === 0 &&
      (s.tipo !== 'pedido' || codigo === s.cliente),
    tokens: { ...tokens },
  }
}

/** Versión corta: n elementos repartidos por toda la lista, para que haya de todos los canales. */
export function elegirRepartidos<T>(lista: readonly T[], n: number): T[] {
  if (n >= lista.length) return [...lista]
  return Array.from({ length: n }, (_, i) => lista[Math.floor(((i + 0.5) * lista.length) / n)]!)
}
