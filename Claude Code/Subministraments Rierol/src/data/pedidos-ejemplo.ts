// Pedidos de ejemplo E1–E9 de la demo (CONTENIDO.md, apartados 1, 5.1, 5.2 y 11), tipados.
// Fuente: datos/pedidos-ejemplo.json (lo valida también la colección `pedidosEjemplo` de src/content.config.ts
// al preparar la web). Se puede importar desde páginas y desde scripts del navegador.
//
// El Id (E1…E9) es SOLO para uso interno (PRD, prueba y código): no se enseña en la tarjeta ni lo lee el lector.
//
// Uso:
//   import { PEDIDOS_EJEMPLO, pedidoPorId } from '@/data/pedidos-ejemplo'
//   PEDIDOS_EJEMPLO.map((p) => p.tarjeta.cliente)
import datos from '../../datos/pedidos-ejemplo.json'

export type Canal = 'correo' | 'whatsapp' | 'pdf' | 'foto'
export type IdPedidoEjemplo = 'E1' | 'E2' | 'E3' | 'E4' | 'E5' | 'E6' | 'E7' | 'E8' | 'E9'

export interface ClienteEjemplo {
  /** Código del programa de gestión, p. ej. «C014». */
  codigo: string
  /** Nombre de la tienda: lo que se ve en «Cliente: {código} · {nombre de la tienda}». */
  tienda: string
  /** Persona de contacto. El saludo del borrador usa su nombre de pila (primera palabra). */
  contacto: string
  poblacion: string
}

export interface PedidoEjemplo {
  id: IdPedidoEjemplo
  orden: number
  canal: Canal
  /** Lo que se ve en la tarjeta: canal (de `canal`) · cliente · qué tiene de especial. */
  tarjeta: { cliente: string; especial: string }
  /** Cliente reconocido. `null` en E7: «Cliente no encontrado». */
  cliente: ClienteEjemplo | null
  /**
   * Quién lo envía. En pantalla se enseña como en CONTENIDO.md 5.2:
   *  - correo: «De: {nombre} <{correo}>»; whatsapp/foto: «De: {nombre} · {telefono}».
   *  - E7: solo el teléfono («De: +34 600 000 117»); el nombre es interno, el mensaje solo dice «soy Marc».
   *  - E3 (PDF): no tiene línea «De:»; la cabecera y el pie de la hoja ya dicen quién es.
   */
  remitente: { nombre: string; correo?: string; telefono?: string }
  /** Solo correos. */
  asunto?: string
  /** Texto tal como lo envió el cliente (correo y WhatsApp). Faltas y abreviaturas a propósito. */
  texto?: string
  /** Solo E3: hoja de pedido en PDF (la genera el código a partir de estos datos). */
  pdf?: {
    cabecera: string
    columnas: [string, string]
    filas: { descripcion: string; cantidad: number }[]
    pie: string
    alt: string
  }
  /** Solo E4 y E5: foto de public/media/ (usar con <Imagen src={foto.src} alt={foto.alt} />). */
  foto?: { src: string; alt: string }
  /** Solo E4: lo que pone la lista a mano (para la prueba; no se enseña como texto en la web). */
  transcripcion?: string
}

export const PEDIDOS_EJEMPLO = (datos as PedidoEjemplo[]).slice().sort((a, b) => a.orden - b.orden)

export const pedidoPorId = (id: IdPedidoEjemplo): PedidoEjemplo => {
  const pedido = PEDIDOS_EJEMPLO.find((p) => p.id === id)
  if (!pedido) throw new Error(`No existe el pedido de ejemplo ${id}`)
  return pedido
}

/** Nombre de pila del contacto para «Hola, {nombre de pila del contacto}:». null si no hay cliente. */
export const nombreDePila = (cliente: ClienteEjemplo | null): string | null =>
  cliente ? cliente.contacto.split(/\s+/)[0] ?? null : null
