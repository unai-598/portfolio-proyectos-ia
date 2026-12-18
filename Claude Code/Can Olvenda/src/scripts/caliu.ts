// Lógica del chat Caliu en el navegador (componente src/components/Caliu.astro).
// - Habla solo con la función `chat` de Supabase (PUBLIC_SUPABASE_URL + PUBLIC_SUPABASE_ANON_KEY, públicas).
// - Guarda la conversación en localStorage («caliu-conversacion») para seguirla al cambiar de página.
// - La reserva es simulada: el servidor la valida y la devuelve; aquí solo se pinta la tarjeta y se crea el .ics.
import type { TextosCaliu } from '@/i18n/caliu'
import type { Idioma } from '@/i18n/rutas'
import { formatoFecha, formatoHora } from '@/lib/formato'
import { crearIcs, descargarIcs } from '@/lib/ics'

const URL_SUPABASE = (import.meta.env.PUBLIC_SUPABASE_URL as string | undefined)?.replace(/\/$/, '') ?? ''
const CLAVE_PUBLICA = (import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined) ?? ''
// Región de la UE donde se ejecuta la función (Fráncfort). Sin esto, Supabase usa la más cercana al visitante, que puede estar fuera de la UE.
// Va en la dirección y no en la cabecera `x-region` porque así no hay que tocar CORS.
const REGION_CHAT = 'eu-central-1'
const URL_CHAT = URL_SUPABASE ? `${URL_SUPABASE}/functions/v1/chat?forceFunctionRegion=${REGION_CHAT}` : ''
const CLAVE_ALMACEN = 'caliu-conversacion'
const MAX = 500

interface Reserva {
  fecha: string
  hora: string
  comensales: number
  nombre: string
}
type Entrada =
  | { tipo: 'usuario' | 'caliu'; texto: string }
  | { tipo: 'reserva'; reserva: Reserva }
  | { tipo: 'cambiar'; elegida?: number }
interface Estado {
  conversacionId: string | null
  entradas: Entrada[]
  paso: number | null
}

const rellenar = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m))

function leer(): Estado {
  try {
    const e = JSON.parse(localStorage.getItem(CLAVE_ALMACEN) ?? 'null')
    if (e && Array.isArray(e.entradas)) return { conversacionId: e.conversacionId ?? null, entradas: e.entradas, paso: e.paso ?? null }
  } catch {
    /* almacenamiento no disponible o dañado: se empieza de cero */
  }
  return { conversacionId: null, entradas: [], paso: null }
}
function guardar(e: Estado) {
  try {
    // Sin mensajes no se guarda nada en el navegador (lo dice la página de cookies).
    if (!e.entradas.length) return localStorage.removeItem(CLAVE_ALMACEN)
    localStorage.setItem(CLAVE_ALMACEN, JSON.stringify(e))
  } catch {
    /* sin almacenamiento: la conversación vive solo en esta página */
  }
}

