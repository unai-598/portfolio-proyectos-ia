// Clientes (datos/clientes.json) y cómo se reconoce quién envía el pedido.
// Se reconoce por teléfono, correo, nombre de la tienda o nombre y apellido del contacto.
// Un nombre de pila suelto («soy Marc», «Jordi») no basta: sale «Cliente no encontrado».
import type { RemitenteIA } from './ia.ts'
import { normalizarTexto } from './normalizar.ts'

export interface Cliente {
  /** Código del programa de gestión, p. ej. «C014». */
  codigo: string
  tienda: string
  contacto: string
  poblacion: string
  correo: string
  telefono: string
}

/** Palabras de tipo de negocio, que no distinguen una tienda de otra. */
const GENERICAS = new Set([
  'fontaneria', 'lampisteria', 'ferreteria', 'installacions', 'instalaciones', 'calefaccions', 'calefacciones',
  'reformes', 'reformas', 'clima', 'climatitzacio', 'climatizacion', 'comanda', 'pedido', 'sl', 'scp',
])

const soloCifras = (t: string) => t.replace(/\D/g, '').replace(/^(0034|34)(?=\d{9}$)/, '')
const palabrasDistintivas = (t: string) => normalizarTexto(t).split(' ').filter((p) => p && !GENERICAS.has(p))

export function buscarCliente(remitente: RemitenteIA, clientes: readonly Cliente[]): Cliente | null {
  const telefono = remitente.telefono ? soloCifras(remitente.telefono) : ''
  if (telefono.length >= 9) {
    const c = clientes.find((c) => soloCifras(c.telefono) === telefono)
    if (c) return c
  }
  const correo = remitente.correo?.trim().toLowerCase()
  if (correo) {
    const c = clientes.find((c) => c.correo.toLowerCase() === correo)
    if (c) return c
  }
  // La IA no siempre distingue la tienda del contacto (el título de una lista puede ser cualquiera de los dos):
  // cada texto se busca primero en su sitio y después en el otro.
  const { tienda, nombre } = remitente
  return (
    porTienda(tienda, clientes) ?? porContacto(nombre, clientes) ?? porTienda(nombre, clientes) ?? porContacto(tienda, clientes)
  )
}

function porTienda(texto: string | null, clientes: readonly Cliente[]): Cliente | null {
  const buscadas = palabrasDistintivas(texto ?? '')
  if (buscadas.length === 0) return null
  return clientes.find((c) => { const propias = palabrasDistintivas(c.tienda); return buscadas.every((p) => propias.includes(p)) }) ?? null
}

/** Hacen falta nombre y apellido como mínimo. */
function porContacto(texto: string | null, clientes: readonly Cliente[]): Cliente | null {
  const buscadas = normalizarTexto(texto ?? '').split(' ').filter(Boolean)
  if (buscadas.length < 2) return null
  return clientes.find((c) => { const propias = normalizarTexto(c.contacto).split(' '); return buscadas.every((p) => propias.includes(p)) }) ?? null
}

export const clientePorCodigo = (clientes: readonly Cliente[], codigo: string) =>
  clientes.find((c) => c.codigo === codigo) ?? null

/** Nombre de pila (primera palabra) para «Hola, {nombre de pila del contacto}:». */
export const nombreDePila = (nombre: string | null | undefined) => nombre?.trim().split(/\s+/)[0] || null
