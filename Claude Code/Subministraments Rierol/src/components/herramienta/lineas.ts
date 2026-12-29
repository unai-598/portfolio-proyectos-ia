// HTML de las líneas de la pantalla de revisión (CONTENIDO.md 6.2 y 6.3). Solo pinta: los estados,
// motivos, importes y opciones ya vienen calculados por src/lib/reglas/ (evaluarRevision).
// La misma lista sirve de tabla en el ordenador y de tarjetas en el móvil (lo cambia el CSS).
import { T, rellenar, unidadDeVenta } from '@/data/textos'
import { claseLinea, htmlEstado } from '@/lib/estados'
import { euros } from '@/lib/formato'
import { formatoCantidad, type LineaEvaluada, type Producto } from '@/lib/reglas/index.ts'

export type Panel = 'opciones' | 'buscar' | 'cantidad' | null

export interface EstadoLineaUI {
  panel: Panel
  busqueda: string
  /** Lo escrito en «Cantidad» mientras se edita (se conserva al repintar). */
  cantidadEscrita: string | null
  errorCantidad: string | null
}

const R = T.revision

/** Escapa texto para meterlo en HTML. */
export const esc = (t: string | number) =>
  String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const conEuro = (v: number) => `${euros(v)} €`

/** «20 unidades», «1 barra», «2,5 metros». Sin producto, solo la cifra. */
export function textoCantidad(cantidad: number, producto: Producto | null): string {
  const cifra = formatoCantidad(cantidad)
  return producto ? `${cifra} ${unidadDeVenta(producto.unidad, cantidad)}` : cifra
}

/** Nombre del producto para leer en voz alta («Línea 2: {producto}…»). */
export const nombreLinea = (l: LineaEvaluada) => l.producto?.nombre ?? l.linea.loQuePidio

const celda = (clase: string, etiqueta: string, contenido: string) =>
  `<div class="linea__celda linea__celda--${clase}"><span class="linea__etiqueta">${esc(etiqueta)}</span><span class="linea__valor">${contenido}</span></div>`

function htmlProducto(p: Producto) {
  return `<span class="linea__ref mono">${esc(p.referencia)}</span> <span class="linea__nombre">${esc(p.nombre)}</span>`
}

/** Botón de un producto del catálogo (opciones, parecidos y resultados del buscador). */
export function htmlBotonProducto(p: Producto, n: number, actual: boolean, accion = 'elegir') {
  return `<button type="button" class="opcion" data-accion="${accion}" data-n="${n}" data-ref="${esc(p.referencia)}"${
    accion === 'elegir' ? ` aria-pressed="${actual}"` : ''
  }><span class="opcion__ref mono">${esc(p.referencia)}</span><span class="opcion__nombre">${esc(p.nombre)}</span><span class="opcion__precio cifras">${esc(conEuro(p.precio))}</span></button>`
}

function htmlPanel(l: LineaEvaluada, ui: EstadoLineaUI, resultados: Producto[] | null): string {
  const n = l.linea.n
  const id = `linea-${n}-panel`
  if (ui.panel === 'opciones') {
    return `<div class="linea__panel" id="${id}">
      <p class="linea__ayuda" id="linea-${n}-ayuda">${esc(R.acciones.ayudaElegirOtra)}</p>
      <ul class="linea__opciones" aria-labelledby="linea-${n}-ayuda">${l.opciones
        .map((p) => `<li>${htmlBotonProducto(p, n, p.referencia === l.producto?.referencia && !l.linea.dudaProducto)}</li>`)
        .join('')}</ul>
    </div>`
  }
  if (ui.panel === 'buscar') {
    return `<div class="linea__panel" id="${id}">
      <label class="campo__etiqueta" for="linea-${n}-buscar">${esc(R.buscador.etiqueta)}</label>
      <input type="search" id="linea-${n}-buscar" class="campo__control" placeholder="${esc(R.buscador.ejemplo)}" autocomplete="off" spellcheck="false" value="${esc(ui.busqueda)}" data-buscar="${n}" />
      <div class="linea__resultados" data-resultados="${n}">${htmlResultados(n, ui.busqueda, resultados)}</div>
    </div>`
  }
  if (ui.panel === 'cantidad') {
    const valor = ui.cantidadEscrita ?? formatoCantidad(l.linea.cantidad).replace(/\./g, '')
    const error = ui.errorCantidad
    return `<div class="linea__panel linea__panel--cantidad" id="${id}">
      <label class="campo__etiqueta" for="linea-${n}-cantidad">${esc(R.cantidad.etiqueta)}</label>
      <div class="cantidad-editor">
        <input type="text" inputmode="numeric" maxlength="7" id="linea-${n}-cantidad" class="campo__control cantidad-editor__campo cifras"
          aria-label="${esc(rellenar(T.lectorPantalla.campoCantidad, { producto: nombreLinea(l) }))}"
          value="${esc(valor)}" data-cantidad="${n}"${error ? ` aria-invalid="true" aria-describedby="linea-${n}-cantidad-error"` : ''} />
        <button type="button" class="boton boton--principal boton--pequeno" data-accion="guardar-cantidad" data-n="${n}">${esc(R.cantidad.guardar)}</button>
        <button type="button" class="boton boton--secundario boton--pequeno" data-accion="cancelar-cantidad" data-n="${n}">${esc(R.cantidad.cancelar)}</button>
      </div>
      ${error ? `<p class="campo__error" id="linea-${n}-cantidad-error">${esc(error)}</p>` : ''}
    </div>`
  }
  return ''
}

