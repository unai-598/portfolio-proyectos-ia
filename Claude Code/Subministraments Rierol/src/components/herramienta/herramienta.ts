// Script de la sección «La herramienta» (solo navegador). Conecta la pantalla con las reglas de
// src/lib/reglas/ (que deciden colores, motivos, importes, totales, botón de aprobar y borrador) y con
// src/lib/api.ts (la función de Supabase, para el pedido propio y «Pasarlo ahora por la IA»).
//
// Vistas: «elegir» (ejemplos + pedido propio) → «revision» → «aprobado». Solo una visible a la vez.
// Accesibilidad: foco gestionado al cambiar de vista y al repintar líneas; anuncios del apartado 11 con
// anunciar(); todo se usa con teclado (Intro guarda y Escape cancela en «Cantidad»; Escape cierra paneles).
import { CATALOGO, CLIENTES } from '@/data/catalogo'
import { lecturaGuardada } from '@/data/lecturas-ejemplo'
import { pedidoPorId, type IdPedidoEjemplo, type PedidoEjemplo } from '@/data/pedidos-ejemplo'
import { T, rellenar } from '@/data/textos'
import { anunciar } from '@/lib/anunciar'
import { aBase64, leerPedido, type PeticionPedido, type ResultadoPedido } from '@/lib/api'
import { ESTADOS } from '@/lib/estados'
import { entero, euros, megas, numero } from '@/lib/formato'
import {
  aceptarLinea,
  anadirLinea,
  buscarEnCatalogo,
  cambiarCantidad,
  conRemitenteDelCanal,
  crearRevision,
  deshacerQuitar,
  editadoAMano,
  elegirCliente,
  elegirProducto,
  evaluarRevision,
  lineasAprobadas,
  numeroProvisional,
  productoPorReferencia,
  quitarLinea,
  type Producto,
  type RespuestaIA,
  type Revision,
  type VistaRevision,
} from '@/lib/reglas/index.ts'
import { esc, htmlCabeceraLineas, htmlLinea, htmlResultados, nombreLinea, textoCantidad, type EstadoLineaUI } from './lineas'
import { prepararVentanaHoja } from './ventana-hoja'

// ------------------------------------------------------------------ Límites del pedido propio (PRD, apartado 5)
const MAX_CARACTERES = 2000
const MAX_PAGINAS_PDF = 3
const MB = 1024 * 1024
/** Peso máximo de una foto o un PDF. */
const MAX_BYTES_ARCHIVO = 4 * MB
const TIPOS_FOTO = ['image/jpeg', 'image/png', 'image/webp']
/** La foto se reduce en el navegador antes de enviarla (lado largo como mucho). */
const LADO_MAXIMO_FOTO = 2000
const RESULTADOS_BUSCADOR = 8

const R = T.revision
const P = T.herramienta.propio

/** «1,2 MB», o en KB si pesa menos de 0,1 MB (para que no salga «0,0 MB»). */
const tamanoArchivo = (bytes: number) =>
  bytes < MB / 10 ? `${entero(Math.ceil(bytes / 1024))} KB` : `${megas(bytes)} MB`

type Vista = 'elegir' | 'revision' | 'aprobado'
type PestanaPropio = 'escribir' | 'pdf' | 'foto'
type PestanaRevision = 'original' | 'lineas' | 'respuesta'

/** Lo que se enseña en «Pedido original» de un pedido propio. */
type OriginalPropio =
  | { tipo: 'texto'; texto: string }
  | { tipo: 'pdf'; nombre: string; tamano: string; archivo: File }
  | { tipo: 'foto'; nombre: string; tamano: string; url: string }

interface Sesion {
  origen: { tipo: 'ejemplo'; id: IdPedidoEjemplo } | { tipo: 'propio'; original: OriginalPropio }
  revision: Revision
  vista: VistaRevision
  /** El cliente no se reconoció: el selector se queda aunque ya se haya elegido uno. */
  conSelector: boolean
  lineasUI: Map<number, EstadoLineaUI>
  ultimoGenerado: string | null
  editado: boolean
  /** Segundos que tardó la IA (pedido propio o «Pasarlo ahora por la IA»). */
  segundos: number | null
  /** Modelo que usó la IA (lo devuelve la función), para la etiqueta de un ejemplo pasado ahora por la IA. */
  modelo: string | null
}

const $ = <E extends Element = HTMLElement>(raiz: ParentNode, sel: string): E => raiz.querySelector<E>(sel)!

