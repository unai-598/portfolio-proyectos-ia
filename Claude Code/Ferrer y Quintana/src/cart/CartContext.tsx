import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { productoPorId, type Producto } from '../data/products'
import { precioEfectivo } from '../data/ofertas'

export const UMBRAL_ENVIO_GRATIS = 150
export const GASTOS_ENVIO = 5.95
const CLAVE = 'fq-cesta'

export interface Linea {
  productoId: string
  talla: string
  color: string
  cantidad: number
}

export interface LineaDetallada extends Linea {
  producto: Producto
  clave: string
}

interface Cesta {
  lineas: LineaDetallada[]
  unidades: number
  subtotal: number
  envio: number
  total: number
  abierta: boolean
  abrir: () => void
  cerrar: () => void
  anadir: (l: Omit<Linea, 'cantidad'>, cantidad?: number) => void
  cambiarCantidad: (clave: string, cantidad: number) => void
  quitar: (clave: string) => void
  vaciar: () => void
}

const Contexto = createContext<Cesta | null>(null)
const claveDe = (l: Omit<Linea, 'cantidad'>) => `${l.productoId}|${l.talla}|${l.color}`

function leer(): Linea[] {
  try {
    const bruto = localStorage.getItem(CLAVE)
    if (!bruto) return []
    const datos = JSON.parse(bruto)
    if (!Array.isArray(datos)) return []
    return datos
      .filter((l) => {
        const p = l && typeof l.productoId === 'string' ? productoPorId(l.productoId) : undefined
        return !!p && typeof l.talla === 'string' && p.tallas.some((t) => t.talla === l.talla) && typeof l.color === 'string' && p.colores.some((c) => c.nombre === l.color) && Number.isInteger(l.cantidad) && l.cantidad > 0
      })
      .map((l) => ({ productoId: l.productoId, talla: l.talla, color: l.color, cantidad: Math.min(10, l.cantidad) }))
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Linea[]>(leer)
  const [abierta, setAbierta] = useState(false)

  useEffect(() => {
    try { localStorage.setItem(CLAVE, JSON.stringify(items)) } catch { /* sin almacenamiento */ }
  }, [items])

  const anadir = useCallback((l: Omit<Linea, 'cantidad'>, cantidad = 1) => {
    setItems((prev) => {
      const k = claveDe(l)
      const hay = prev.find((x) => claveDe(x) === k)
      if (hay) return prev.map((x) => (claveDe(x) === k ? { ...x, cantidad: Math.min(10, x.cantidad + cantidad) } : x))
      return [...prev, { ...l, cantidad }]
    })
  }, [])
  const cambiarCantidad = useCallback((clave: string, cantidad: number) => {
    setItems((prev) => prev.flatMap((x) => (claveDe(x) !== clave ? [x] : cantidad < 1 ? [] : [{ ...x, cantidad: Math.min(10, cantidad) }])))
  }, [])
  const quitar = useCallback((clave: string) => setItems((prev) => prev.filter((x) => claveDe(x) !== clave)), [])
  const vaciar = useCallback(() => setItems([]), [])

  const valor = useMemo<Cesta>(() => {
    const lineas = items.flatMap((l) => {
      const producto = productoPorId(l.productoId)
      return producto ? [{ ...l, producto, clave: claveDe(l) }] : []
    })
    const unidades = lineas.reduce((a, l) => a + l.cantidad, 0)
    const subtotal = lineas.reduce((a, l) => a + l.cantidad * precioEfectivo(l.producto), 0)
    const envio = lineas.length === 0 || subtotal >= UMBRAL_ENVIO_GRATIS ? 0 : GASTOS_ENVIO
    return {
      lineas, unidades, subtotal, envio, total: subtotal + envio, abierta,
      abrir: () => setAbierta(true), cerrar: () => setAbierta(false),
      anadir, cambiarCantidad, quitar, vaciar,
    }
  }, [items, abierta, anadir, cambiarCantidad, quitar, vaciar])

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useCesta() {
  const c = useContext(Contexto)
  if (!c) throw new Error('useCesta debe usarse dentro de CartProvider')
  return c
}
