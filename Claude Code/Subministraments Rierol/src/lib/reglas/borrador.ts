// Borrador de respuesta al cliente (CONTENIDO.md, apartado 7). Lo arma el código, nunca la IA:
// saludo, cuerpo (todo claro o preguntas), cierre y firma. Cada pregunta desaparece en cuanto se
// resuelve su línea, porque el borrador se vuelve a armar con cada cambio.
//
// «Si la persona cambia el mensaje con sus propias palabras, la herramienta ya no lo toca»: eso lo
// decide la pantalla (compara lo escrito con el último borrador generado, ver `editadoAMano`).
import { T, rellenar } from '../../data/textos.ts'
import { euros } from '../formato.ts'
import { nombreDePila } from './clientes.ts'
import type { RemitenteIA, TipoPedido } from './ia.ts'
import type { EstadoCliente, LineaEvaluada, Totales } from './revision.ts'

export interface DatosBorrador {
  tipo: TipoPedido
  remitente: RemitenteIA
  cliente: EstadoCliente
  /** Líneas que siguen en el pedido (sin las quitadas). */
  activas: readonly LineaEvaluada[]
  totales: Totales
}

/** null si no es un pedido: en su sitio sale «No se prepara respuesta porque no es un pedido…». */
export function armarBorrador(d: DatosBorrador): string | null {
  if (d.tipo === 'noEsPedido') return null
  const P = T.respuesta.piezas

  const nombre =
    d.cliente.estado === 'encontrado' ? nombreDePila(d.cliente.cliente.contacto) : nombreDePila(d.remitente.nombre)
  const saludo = nombre ? rellenar(P.saludo, { 'nombre de pila del contacto': nombre }) : P.saludoSinNombre
  const final = `${P.cierre}\n${P.firma}`

  if (d.tipo === 'ilegible') return [saludo, P.ilegible, final].join('\n\n')

  const preguntas = d.activas.flatMap((l) => l.preguntas)
  if (d.cliente.estado === 'nuevo') preguntas.push(P.clienteNuevo)

  const cuerpo =
    preguntas.length === 0
      ? d.activas.length === 1
        ? rellenar(P.todoClaroUnaLinea, { total: euros(d.totales.total) })
        : rellenar(P.todoClaro, { n: d.activas.length, total: euros(d.totales.total) })
      : [P.hayPreguntas, ...preguntas].join('\n')

  return [saludo, cuerpo, final].join('\n\n')
}

/** true si lo que hay en la caja ya no es el último borrador que escribió la herramienta. */
export const editadoAMano = (textoActual: string, ultimoGenerado: string | null) =>
  ultimoGenerado !== null && textoActual !== ultimoGenerado