export function iniciarHerramienta() {
  const raiz = document.querySelector<HTMLElement>('[data-herramienta]')
  if (!raiz) return

  // ---------------------------------------------------------------- Elementos
  const vistas = {
    elegir: $(raiz, '[data-vista="elegir"]'),
    revision: $(raiz, '[data-vista="revision"]'),
    aprobado: $(raiz, '[data-vista="aprobado"]'),
  } as Record<Vista, HTMLElement>
  const rev = $(raiz, '[data-revision]')
  const el = {
    volver: $<HTMLButtonElement>(rev, '[data-volver]'),
    origenEjemplo: $(rev, '[data-origen-ejemplo]'),
    origenTardado: $(rev, '[data-origen-tardado]'),
    iaEjemplo: $(rev, '[data-ia-ejemplo]'),
    pasarIA: $<HTMLButtonElement>(rev, '[data-pasar-ia]'),
    iaEstado: $(rev, '[data-ia-estado]'),
    iaError: $(rev, '[data-ia-error]'),
    cliente: $(rev, '[data-cliente]'),
    original: $(rev, '[data-original]'),
    detalleCanal: rev.querySelector<HTMLElement>('.bandeja-marco__detalle'),
    tituloLineas: $(rev, '#revision-titulo-lineas'),
    lineas: $(rev, '[data-lineas]'),
    anadir: $(rev, '[data-anadir]'),
    anadirBoton: $<HTMLButtonElement>(rev, '[data-anadir-boton]'),
    anadirPanel: $(rev, '[data-anadir-panel]'),
    anadirBuscar: $<HTMLInputElement>(rev, '[data-anadir-buscar]'),
    anadirResultados: $(rev, '[data-anadir-resultados]'),
    totales: $(rev, '[data-totales]'),
    base: $(rev, '[data-total="base"]'),
    iva: $(rev, '[data-total="iva"]'),
    total: $(rev, '[data-total="total"]'),
    editor: $(rev, '[data-respuesta-editor]'),
    borrador: $<HTMLTextAreaElement>(rev, '[data-borrador]'),
    borradorNota: $(rev, '[data-borrador-nota]'),
    sinRespuesta: $(rev, '[data-respuesta-no-pedido]'),
    aprobarBarra: $(rev, '[data-aprobar-barra]'),
    aprobar: $<HTMLButtonElement>(rev, '[data-aprobar]'),
  }
  const ap = vistas.aprobado
  const ventanaHoja = prepararVentanaHoja($<HTMLDialogElement>(rev, '[data-ventana-hoja]'))

  let sesion: Sesion | null = null
  let ultimaTarjeta: IdPedidoEjemplo | null = null
  /** Lectura de la IA en marcha (solo 1 a la vez). Se corta al abrir otro pedido, volver o aprobar. */
  let enCurso: AbortController | null = null
  const cortarLectura = () => enCurso?.abort()

  // ---------------------------------------------------------------- Vistas
  function mostrarVista(v: Vista) {
    for (const [nombre, nodo] of Object.entries(vistas)) nodo.hidden = nombre !== v
  }

  function enfocar(nodo: HTMLElement | null) {
    if (!nodo) return
    nodo.focus({ preventScroll: true })
    nodo.scrollIntoView({ block: 'nearest', behavior: reducirMovimiento() ? 'auto' : 'smooth' })
  }
  const reducirMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches

  // ---------------------------------------------------------------- Pestañas accesibles (genéricas)
  function conectarPestanas(lista: HTMLElement, alCambiar: (id: string) => void) {
    const botones = [...lista.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
    const activar = (b: HTMLButtonElement, foco: boolean) => {
      for (const x of botones) {
        const sel = x === b
        x.setAttribute('aria-selected', String(sel))
        x.tabIndex = sel ? 0 : -1
      }
      if (foco) b.focus()
      alCambiar(b.dataset.pestana!)
    }
    lista.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[role="tab"]')
      if (b) activar(b, false)
    })
    lista.addEventListener('keydown', (e) => {
      const i = botones.indexOf(document.activeElement as HTMLButtonElement)
      if (i < 0) return
      let j = -1
      if (e.key === 'ArrowRight') j = (i + 1) % botones.length
      else if (e.key === 'ArrowLeft') j = (i - 1 + botones.length) % botones.length
      else if (e.key === 'Home') j = 0
      else if (e.key === 'End') j = botones.length - 1
      if (j < 0) return
      e.preventDefault()
      activar(botones[j]!, true)
    })
    return (id: string) => {
      const b = botones.find((x) => x.dataset.pestana === id)
      if (b) activar(b, false)
    }
  }

  // ---------------------------------------------------------------- Pestañas de la revisión (solo móvil)
  const movil = matchMedia('(max-width: 59.99em)')
  let pestanaRevision: PestanaRevision = 'lineas'
  const panelesRevision = [...rev.querySelectorAll<HTMLElement>('[data-panel-revision]')]
  function aplicarPestanasRevision() {
    for (const p of panelesRevision) {
      const id = p.dataset.panelRevision as PestanaRevision
      if (movil.matches) {
        p.setAttribute('role', 'tabpanel')
        p.setAttribute('aria-labelledby', `revision-pestana-${id}`)
        p.hidden = id !== pestanaRevision
      } else {
        p.removeAttribute('role')
        p.removeAttribute('aria-labelledby')
        p.hidden = false
      }
    }
  }
  const barraPestanas = $(rev, '[data-pestanas-revision]')
  const cuerpoRevision = $(rev, '.revision__cuerpo')
  const elegirPestanaRevision = conectarPestanas(barraPestanas, (id) => {
    pestanaRevision = id as PestanaRevision
    aplicarPestanasRevision()
    // Si se había bajado por la pestaña anterior, la nueva se enseña desde su principio.
    const tapado = barraPestanas.getBoundingClientRect().bottom
    if (movil.matches && cuerpoRevision.getBoundingClientRect().top < tapado)
      cuerpoRevision.scrollIntoView({ block: 'start', behavior: 'instant' })
  })
  movil.addEventListener('change', aplicarPestanasRevision)
  aplicarPestanasRevision()

  // ---------------------------------------------------------------- Cargar un pedido en la revisión
  function nuevaSesion(
    origen: Sesion['origen'],
    respuesta: RespuestaIA,
    segundos: number | null,
    modelo: string | null = null,
  ): Sesion {
    const pedido = origen.tipo === 'ejemplo' ? pedidoPorId(origen.id) : null
    const leido = pedido?.canal === 'foto' ? conRemitenteDelCanal(respuesta, pedido.remitente) : respuesta
    const revision = crearRevision(leido, CATALOGO, CLIENTES)
    const vista = evaluarRevision(revision, CATALOGO)
    const lineasUI = new Map<number, EstadoLineaUI>()
    for (const l of vista.lineas) {
      // La duda de producto se enseña ya con sus opciones abiertas (referencia visual del PRD).
      const abrir = l.linea.dudaProducto && l.opciones.length >= 2 ? 'opciones' : null
      lineasUI.set(l.linea.n, { panel: abrir, busqueda: '', cantidadEscrita: null, errorCantidad: null })
    }
    return {
      origen,
      revision,
      vista,
      conSelector: revision.cliente.estado === 'noEncontrado',
      lineasUI,
      ultimoGenerado: null,
      editado: false,
      segundos,
      modelo,
    }
  }

  function abrirRevision(s: Sesion) {
    cortarLectura()
    soltarFoto(s)
    sesion = s
    pintarOrigen()
    pintarOriginal()
    pintarCliente()
    abrirAnadir(false)
    el.borrador.value = ''
    el.borradorNota.hidden = true
    el.borrador.removeAttribute('aria-describedby')
    pintarTodo()
    el.iaEstado.textContent = ''
    el.iaError.textContent = ''
    mostrarVista('revision')
    pestanaRevision = 'lineas'
    elegirPestanaRevision('lineas')
    // La pantalla empieza en la cabecera de la revisión: así se ven la etiqueta del resultado y las primeras líneas.
    el.tituloLineas.focus({ preventScroll: true })
    rev.scrollIntoView({ block: 'start', behavior: reducirMovimiento() ? 'auto' : 'smooth' })
  }

  function cargarEjemplo(id: IdPedidoEjemplo) {
    ultimaTarjeta = id
    const s = nuevaSesion({ tipo: 'ejemplo', id }, lecturaGuardada(id), null)
    abrirRevision(s)
    anunciarCarga(pedidoPorId(id), s.vista)
  }

  function anunciarCarga(pedido: PedidoEjemplo | null, vista: VistaRevision) {
    const c = vista.conteo
    const datos = { n: c.n, verdes: c.verdes, amarillas: c.amarillas, rojas: c.rojas }
    if (!pedido) return
    anunciar(
      pedido.cliente
        ? rellenar(T.lectorPantalla.ejemploCargado, { 'cliente de la tarjeta': pedido.tarjeta.cliente, ...datos })
        : rellenar(T.lectorPantalla.ejemploCargadoDesconocido, datos),
    )
  }

  // ---------------------------------------------------------------- Cabecera de la revisión
  function pintarOrigen() {
    if (!sesion) return
    const esEjemplo = sesion.origen.tipo === 'ejemplo'
    const tardado = sesion.segundos !== null
    el.origenEjemplo.hidden = !esEjemplo || tardado
    el.origenTardado.hidden = !tardado
    if (tardado) {
      const X = numero(sesion.segundos!, 1)
      el.origenTardado.textContent =
        esEjemplo && sesion.modelo
          ? rellenar(T.herramienta.ejemplos.etiquetaNueva, { modelo: sesion.modelo, X })
          : rellenar(P.alAcabar, { X })
    }
    // La etiqueta provisional o de la prueba (ETIQUETA_RESULTADO) ya viene pintada en Revision.astro.
    el.iaEjemplo.hidden = !esEjemplo
  }

  function pintarOriginal() {
    if (!sesion) return
    ventanaHoja.cerrar()
    el.original.replaceChildren()
    // Con un PDF propio, la revisión le deja más sitio al pedido original para que se lea la letra
    rev.classList.toggle('revision--pdf', sesion.origen.tipo === 'propio' && sesion.origen.original.tipo === 'pdf')
    let canal: string | null = null
    if (sesion.origen.tipo === 'ejemplo') {
      const id = sesion.origen.id
      const plantilla = raiz!.querySelector<HTMLTemplateElement>(`template[data-original-ejemplo="${id}"]`)
      if (plantilla) el.original.append(plantilla.content.cloneNode(true))
      canal = T.herramienta.canales[pedidoPorId(id).canal]
    } else {
      const o = sesion.origen.original
      const papel = document.createElement('div')
      if (o.tipo === 'texto') {
        papel.className = 'original__papel'
        const p = document.createElement('p')
        p.className = 'original__texto'
        p.textContent = o.texto
        papel.append(p)
        el.original.append(papel)
      } else if (o.tipo === 'pdf') {
        canal = T.herramienta.canales.pdf
        papel.className = 'original__papel'
        papel.textContent = rellenar(P.archivoElegido, { 'nombre del archivo': o.nombre, tamaño: o.tamano })
        el.original.append(papel)
        void pintarPdf(papel, o)
      } else {
        canal = T.herramienta.canales.foto
        const img = document.createElement('img')
        img.className = 'original__foto-propia'
        img.src = o.url
        img.alt = rellenar(T.lectorPantalla.fotoSubida, { 'nombre del archivo': o.nombre })
        el.original.append(img)
      }
    }
    if (el.detalleCanal) {
      // Un pedido escrito o pegado no dice por dónde llegó: sin línea «Llegó por».
      el.detalleCanal.hidden = canal === null
      if (canal) el.detalleCanal.textContent = rellenar(R.canal, { canal })
    }
  }

  /** Cambia el nombre del PDF por sus páginas dibujadas. Si no se puede (p. ej., pide contraseña), se queda el nombre. */
  async function pintarPdf(papel: HTMLElement, o: Extract<OriginalPropio, { tipo: 'pdf' }>) {
    try {
      const { dibujarPdf } = await import('./visor-pdf')
      const hojas = await dibujarPdf(o.archivo)
      if (!papel.isConnected) return // mientras se dibujaba se ha abierto otro pedido
      const botones = hojas.map((hoja, i) => {
        const datos = { n: i + 1, total: hojas.length, 'nombre del archivo': o.nombre }
        hoja.className = 'original__hoja-pdf'
        hoja.setAttribute('role', 'img')
        hoja.setAttribute('aria-label', rellenar(T.lectorPantalla.pdfSubido, datos))
        const boton = document.createElement('button')
        boton.type = 'button'
        boton.className = 'original__ampliar'
        boton.setAttribute('aria-label', rellenar(T.lectorPantalla.ampliarPagina, datos))
        const texto = document.createElement('span')
        texto.className = 'original__ampliar-texto'
        texto.textContent = R.hoja.ampliar
        boton.append(texto, hoja)
        boton.addEventListener('click', () => ventanaHoja.abrir(hojas, i, o.nombre))
        return boton
      })
      const paginas = document.createElement('div')
      paginas.className = 'original__paginas'
      paginas.append(...botones)
      papel.replaceWith(paginas)
    } catch (e) {
      if (papel.isConnected) rev.classList.remove('revision--pdf')
      console.warn('No se ha podido dibujar el PDF', e)
    }
  }

  function pintarCliente() {
    if (!sesion) return
    const c = sesion.revision.cliente
    const partes: string[] = []
    if (c.estado === 'encontrado')
      partes.push(
        `<p class="revision__cliente-nombre">${esc(rellenar(R.clienteReconocido, { código: c.cliente.codigo, 'nombre de la tienda': c.cliente.tienda }))}</p>`,
      )
    if (sesion.conSelector) {
      if (c.estado === 'noEncontrado')
        partes.push(`<p class="revision__cliente-aviso">${esc(R.clienteNoReconocido)}</p>`)
      const actual = c.estado === 'encontrado' ? c.cliente.codigo : c.estado === 'nuevo' ? 'nuevo' : ''
      const opciones = [
        `<option value="" disabled${actual ? '' : ' selected'}>${esc(R.selectorCliente)}</option>`,
        ...CLIENTES.map(
          (x) =>
            `<option value="${esc(x.codigo)}"${actual === x.codigo ? ' selected' : ''}>${esc(
              rellenar(R.clienteReconocido, { código: x.codigo, 'nombre de la tienda': x.tienda }).replace(/^[^:]+:\s*/, ''),
            )}</option>`,
        ),
        `<option value="nuevo"${actual === 'nuevo' ? ' selected' : ''}>${esc(R.opcionClienteNuevo)}</option>`,
      ]
      partes.push(`<div class="revision__selector">
        <label class="campo__etiqueta" for="revision-cliente">${esc(R.selectorCliente)}</label>
        <select id="revision-cliente" class="campo__control" data-selector-cliente>${opciones.join('')}</select>
      </div>`)
      if (c.estado === 'nuevo') partes.push(`<p class="campo__ayuda">${esc(R.notaClienteNuevo)}</p>`)
    }
    el.cliente.innerHTML = partes.join('')
    el.cliente.classList.toggle('revision__cliente--pendiente', c.estado === 'noEncontrado')
  }

  // ---------------------------------------------------------------- Líneas, totales, borrador y aprobar
  function resultadosBusqueda(n: number): Producto[] | null {
    const ui = sesion?.lineasUI.get(n)
    if (!ui || ui.panel !== 'buscar' || !ui.busqueda.trim()) return null
    return buscarEnCatalogo(CATALOGO, ui.busqueda, { max: RESULTADOS_BUSCADOR }).map((c) => c.producto)
  }

  function pintarLineas() {
    if (!sesion) return
    const v = sesion.vista
    const tipo = v.revision.tipo
    if (tipo === 'ilegible') {
      el.lineas.innerHTML = `<div class="aviso aviso--error">
        <p class="aviso__titulo">${esc(T.errores.ilegible.titulo)}</p>
        ${v.revision.motivoIlegible ? `<div class="aviso__texto">${esc(v.revision.motivoIlegible)}</div>` : ''}
        <div class="aviso__botones">
          <button type="button" class="boton boton--secundario boton--pequeno" data-ir-propio="escribir">${esc(T.errores.ilegible.botonEscribir)}</button>
          <button type="button" class="boton boton--secundario boton--pequeno" data-ir-propio="foto">${esc(T.errores.ilegible.botonOtraFoto)}</button>
        </div>
      </div>`
    } else if (tipo === 'noEsPedido') {
      el.lineas.innerHTML = `<div class="aviso aviso--info">
        <p class="aviso__titulo">${esc(T.errores.noEsPedido.titulo)}</p>
        <div class="aviso__texto">${esc(T.errores.noEsPedido.texto)}</div>
      </div>`
    } else {
      el.lineas.innerHTML = `${htmlCabeceraLineas()}<ol class="lineas">${v.lineas
        .map((l) => htmlLinea(l, sesion!.lineasUI.get(l.linea.n)!, resultadosBusqueda(l.linea.n)))
        .join('')}</ol>`
    }
    el.totales.hidden = el.anadir.hidden = tipo !== 'pedido'
  }

  function pintarTotales() {
    if (!sesion) return
    const t = sesion.vista.totales
    el.base.textContent = `${euros(t.base)} €`
    el.iva.textContent = `${euros(t.iva)} €`
    el.total.textContent = `${euros(t.total)} €`
  }

  function pintarBorrador() {
    if (!sesion) return
    const borrador = sesion.vista.borrador
    el.editor.hidden = borrador === null
    el.sinRespuesta.hidden = borrador !== null
    // Desde que la persona escribe algo suyo, la herramienta ya no toca el mensaje (CONTENIDO.md 7).
    if (borrador === null || sesion.editado) return
    el.borrador.value = borrador
    sesion.ultimoGenerado = borrador
  }

  function pintarAprobar() {
    if (!sesion) return
    const a = sesion.vista.aprobar
    el.aprobarBarra.hidden = a === null
    if (!a) return
    el.aprobar.textContent = a.texto
    el.aprobar.setAttribute('aria-disabled', String(!a.activo))
  }

  function pintarTodo() {
    pintarLineas()
    pintarTotales()
    pintarBorrador()
    pintarAprobar()
  }

  /** Aplica un cambio en la revisión, repinta y lee en voz alta lo que ha cambiado (apartado 11). */
  function aplicar(nueva: Revision, opciones: { foco?: string; anuncio?: string[] } = {}) {
    if (!sesion) return
    const antes = sesion.vista
    sesion.revision = nueva
    sesion.vista = evaluarRevision(nueva, CATALOGO)
    const despues = sesion.vista
    pintarTodo()

    const avisos = [...(opciones.anuncio ?? [])]
    for (const l of despues.lineas) {
      const previa = antes.lineas.find((x) => x.linea.n === l.linea.n)
      if (!l.linea.quitada && previa && !previa.linea.quitada && previa.estado !== l.estado) {
        // El color pasa poco a poco del estado anterior al nuevo (herramienta.css, data-desde)
        el.lineas.querySelector<HTMLElement>(selLinea(l.linea.n))?.setAttribute('data-desde', previa.estado)
        avisos.push(
          rellenar(T.lectorPantalla.lineaCambia, {
            n: l.linea.n,
            producto: nombreLinea(l),
            estado: ESTADOS[l.estado].etiqueta,
          }),
        )
      }
    }
    if (antes.totales.total !== despues.totales.total)
      avisos.push(rellenar(T.lectorPantalla.totalCambia, { total: euros(despues.totales.total) }))
    if (despues.aprobar?.activo && !antes.aprobar?.activo) avisos.push(T.lectorPantalla.aprobarActivo)
    if (avisos.length) anunciar(avisos.join(' '))

    if (opciones.foco) enfocar(el.lineas.querySelector<HTMLElement>(opciones.foco) ?? el.tituloLineas)
  }

  const ui = (n: number) => sesion!.lineasUI.get(n)!
  const selLinea = (n: number, extra = '') => `[data-linea="${n}"]${extra ? ` ${extra}` : ''}`
  const selBoton = (n: number, accion: string) => selLinea(n, `[data-accion="${accion}"]`)

  /** Abre o cierra un panel de una línea (solo uno abierto por línea). */
  function alternarPanel(n: number, panel: 'opciones' | 'buscar' | 'cantidad') {
    const u = ui(n)
    const abrir = u.panel !== panel
    u.panel = abrir ? panel : null
    u.errorCantidad = null
    u.cantidadEscrita = null
    if (panel === 'buscar' && abrir) u.busqueda = ''
    pintarLineas()
    if (!abrir) return enfocar(el.lineas.querySelector(selBoton(n, `panel-${panel}`)))
    const destino =
      panel === 'buscar'
        ? selLinea(n, '[data-buscar]')
        : panel === 'cantidad'
          ? selLinea(n, '[data-cantidad]')
          : selLinea(n, '.opcion')
    const campo = el.lineas.querySelector<HTMLElement>(destino)
    enfocar(campo)
    if (campo instanceof HTMLInputElement) campo.select()
  }

  function cerrarPanel(n: number) {
    const u = ui(n)
    const panel = u.panel
    if (!panel) return
    u.panel = null
    u.errorCantidad = null
    u.cantidadEscrita = null
    pintarLineas()
    enfocar(el.lineas.querySelector(selBoton(n, `panel-${panel}`)))
  }

  function guardarCantidad(n: number) {
    if (!sesion) return
    const campo = el.lineas.querySelector<HTMLInputElement>(`[data-cantidad="${n}"]`)
    const r = cambiarCantidad(sesion.revision, n, campo?.value ?? '')
    const u = ui(n)
    if (!r.ok) {
      u.errorCantidad = r.error
      u.cantidadEscrita = campo?.value ?? ''
      pintarLineas()
      const nuevo = el.lineas.querySelector<HTMLInputElement>(`[data-cantidad="${n}"]`)
      enfocar(nuevo)
      anunciar(r.error, 'urgente')
      return
    }
    u.panel = null
    u.errorCantidad = null
    u.cantidadEscrita = null
    aplicar(r.revision, { foco: selBoton(n, 'panel-cantidad') })
  }

  function elegir(n: number, referencia: string) {
    if (!sesion) return
    const u = ui(n)
    u.panel = null
    u.busqueda = ''
    aplicar(elegirProducto(sesion.revision, n, referencia, CATALOGO), { foco: selLinea(n) })
  }

  // Clics dentro de las líneas
  el.lineas.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!b || !sesion) return
    if (b.dataset.irPropio) return irAPedidoPropio(b.dataset.irPropio as PestanaPropio)
    const n = Number(b.dataset.n)
    switch (b.dataset.accion) {
      case 'aceptar':
        ui(n).panel = null
        return aplicar(aceptarLinea(sesion.revision, n), { foco: selLinea(n) })
      case 'panel-opciones':
        return alternarPanel(n, 'opciones')
      case 'panel-buscar':
        return alternarPanel(n, 'buscar')
      case 'panel-cantidad':
        return alternarPanel(n, 'cantidad')
      case 'elegir':
        return elegir(n, b.dataset.ref!)
      case 'guardar-cantidad':
        return guardarCantidad(n)
      case 'cancelar-cantidad':
        return cerrarPanel(n)
      case 'quitar':
        ui(n).panel = null
        return aplicar(quitarLinea(sesion.revision, n), {
          foco: selBoton(n, 'deshacer'),
          anuncio: [rellenar(T.lectorPantalla.lineaQuitada, { n })],
        })
      case 'deshacer':
        return aplicar(deshacerQuitar(sesion.revision, n), { foco: selBoton(n, 'quitar') })
    }
  })

  // Buscador pequeño: repinta solo los resultados para no perder el foco
  el.lineas.addEventListener('input', (e) => {
    const campo = e.target as HTMLInputElement
    if (!campo.dataset.buscar || !sesion) return
    const n = Number(campo.dataset.buscar)
    ui(n).busqueda = campo.value
    const caja = el.lineas.querySelector<HTMLElement>(`[data-resultados="${n}"]`)
    if (caja) caja.innerHTML = htmlResultados(n, campo.value, resultadosBusqueda(n))
  })

  el.lineas.addEventListener('keydown', (e) => {
    const campo = e.target as HTMLElement
    const linea = campo.closest<HTMLElement>('[data-linea]')
    if (!linea || !sesion) return
    const n = Number(linea.dataset.linea)
    if (campo.dataset.cantidad && e.key === 'Enter') {
      e.preventDefault()
      return guardarCantidad(n)
    }
    if (campo.dataset.buscar && e.key === 'Enter') {
      // Intro en el buscador elige el primer resultado
      e.preventDefault()
      const primero = resultadosBusqueda(n)?.[0]
      if (primero) elegir(n, primero.referencia)
      return
    }
    if (e.key === 'Escape' && ui(n).panel) {
      e.preventDefault()
      cerrarPanel(n)
    }
  })

  // Añadir una línea que la IA se ha saltado: se busca el producto y la línea entra con la cantidad por escribir
  function abrirAnadir(abrir: boolean) {
    el.anadirPanel.hidden = !abrir
    el.anadirBoton.setAttribute('aria-expanded', String(abrir))
    el.anadirBuscar.value = ''
    el.anadirResultados.replaceChildren()
  }
  const resultadosAnadir = () =>
    el.anadirBuscar.value.trim()
      ? buscarEnCatalogo(CATALOGO, el.anadirBuscar.value, { max: RESULTADOS_BUSCADOR }).map((c) => c.producto)
      : null
  function anadir(referencia: string) {
    if (!sesion) return
    const nueva = anadirLinea(sesion.revision, referencia, CATALOGO)
    const linea = nueva.lineas.at(-1)
    if (nueva === sesion.revision || !linea) return
    abrirAnadir(false)
    sesion.lineasUI.set(linea.n, { panel: 'cantidad', busqueda: '', cantidadEscrita: null, errorCantidad: null })
    aplicar(nueva, {
      foco: `[data-cantidad="${linea.n}"]`,
      anuncio: [rellenar(T.lectorPantalla.lineaAnadida, { n: linea.n, producto: linea.loQuePidio })],
    })
    el.lineas.querySelector<HTMLInputElement>(`[data-cantidad="${linea.n}"]`)?.select()
  }
  el.anadirBoton.addEventListener('click', () => {
    abrirAnadir(el.anadirBoton.getAttribute('aria-expanded') !== 'true')
    if (!el.anadirPanel.hidden) enfocar(el.anadirBuscar)
  })
  el.anadirBuscar.addEventListener('input', () => {
    el.anadirResultados.innerHTML = htmlResultados(0, el.anadirBuscar.value, resultadosAnadir())
  })
  el.anadirPanel.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-ref]')
    if (b) anadir(b.dataset.ref!)
  })
  el.anadirPanel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      abrirAnadir(false)
      enfocar(el.anadirBoton)
    } else if (e.key === 'Enter' && e.target === el.anadirBuscar) {
      e.preventDefault()
      const primero = resultadosAnadir()?.[0]
      if (primero) anadir(primero.referencia)
    }
  })

  // Selector de cliente
  el.cliente.addEventListener('change', (e) => {
    const s = e.target as HTMLSelectElement
    if (!s.matches('[data-selector-cliente]') || !sesion || !s.value) return
    aplicar(elegirCliente(sesion.revision, s.value, CLIENTES))
    pintarCliente()
    el.cliente.querySelector<HTMLSelectElement>('[data-selector-cliente]')?.focus()
  })

  // Borrador: en cuanto la persona escribe algo suyo, la herramienta deja de actualizarlo
  el.borrador.addEventListener('input', () => {
    if (!sesion || sesion.editado) return
    if (editadoAMano(el.borrador.value, sesion.ultimoGenerado)) {
      sesion.editado = true
      el.borradorNota.hidden = false
      el.borrador.setAttribute('aria-describedby', 'revision-borrador-nota')
    }
  })

  // ---------------------------------------------------------------- Aprobar
  el.aprobar.addEventListener('click', () => {
    if (!sesion || !sesion.vista.aprobar?.activo) return
    cortarLectura()
    pintarAprobado()
    mostrarVista('aprobado')
    enfocar($(ap, '#aprobado-titular'))
    anunciar(T.lectorPantalla.aprobado)
  })

  function pintarAprobado() {
    if (!sesion) return
    const A = R.aprobado
    const v = sesion.vista
    $(ap, '[data-aprobado-numero]').textContent = rellenar(A.numero, {
      número: numeroProvisional(new Date().getFullYear()),
    })
    const c = v.revision.cliente
    $(ap, '[data-aprobado-cliente]').textContent =
      c.estado === 'encontrado'
        ? rellenar(A.cliente, { código: c.cliente.codigo, 'nombre de la tienda': c.cliente.tienda })
        : A.clienteNuevo
    const cols = A.columnas
    $(ap, '[data-aprobado-lineas]').innerHTML = lineasAprobadas(v)
      .map((l) => {
        const producto = productoPorReferencia(CATALOGO, l.referencia)
        const td = (i: number, valor: string, clase = '') =>
          `<td role="cell" class="${clase}"><span class="aprobado__etiqueta" aria-hidden="true">${esc(cols[i]!)}</span>${valor}</td>`
        return `<tr role="row">
          ${td(0, `<span class="mono">${esc(l.referencia)}</span>`)}
          ${td(1, esc(l.nombre))}
          ${td(2, `<span class="cifras">${esc(textoCantidad(l.cantidad, producto))}</span>`, 'a-la-derecha')}
          ${td(3, `<span class="cifras">${esc(euros(l.precio))} €</span>`, 'a-la-derecha')}
          ${td(4, `<span class="cifras">${esc(euros(l.importe))} €</span>`, 'a-la-derecha')}
        </tr>`
      })
      .join('')
    $(ap, '[data-aprobado-total="base"]').textContent = `${euros(v.totales.base)} €`
    $(ap, '[data-aprobado-total="iva"]').textContent = `${euros(v.totales.iva)} €`
    $(ap, '[data-aprobado-total="total"]').textContent = `${euros(v.totales.total)} €`
    // Tal como quedó al aprobar, solo para leer
    $(ap, '[data-aprobado-borrador]').textContent = el.borrador.value
  }

  /** Libera la foto del pedido que se deja de ver. */
  function soltarFoto(nueva: Sesion | null) {
    if (sesion && sesion !== nueva && sesion.origen.tipo === 'propio' && sesion.origen.original.tipo === 'foto')
      URL.revokeObjectURL(sesion.origen.original.url)
  }

  function volverAElegir() {
    cortarLectura()
    soltarFoto(null)
    sesion = null
    mostrarVista('elegir')
    const tarjeta = ultimaTarjeta ? raiz!.querySelector<HTMLElement>(`[data-ejemplo="${ultimaTarjeta}"]`) : null
    enfocar(tarjeta ?? $(raiz!, '#ejemplos-titulo'))
  }

  $(ap, '[data-otro-pedido]').addEventListener('click', () => {
    ultimaTarjeta = null
    volverAElegir()
  })
  el.volver.addEventListener('click', volverAElegir)

  // ---------------------------------------------------------------- Tarjetas de ejemplo
  raiz.querySelectorAll<HTMLButtonElement>('[data-ejemplo]').forEach((b) =>
    b.addEventListener('click', () => cargarEjemplo(b.dataset.ejemplo as IdPedidoEjemplo)),
  )

  // ---------------------------------------------------------------- «Pasarlo ahora por la IA»
  async function peticionDeEjemplo(id: IdPedidoEjemplo): Promise<PeticionPedido | null> {
    const p = pedidoPorId(id)
    try {
      if (p.canal === 'pdf') {
        const datos = await (await fetch('/media/demo/e3-hoja-malagrida.pdf')).blob()
        return { tipo: 'pdf', ejemplo: id, archivo: { nombre: 'e3-hoja-malagrida.pdf', mime: 'application/pdf', base64: await aBase64(datos) } }
      }
      if (p.canal === 'foto' && p.foto) {
        const datos = await (await fetch(`/media/${p.foto.src}`)).blob()
        const nombre = p.foto.src.split('/').pop()!
        return { tipo: 'foto', ejemplo: id, archivo: { nombre, mime: datos.type || 'image/webp', base64: await aBase64(datos) } }
      }
    } catch {
      return null
    }
    const r = p.remitente
    const de = p.canal === 'correo' ? `${r.nombre} <${r.correo}>` : p.cliente ? `${r.nombre} · ${r.telefono}` : r.telefono
    const cabecera = [`De: ${de}`, p.asunto ? `Asunto: ${p.asunto}` : null].filter(Boolean).join('\n')
    return { tipo: 'texto', ejemplo: id, texto: `${cabecera}\n\n${p.texto ?? ''}` }
  }

  /** Pasa un pedido por la IA enseñando la espera. Devuelve null si se ha cortado (se ha abierto otro pedido…). */
  async function conEspera(
    estado: HTMLElement,
    boton: HTMLButtonElement,
    trabajo: (cancelar: AbortSignal) => Promise<ResultadoPedido>,
  ): Promise<ResultadoPedido | null> {
    const control = new AbortController()
    enCurso = control
    const terminar = () => {
      enCurso = null
      boton.removeAttribute('aria-disabled')
      estado.textContent = ''
    }
    control.signal.addEventListener('abort', terminar, { once: true })
    boton.setAttribute('aria-disabled', 'true')
    estado.textContent = P.esperando
    anunciar(T.lectorPantalla.iaEmpieza)
    let resultado: ResultadoPedido
    try {
      resultado = await trabajo(control.signal)
    } catch {
      resultado = { ok: false, error: 'fallaIA', mensaje: T.errores.fallaIA }
    }
    if (control.signal.aborted) return null
    terminar()
    return resultado
  }

  el.pasarIA.addEventListener('click', async () => {
    if (!sesion || sesion.origen.tipo !== 'ejemplo' || enCurso) return
    const id = sesion.origen.id
    el.iaError.textContent = ''
    const r = await conEspera(el.iaEstado, el.pasarIA, async (cancelar) => {
      const peticion = await peticionDeEjemplo(id)
      return peticion ? leerPedido(peticion, cancelar) : { ok: false, error: 'fallaIA', mensaje: T.errores.fallaIA }
    })
    // Si mientras tanto se ha abierto otro pedido, se ha vuelto a los ejemplos o se ha aprobado, no se pisa lo que hay.
    if (!r) return
    if (!r.ok) {
      el.iaError.textContent = r.mensaje
      return
    }
    abrirRevision(nuevaSesion({ tipo: 'ejemplo', id }, r.respuesta, r.segundos, r.modelo))
    anunciar(rellenar(T.lectorPantalla.iaTermina, { X: numero(r.segundos, 1) }))
  })

  // ---------------------------------------------------------------- Pedido propio
  const form = $<HTMLFormElement>(raiz, '[data-propio]')
  const texto = $<HTMLTextAreaElement>(form, '[data-propio-texto]')
  const contador = $(form, '[data-propio-contador]')
  const enviar = $<HTMLButtonElement>(form, '[data-propio-enviar]')
  const estadoPropio = $(form, '[data-propio-estado]')
  const errorPropio = $(form, '[data-propio-error]')
  let pestanaPropio: PestanaPropio = 'escribir'
  const archivos: Record<'pdf' | 'foto', File | null> = { pdf: null, foto: null }

  const elegirPestanaPropio = conectarPestanas($(form, '[data-pestanas-propio]'), (id) => {
    pestanaPropio = id as PestanaPropio
    form.querySelectorAll<HTMLElement>('[data-panel-propio]').forEach((p) => (p.hidden = p.dataset.panelPropio !== id))
    errorPropio.textContent = ''
  })

  function irAPedidoPropio(pestana: PestanaPropio) {
    volverAElegir()
    elegirPestanaPropio(pestana)
    enfocar(pestana === 'escribir' ? texto : $(form, '#propio-foto'))
  }

  const mostrarError = (mensaje: string) => {
    errorPropio.innerHTML = `<p class="campo__error">${esc(mensaje)}</p>`
  }

  function actualizarContador() {
    const n = texto.value.length
    contador.textContent = rellenar(P.contador, { n: entero(n) })
    contador.classList.toggle('campo__ayuda--error', n > MAX_CARACTERES)
  }
  texto.addEventListener('input', actualizarContador)

  async function contarPaginasPdf(archivo: File): Promise<number | null> {
    try {
      const { PDFDocument } = await import('pdf-lib')
      const doc = await PDFDocument.load(await archivo.arrayBuffer(), { ignoreEncryption: true, updateMetadata: false })
      return doc.getPageCount()
    } catch {
      return null
    }
  }

  /** Tipo de la foto. Algunos equipos no lo dicen (sobre todo con .webp): entonces se saca del nombre. */
  function tipoDeFoto(archivo: File): string {
    if (archivo.type) return archivo.type
    const extension = /\.(jpe?g|png|webp)$/i.exec(archivo.name)?.[1]?.toLowerCase()
    return extension ? `image/${extension === 'jpg' ? 'jpeg' : extension}` : ''
  }

  /** Comprueba el archivo antes de enviarlo (sin gastar nada). Devuelve el mensaje de error o null. */
  async function comprobarArchivo(tipo: 'pdf' | 'foto', archivo: File): Promise<string | null> {
    // Hacia arriba, para que nunca diga «pesa 4,0 MB. El máximo son 4 MB»
    const peso = megas(Math.ceil((archivo.size / MB) * 10) * (MB / 10))
    if (tipo === 'pdf') {
      const esPdf = archivo.type === 'application/pdf' || /\.pdf$/i.test(archivo.name)
      if (!esPdf) return T.errores.formato
      if (archivo.size > MAX_BYTES_ARCHIVO) return rellenar(T.errores.pdfPeso, { n: peso })
      const paginas = await contarPaginasPdf(archivo)
      if (paginas === null) return T.errores.formato
      if (paginas === 0) return T.errores.pdfVacio
      if (paginas > MAX_PAGINAS_PDF) return rellenar(T.errores.pdfPaginas, { n: paginas })
      return null
    }
    if (!TIPOS_FOTO.includes(tipoDeFoto(archivo))) return T.errores.formato
    if (archivo.size > MAX_BYTES_ARCHIVO) return rellenar(T.errores.fotoPeso, { n: peso })
    // Un archivo que se llama .jpg pero no es una foto (o está dañada) no se envía
    try {
      ;(await createImageBitmap(archivo)).close()
    } catch {
      return T.errores.formato
    }
    return null
  }

  function pintarArchivo(tipo: 'pdf' | 'foto') {
    const caja = $(form, `[data-archivo-elegido="${tipo}"]`)
    const a = archivos[tipo]
    caja.hidden = !a
    if (a)
      $(caja, '[data-archivo-nombre]').textContent = rellenar(P.archivoElegido, {
        'nombre del archivo': a.name,
        tamaño: tamanoArchivo(a.size),
      })
  }

  form.querySelectorAll<HTMLInputElement>('[data-propio-archivo]').forEach((input) =>
    input.addEventListener('change', async () => {
      const tipo = input.dataset.propioArchivo as 'pdf' | 'foto'
      const archivo = input.files?.[0] ?? null
      errorPropio.textContent = ''
      archivos[tipo] = null
      if (archivo) {
        const error = await comprobarArchivo(tipo, archivo)
        if (input.files?.[0] !== archivo) return // mientras se comprobaba se ha elegido otro o se ha quitado
        if (error) {
          input.value = ''
          mostrarError(error)
        } else {
          archivos[tipo] = archivo
          errorPropio.textContent = '' // por si se pulsó «Leer el pedido» mientras se comprobaba
        }
      }
      pintarArchivo(tipo)
    }),
  )

  form.querySelectorAll<HTMLButtonElement>('[data-quitar-archivo]').forEach((b) =>
    b.addEventListener('click', () => {
      const tipo = b.dataset.quitarArchivo as 'pdf' | 'foto'
      archivos[tipo] = null
      const input = $<HTMLInputElement>(form, `[data-propio-archivo="${tipo}"]`)
      input.value = ''
      pintarArchivo(tipo)
      input.focus()
    }),
  )

  /** Reduce la foto en el navegador antes de enviarla (JPEG, lado largo de 2.000 px como mucho). */
  async function reducirFoto(archivo: File): Promise<{ mime: string; datos: Blob }> {
    try {
      const imagen = await createImageBitmap(archivo)
      const escala = Math.min(1, LADO_MAXIMO_FOTO / Math.max(imagen.width, imagen.height))
      const lienzo = document.createElement('canvas')
      lienzo.width = Math.round(imagen.width * escala)
      lienzo.height = Math.round(imagen.height * escala)
      const pincel = lienzo.getContext('2d')!
      // Fondo blanco: el JPEG no tiene transparencias y una captura en PNG transparente saldría negra
      pincel.fillStyle = '#fff'
      pincel.fillRect(0, 0, lienzo.width, lienzo.height)
      pincel.drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
      imagen.close()
      const blob = await new Promise<Blob | null>((r) => lienzo.toBlob(r, 'image/jpeg', 0.85))
      if (blob && blob.size < archivo.size) return { mime: 'image/jpeg', datos: blob }
    } catch {
      /* si no se puede reducir, se envía tal cual (ya pesa 4 MB como mucho) */
    }
    return { mime: tipoDeFoto(archivo), datos: archivo }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    if (enCurso) return
    errorPropio.textContent = ''

    let original: OriginalPropio | null = null
    let leer: (cancelar: AbortSignal) => Promise<ResultadoPedido>
    if (pestanaPropio === 'escribir') {
      const t = texto.value.trim()
      if (!t) {
        mostrarError(T.errores.campoVacio)
        return texto.focus()
      }
      if (texto.value.length > MAX_CARACTERES) {
        mostrarError(rellenar(T.errores.textoLargo, { n: entero(texto.value.length) }))
        return texto.focus()
      }
      original = { tipo: 'texto', texto: t }
      leer = (cancelar) => leerPedido({ tipo: 'texto', texto: t }, cancelar)
    } else {
      const tipo = pestanaPropio
      const archivo = archivos[tipo]
      const input = $<HTMLInputElement>(form, `[data-propio-archivo="${tipo}"]`)
      if (!archivo) {
        mostrarError(T.errores.sinArchivo)
        return input.focus()
      }
      // El archivo ya se comprobó al elegirlo. Se prepara dentro de la espera, para que 2 clics no lo envíen 2 veces.
      const tamano = tamanoArchivo(archivo.size)
      leer = async (cancelar) => {
        if (tipo === 'pdf') {
          original = { tipo: 'pdf', nombre: archivo.name, tamano, archivo }
          const base64 = await aBase64(archivo)
          return leerPedido({ tipo: 'pdf', archivo: { nombre: archivo.name, mime: 'application/pdf', base64 } }, cancelar)
        }
        const { mime, datos } = await reducirFoto(archivo)
        original = { tipo: 'foto', nombre: archivo.name, tamano, url: URL.createObjectURL(datos) }
        return leerPedido({ tipo: 'foto', archivo: { nombre: archivo.name, mime, base64: await aBase64(datos) } }, cancelar)
      }
    }

    const r = await conEspera(estadoPropio, enviar, leer)
    const enviado = original as OriginalPropio | null
    if (!r?.ok || !enviado) {
      if (enviado?.tipo === 'foto') URL.revokeObjectURL(enviado.url)
      if (r && !r.ok) mostrarError(r.mensaje)
      return
    }
    ultimaTarjeta = null
    abrirRevision(nuevaSesion({ tipo: 'propio', original: enviado }, r.respuesta, r.segundos, r.modelo))
    anunciar(rellenar(T.lectorPantalla.iaTermina, { X: numero(r.segundos, 1) }))
  })

  // Solo en local: el cronómetro (scripts/cronometro/) abre aquí los pedidos ya leídos de la prueba.
  if (import.meta.env.DEV) {
    raiz.addEventListener('cronometro:abrir', (e) => {
      const { original, respuesta } = (e as CustomEvent<{ original: OriginalPropio; respuesta: RespuestaIA }>).detail
      abrirRevision(nuevaSesion({ tipo: 'propio', original }, respuesta, null))
    })
  }
}