function iniciar() {
  const raiz = document.querySelector<HTMLElement>('[data-caliu]')
  // Con transition:persist el mismo elemento sigue vivo al cambiar de página: no se inicia dos veces.
  if (!raiz || raiz.dataset.iniciado) return
  raiz.dataset.iniciado = 'true'

  const t: TextosCaliu = JSON.parse(raiz.dataset.textos!)
  const idioma = raiz.dataset.lang as Idioma
  const $ = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!
  const lanzador = $<HTMLButtonElement>('[data-lanzador]')
  const panel = $('[data-panel]')
  const subtitulo = $('[data-subtitulo]')
  const nueva = $<HTMLButtonElement>('[data-nueva]')
  const cerrarBtn = $<HTMLButtonElement>('[data-cerrar]')
  const mensajes = $('[data-mensajes]')
  const saludo = $('[data-saludo]')
  const sugerencias = $('[data-sugerencias]')
  const formulario = $<HTMLFormElement>('[data-formulario]')
  const campo = $<HTMLTextAreaElement>('[data-campo]')
  const enviarBtn = $<HTMLButtonElement>('[data-enviar]')
  const error = $('[data-error]')
  const contador = $('[data-contador]')
  const movil = matchMedia('(max-width: 39.99em)')
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)')

  let estado = leer()
  let esperando = false

  // ---------- Abrir y cerrar ----------
  const abierto = () => lanzador.getAttribute('aria-expanded') === 'true'
  const fueraDelChat = () => document.querySelectorAll<HTMLElement>('body > :not([data-caliu]):not(script)')
  const bloquearFondo = (si: boolean) => {
    // En el móvil el panel ocupa toda la pantalla: el resto no se desplaza ni se alcanza con el teclado.
    const bloquear = si && movil.matches
    document.documentElement.style.overflow = bloquear ? 'hidden' : ''
    fueraDelChat().forEach((el) => (el.inert = bloquear))
  }
  function abrir() {
    lanzador.setAttribute('aria-expanded', 'true')
    panel.hidden = false
    requestAnimationFrame(() => panel.setAttribute('data-visible', ''))
    bloquearFondo(true)
    bajar(false)
    campo.focus()
  }
  function cerrar() {
    lanzador.setAttribute('aria-expanded', 'false')
    panel.removeAttribute('data-visible')
    panel.hidden = true
    bloquearFondo(false)
    lanzador.focus()
  }
  lanzador.addEventListener('click', abrir)
  cerrarBtn.addEventListener('click', cerrar)
  panel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      cerrar()
    }
  })
  // Al cambiar de idioma se crea otro chat y este sale de la página: sus avisos dejan de actuar
  // (si no, un chat antiguo que se quedó abierto podía volver a bloquear el fondo).
  const vivo = () => raiz.isConnected
  movil.addEventListener('change', () => vivo() && abierto() && bloquearFondo(true))
  document.addEventListener('astro:before-swap', () => {
    // Al cambiar de página se quita el bloqueo del fondo (la página nueva no lo hereda).
    document.documentElement.style.overflow = ''
  })
  document.addEventListener('astro:after-swap', () => vivo() && abierto() && bloquearFondo(true))

  // ---------- Pintar ----------
  const bajar = (suave = true) =>
    requestAnimationFrame(() => mensajes.scrollTo({ top: mensajes.scrollHeight, behavior: suave && !sinMovimiento.matches ? 'smooth' : 'auto' }))

  function burbuja(tipo: 'usuario' | 'caliu', texto: string): HTMLElement {
    const div = document.createElement('div')
    div.className = `caliu__burbuja caliu__burbuja--${tipo}`
    const nombre = document.createElement('span')
    nombre.className = 'solo-lector'
    nombre.textContent = `${tipo === 'usuario' ? t.nombres.usuario : t.nombres.caliu}: `
    div.append(nombre, document.createTextNode(texto))
    return div
  }

  function tarjeta(r: Reserva): HTMLElement {
    const art = document.createElement('article')
    art.className = 'caliu__tarjeta'
    const h = document.createElement('h3')
    h.textContent = t.tarjeta.titulo
    const dl = document.createElement('dl')
    const filas: [string, string][] = [
      [t.tarjeta.rotulos.comensales, String(r.comensales)],
      [t.tarjeta.rotulos.dia, formatoFecha(r.fecha, idioma)],
      [t.tarjeta.rotulos.hora, formatoHora(r.hora)],
      [t.tarjeta.rotulos.nombre, r.nombre],
    ]
    for (const [rotulo, valor] of filas) {
      const dt = document.createElement('dt')
      dt.textContent = rotulo
      const dd = document.createElement('dd')
      dd.textContent = valor
      dl.append(dt, dd)
    }
    const aviso = document.createElement('p')
    aviso.className = 'caliu__tarjeta-aviso'
    aviso.textContent = t.tarjeta.avisoDemo
    const calendario = document.createElement('button')
    calendario.type = 'button'
    calendario.className = 'boton boton--primario'
    calendario.textContent = t.tarjeta.calendario
    calendario.addEventListener('click', () =>
      descargarIcs(
        crearIcs({
          fecha: r.fecha,
          hora: r.hora,
          titulo: rellenar(t.ics.titulo, { n: r.comensales }),
          lugar: t.ics.lugar,
          descripcion: rellenar(t.ics.descripcion, { nombre: r.nombre }),
        }),
        t.ics.archivo,
      ),
    )
    const cambiar = document.createElement('button')
    cambiar.type = 'button'
    cambiar.className = 'boton boton--secundario'
    cambiar.textContent = t.tarjeta.cambiar
    cambiar.addEventListener('click', () => {
      if (esperando) return
      anadir({ tipo: 'cambiar' })
    })
    art.append(h, dl, aviso, calendario, cambiar)
    return art
  }

  /** Pregunta «¿Qué quiere cambiar?» con las 3 opciones; al elegir, vuelve a ese paso y se lo dice a Caliu. */
  function preguntaCambiar(entrada: Extract<Entrada, { tipo: 'cambiar' }>): HTMLElement {
    const div = burbuja('caliu', t.tarjeta.pregunta)
    const opciones = document.createElement('div')
    opciones.className = 'caliu__opciones'
    t.tarjeta.opciones.forEach((texto, i) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = texto
      b.disabled = entrada.elegida !== undefined
      if (entrada.elegida === i) b.setAttribute('aria-pressed', 'true')
      b.addEventListener('click', () => {
        if (esperando) return
        entrada.elegida = i
        opciones.querySelectorAll('button').forEach((x) => (x.disabled = true))
        b.setAttribute('aria-pressed', 'true')
        ponerPaso(i + 1)
        enviar(`${t.tarjeta.cambiar} · ${texto}`)
      })
      opciones.append(b)
    })
    div.append(opciones)
    return div
  }

  function pintar(e: Entrada): HTMLElement {
    if (e.tipo === 'reserva') return tarjeta(e.reserva)
    if (e.tipo === 'cambiar') return preguntaCambiar(e)
    return burbuja(e.tipo, e.texto)
  }

  function anadir(e: Entrada) {
    estado.entradas.push(e)
    guardar(estado)
    mensajes.append(pintar(e))
    actualizarControles()
    bajar()
  }

  function ponerPaso(paso: number | null) {
    estado.paso = paso
    guardar(estado)
    subtitulo.textContent = paso
      ? `${rellenar(t.pasos.indicador, { n: paso })} · ${t.pasos.nombres[paso - 1]}`
      : t.subtitulo
  }

  function actualizarControles() {
    const hay = estado.entradas.length > 0
    sugerencias.hidden = hay
    nueva.hidden = !hay
  }

  function pintarTodo() {
    mensajes.replaceChildren(saludo, ...estado.entradas.map(pintar))
    ponerPaso(estado.paso)
    actualizarControles()
  }

  // ---------- Escribiendo y errores ----------
  let indicador: HTMLElement | null = null
  function escribiendo(si: boolean) {
    esperando = si
    enviarBtn.disabled = si
    mensajes.setAttribute('aria-busy', String(si))
    indicador?.remove()
    indicador = null
    if (si) {
      indicador = document.createElement('div')
      indicador.className = 'caliu__burbuja caliu__burbuja--caliu'
      indicador.innerHTML = '<span class="caliu__escribiendo" aria-hidden="true"><i></i><i></i><i></i></span>'
      const sr = document.createElement('span')
      sr.className = 'solo-lector'
      sr.textContent = t.escribiendo
      indicador.prepend(sr)
      mensajes.append(indicador)
      bajar()
    }
  }

  let avisoError: HTMLElement | null = null
  function mostrarFallo(texto: string, reintentar?: () => void) {
    avisoError?.remove()
    avisoError = document.createElement('div')
    avisoError.className = 'caliu__burbuja caliu__burbuja--error'
    avisoError.textContent = texto
    if (reintentar) {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = t.errores.reintentar
      b.addEventListener('click', () => {
        avisoError?.remove()
        avisoError = null
        reintentar()
      })
      avisoError.append(b)
    }
    mensajes.append(avisoError)
    bajar()
  }

  function errorCampo(texto: string) {
    error.textContent = texto
    campo.setAttribute('aria-invalid', texto ? 'true' : 'false')
  }

  // ---------- Hablar con el servidor ----------
  async function pedir(texto: string, segundoIntento = false): Promise<void> {
    escribiendo(true)
    let respuesta: Response
    try {
      if (!URL_CHAT) throw new Error('sin_configurar')
      const cabeceras: Record<string, string> = { 'Content-Type': 'application/json', apikey: CLAVE_PUBLICA }
      // Las claves anon antiguas son JWT y van también como Authorization; las publicables (sb_publishable_…) no.
      if (CLAVE_PUBLICA.startsWith('eyJ')) cabeceras.Authorization = `Bearer ${CLAVE_PUBLICA}`
      respuesta = await fetch(URL_CHAT, {
        method: 'POST',
        headers: cabeceras,
        body: JSON.stringify({ mensaje: texto, conversacion_id: estado.conversacionId, idioma }),
      })
    } catch (e) {
      escribiendo(false)
      const sinRed = !navigator.onLine || e instanceof TypeError
      mostrarFallo(sinRed ? t.errores.conexion : t.errores.servidor, () => pedir(texto))
      return
    }

    let datos: { respuesta?: string; conversacion_id?: string; paso?: number | null; reserva?: Reserva | null; error?: string } = {}
    try {
      datos = await respuesta.json()
    } catch {
      /* respuesta sin JSON: se trata como error del servidor */
    }
    escribiendo(false)
    if (datos.conversacion_id) {
      estado.conversacionId = datos.conversacion_id
      guardar(estado)
    }

    if (respuesta.ok && datos.respuesta) {
      anadir({ tipo: 'caliu', texto: datos.respuesta })
      if (datos.paso) ponerPaso(datos.paso)
      if (datos.reserva) anadir({ tipo: 'reserva', reserva: datos.reserva })
      return
    }
    switch (datos.error) {
      case 'conversacion_no_valida':
        // La conversación ya no existe en el servidor (borrada a los 30 días): se empieza una nueva.
        estado.conversacionId = null
        guardar(estado)
        if (!segundoIntento) return pedir(texto, true)
        return mostrarFallo(t.errores.servidor, () => pedir(texto))
      case 'conversacion_larga':
        return mostrarFallo(t.errores.conversacion)
      case 'limite_alcanzado':
      case 'servicio_ocupado':
        return mostrarFallo(t.errores.limite)
      case 'mensaje_invalido':
        return mostrarFallo(t.errores.largo)
      default:
        return mostrarFallo(t.errores.servidor, () => pedir(texto))
    }
  }

  function enviar(texto: string) {
    if (esperando) return
    avisoError?.remove()
    avisoError = null
    anadir({ tipo: 'usuario', texto })
    void pedir(texto)
  }

  // ---------- Campo ----------
  const ajustarAlto = () => {
    campo.style.height = 'auto'
    campo.style.height = `${Math.min(campo.scrollHeight + 2, 128)}px`
  }
  campo.addEventListener('input', () => {
    contador.textContent = rellenar(t.contador, { n: campo.value.length })
    if (error.textContent) errorCampo('')
    ajustarAlto()
  })
  campo.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault()
      formulario.requestSubmit()
    }
  })
  formulario.addEventListener('submit', (e) => {
    e.preventDefault()
    if (esperando) return
    const texto = campo.value.trim()
    if (!texto) return errorCampo(t.errores.vacio)
    if (texto.length > MAX) return errorCampo(t.errores.largo)
    errorCampo('')
    campo.value = ''
    contador.textContent = rellenar(t.contador, { n: 0 })
    ajustarAlto()
    enviar(texto)
  })
  sugerencias.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-sugerencia]')
    if (b) enviar(b.dataset.sugerencia!)
  })
  nueva.addEventListener('click', () => {
    if (esperando) return
    estado = { conversacionId: null, entradas: [], paso: null }
    guardar(estado)
    avisoError = null
    pintarTodo()
    campo.focus()
  })

  pintarTodo()
}

document.addEventListener('astro:page-load', iniciar)