/** Resultados del buscador pequeño de una línea. null = aún no se ha escrito nada. */
export function htmlResultados(n: number, texto: string, resultados: Producto[] | null): string {
  if (resultados === null || !texto.trim()) return ''
  if (resultados.length === 0)
    return `<p class="campo__ayuda">${esc(rellenar(R.buscador.sinResultados, { texto: texto.trim() }))}</p>`
  return `<ul class="linea__opciones">${resultados.map((p) => `<li>${htmlBotonProducto(p, n, false)}</li>`).join('')}</ul>`
}

function botonAccion(accion: string, n: number, texto: string, opciones: { principal?: boolean; expandido?: boolean } = {}) {
  const clase = opciones.principal ? 'boton--principal' : 'boton--secundario'
  const expandido =
    opciones.expandido === undefined
      ? ''
      : ` aria-expanded="${opciones.expandido}" aria-controls="linea-${n}-panel"`
  return `<button type="button" class="boton ${clase} boton--pequeno" data-accion="${accion}" data-n="${n}"${expandido}>${esc(texto)}</button>`
}

export function htmlLinea(l: LineaEvaluada, ui: EstadoLineaUI, resultados: Producto[] | null): string {
  const n = l.linea.n
  const idNombre = `linea-${n}-nombre`

  if (l.linea.quitada) {
    return `<li class="linea linea--quitada" data-linea="${n}">
      <p class="linea__quitada"><span>${esc(R.lineaQuitada)}</span> <s class="texto-suave" id="${idNombre}">${esc(l.linea.loQuePidio)}</s></p>
      <button type="button" class="boton boton--secundario boton--pequeno" data-accion="deshacer" data-n="${n}" aria-describedby="${idNombre}">${esc(R.deshacer)}</button>
    </li>`
  }

  const p = l.producto
  const producto = p
    ? `<span id="${idNombre}">${htmlProducto(p)}</span>`
    : `<span id="${idNombre}" class="visualmente-oculto">${esc(l.linea.loQuePidio)}</span><span class="texto-suave">${esc(R.lineaRoja.texto)}</span>`
  const precio = l.precio === null ? esc(R.lineaRoja.sinPrecio) : esc(conEuro(l.precio))
  const importe = l.importe === null ? esc(l.textoSinImporte ?? '') : esc(conEuro(l.importe))
  const sinNumero = (v: number | null) => (v === null ? ' linea__valor--texto' : '')

  const motivos = l.motivos.map((m) => `<p class="linea__motivo">${esc(m)}</p>`).join('')
  let parecidos = ''
  if (!p) {
    parecidos =
      l.parecidos.length > 0
        ? `<p class="linea__ayuda" id="linea-${n}-parecidos">${esc(R.lineaRoja.parecidos)}</p>
           <ul class="linea__opciones" aria-labelledby="linea-${n}-parecidos">${l.parecidos
             .map((x) => `<li>${htmlBotonProducto(x, n, false)}</li>`)
             .join('')}</ul>`
        : `<p class="linea__ayuda">${esc(R.lineaRoja.sinParecidos)}</p>`
  }

  const A = R.acciones
  const botones = [
    l.puedeAceptar ? botonAccion('aceptar', n, A.aceptar, { principal: true }) : '',
    l.opciones.length >= 2 ? botonAccion('panel-opciones', n, A.elegirOtra, { expandido: ui.panel === 'opciones' }) : '',
    botonAccion('panel-buscar', n, A.buscarOtro, { expandido: ui.panel === 'buscar' }),
    botonAccion('panel-cantidad', n, A.cambiarCantidad, { expandido: ui.panel === 'cantidad' }),
    botonAccion('quitar', n, A.quitarLinea),
  ].join('')

  return `<li class="linea ${claseLinea(l.estado)}" data-linea="${n}" data-estado="${l.estado}" tabindex="-1" aria-labelledby="${idNombre}">
    <div class="linea__fila">
      ${celda('pidio', R.columnas[0], l.linea.anadida ? `<span class="texto-suave">${esc(R.lineaAnadida)}</span>` : `«${esc(l.linea.loQuePidio)}»`)}
      ${celda('producto', R.columnas[1], producto)}
      ${celda('cantidad', R.columnas[2], `<span class="cifras">${esc(textoCantidad(l.linea.cantidad, p))}</span>`)}
      ${celda('precio', R.columnas[3], `<span class="cifras${sinNumero(l.precio)}">${precio}</span>`)}
      ${celda('importe', R.columnas[4], `<span class="cifras${sinNumero(l.importe)}">${importe}</span>`)}
      ${celda('estado', R.columnas[5], htmlEstado(l.estado))}
    </div>
    ${motivos || parecidos ? `<div class="linea__motivos">${motivos}${parecidos}</div>` : ''}
    ${htmlPanel(l, ui, resultados)}
    <div class="linea__acciones" role="group" aria-labelledby="${idNombre}">${botones}</div>
  </li>`
}

/** Cabecera de columnas de la tabla (solo se ve en el ordenador; cada celda ya lleva su etiqueta). */
export const htmlCabeceraLineas = () =>
  `<div class="lineas__cabecera" aria-hidden="true">${R.columnas
    .map((c, i) => `<span class="lineas__columna lineas__columna--${i}">${esc(c)}</span>`)
    .join('')}</div>`
