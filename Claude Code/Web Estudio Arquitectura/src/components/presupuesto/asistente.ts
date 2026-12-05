/**
 * Script de cliente del asistente de presupuesto (Asistente.astro).
 * - El formulario es el estado; las respuestas (sin comentarios) se reflejan
 *   en la URL con history.replaceState, así el enlace reproduce el resultado
 *   y el cambio de idioma conserva lo respondido.
 * - ?ver=resultado abre directamente el resultado si las respuestas están completas.
 * - Sin peticiones de red ni almacenamiento.
 */
import { esIdioma, ruta, type Idioma } from '@/i18n/rutas';
import {
  COMENTARIO_MAX,
  PASOS,
  PASOS_CON_COMENTARIO,
  rellenar,
  textosPresupuesto,
  type Paso,
} from '@/i18n/textos/presupuesto';
import { formatoMoneda, formatoSuperficie } from '@/lib/formato';
import {
  calcularPresupuesto,
  esAcabados,
  esEstado,
  esExtra,
  esInicio,
  esInmueble,
  esTipo,
  esUbicacion,
  paramsARespuestas,
  pideEstado,
  respuestasAParams,
  respuestasCompletas,
  superficieValida,
  type Extra,
  type Respuestas,
} from '@/lib/presupuesto';

type Vista = Paso | 'resumen' | 'resultado';

const PARAM_VISTA = 'ver';
const VALOR_RESULTADO = 'resultado';

const localeFecha: Record<Idioma, string> = { es: 'es-ES', en: 'en-GB' };

export function iniciarAsistente(raiz: HTMLElement): void {
  if (raiz.dataset.iniciado) return;
  raiz.dataset.iniciado = 'true';

  const idioma: Idioma = esIdioma(raiz.dataset.idioma) ? raiz.dataset.idioma : 'es';
  const tx = textosPresupuesto[idioma];

  const $ = <T extends Element = HTMLElement>(sel: string) => raiz.querySelector<T>(sel);
  const form = $<HTMLFormElement>('[data-form]');
  const marco = $('[data-marco]');
  const bloqueResultado = $('[data-resultado]');
  const btnAtras = $<HTMLButtonElement>('[data-atras]');
  const btnSiguiente = $<HTMLButtonElement>('[data-siguiente]');
  const textoSiguiente = $('[data-siguiente-texto]');
  const aviso = $('[data-aviso]');
  const anuncio = $('[data-anuncio]');
  const m2Input = $<HTMLInputElement>('[data-m2]');
  const m2Error = $('[data-m2-error]');
  if (!form || !marco || !bloqueResultado || !btnAtras || !btnSiguiente || !textoSiguiente || !aviso || !anuncio || !m2Input || !m2Error) return;

  const vistas = new Map<Vista, HTMLElement>();
  raiz.querySelectorAll<HTMLElement>('[data-paso]').forEach((el) => vistas.set(el.dataset.paso as Vista, el));

  let actual: Vista = 'tipo';
  let volverAResumen = false;
  let m2Tocado = false;

  /* ---------------- Leer y escribir el formulario ---------------- */

  const valor = (nombre: string): string => {
    const el = form.querySelector<HTMLInputElement>(`input[name="${nombre}"]:checked`);
    return el?.value ?? '';
  };

  const siNo = (v: string): boolean | undefined => (v === 'si' ? true : v === 'no' ? false : undefined);

  function leerM2(): number | undefined {
    const texto = m2Input!.value.trim();
    if (texto === '') return undefined;
    const n = Number(texto.replace(',', '.'));
    return Number.isFinite(n) ? n : undefined;
  }

  function leerExtras(): Extra[] | undefined {
    const marcados = [...form!.querySelectorAll<HTMLInputElement>('input[name="extras"]:checked')].map((i) => i.value);
    if (marcados.length === 0) return undefined;
    if (marcados.includes('ninguno')) return [];
    return marcados.filter(esExtra);
  }

  function leer(): Partial<Respuestas> {
    const r: Partial<Respuestas> = {};
    const tipo = valor('tipo');
    if (esTipo(tipo)) r.tipo = tipo;
    const inmueble = valor('inmueble');
    if (esInmueble(inmueble)) r.inmueble = inmueble;
    const ubicacion = valor('ubicacion');
    if (esUbicacion(ubicacion)) r.ubicacion = ubicacion;
    const m2 = leerM2();
    if (m2 !== undefined) r.m2 = m2;
    const estado = valor('estado');
    if (esEstado(estado)) r.estado = estado;
    const acabados = valor('acabados');
    if (esAcabados(acabados)) r.acabados = acabados;
    const cocina = siNo(valor('cocina'));
    if (cocina !== undefined) r.cocina = cocina;
    const banos = valor('banos');
    if (banos !== '') r.banos = Number(banos);
    const distribucion = siNo(valor('distribucion'));
    if (distribucion !== undefined) r.distribucion = distribucion;
    const extras = leerExtras();
    if (extras !== undefined) r.extras = extras;
    const inicio = valor('inicio');
    if (esInicio(inicio)) r.inicio = inicio;
    return r;
  }

  function marcar(nombre: string, v: string | undefined) {
    if (v === undefined) return;
    form!.querySelectorAll<HTMLInputElement>(`input[name="${nombre}"]`).forEach((i) => {
      i.checked = i.value === v;
    });
  }

  function escribir(r: Partial<Respuestas>) {
    marcar('tipo', r.tipo);
    marcar('inmueble', r.inmueble);
    marcar('ubicacion', r.ubicacion);
    if (r.m2 !== undefined) m2Input!.value = String(r.m2);
    marcar('estado', r.estado);
    marcar('acabados', r.acabados);
    if (r.cocina !== undefined) marcar('cocina', r.cocina ? 'si' : 'no');
    if (r.banos !== undefined) marcar('banos', String(r.banos));
    if (r.distribucion !== undefined) marcar('distribucion', r.distribucion ? 'si' : 'no');
    if (r.extras !== undefined) {
      const lista = r.extras.length ? r.extras : ['ninguno'];
      form!.querySelectorAll<HTMLInputElement>('input[name="extras"]').forEach((i) => {
        i.checked = lista.includes(i.value as Extra);
      });
    }
    marcar('inicio', r.inicio);
  }

  const comentario = (paso: Paso): string =>
    form.querySelector<HTMLTextAreaElement>(`[data-comentario="${paso}"]`)?.value.trim() ?? '';

  /* ---------------- Pasos ---------------- */

  function pasosVisibles(): Paso[] {
    const tipo = leer().tipo;
    return PASOS.filter((p) => p !== 'estado' || pideEstado(tipo));
  }

  function respondido(paso: Paso): boolean {
    const r = leer();
    switch (paso) {
      case 'm2':
        return superficieValida(r.m2);
      case 'estancias':
        return r.cocina !== undefined && r.banos !== undefined && r.distribucion !== undefined;
      default:
        return r[paso] !== undefined;
    }
  }

  const primerPendiente = (): Paso | undefined => pasosVisibles().find((p) => !respondido(p));

  /* ---------------- URL ---------------- */

  function sincronizarUrl(conResultado = false) {
    const params = respuestasAParams(leer());
    if (conResultado) params.set(PARAM_VISTA, VALOR_RESULTADO);
    const qs = params.toString();
    const url = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    history.replaceState(history.state, '', url);
  }

  /* ---------------- Mensajes ---------------- */

  function anunciar(texto: string) {
    anuncio!.textContent = '';
    window.setTimeout(() => {
      anuncio!.textContent = texto;
    }, 50);
  }

  function mostrarErrorM2(mostrar: boolean) {
    m2Error!.hidden = !mostrar;
    m2Error!.textContent = mostrar ? tx.errorM2 : '';
    if (mostrar) m2Input!.setAttribute('aria-invalid', 'true');
    else m2Input!.removeAttribute('aria-invalid');
  }

  function actualizarBoton() {
    aviso!.classList.remove('es-error');
    if (actual === 'resumen' || actual === 'resultado') {
      btnSiguiente!.setAttribute('aria-disabled', 'false');
      aviso!.textContent = '';
      return;
    }
    const ok = respondido(actual);
    btnSiguiente!.setAttribute('aria-disabled', String(!ok));
    // En la superficie el error va junto al campo; en el resto, bajo los botones.
    aviso!.textContent = !ok && actual !== 'm2' ? tx.errorOpcion : '';
  }

  /* ---------------- Mostrar una vista ---------------- */

  function enfocar(el: HTMLElement | null | undefined) {
    if (!el) return;
    el.focus({ preventScroll: true });
    const arriba = el.getBoundingClientRect().top;
    if (arriba < 0 || arriba > window.innerHeight * 0.6) {
      const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'start', behavior: suave ? 'smooth' : 'auto' });
    }
  }

  function mostrar(vista: Vista, conFoco = true) {
    actual = vista;
    const esResultado = vista === 'resultado';
    marco!.hidden = esResultado;
    bloqueResultado!.hidden = !esResultado;
    raiz.classList.toggle('tiene-resultado', esResultado);

    if (esResultado) {
      pintarResultado();
      if (conFoco) enfocar(raiz.querySelector<HTMLElement>('#resultado-titulo'));
      return;
    }

    vistas.forEach((el, clave) => {
      el.hidden = clave !== vista;
    });

    const visibles = pasosVisibles();
    const total = visibles.length;
    const indice = vista === 'resumen' ? total : visibles.indexOf(vista);
    const textoProgreso = vista === 'resumen' ? tx.progresoResumen : rellenar(tx.progreso, { n: indice + 1, total });

    raiz.querySelector('[data-progreso-texto]')!.textContent = textoProgreso;
    raiz.querySelector('[data-progreso-numero]')!.textContent = String(Math.min(indice + 1, total)).padStart(2, '0');
    raiz.querySelector('[data-progreso-total]')!.textContent = String(total).padStart(2, '0');
    raiz.querySelector<HTMLElement>('[data-progreso-barra]')!.style.width = `${((indice + 1) / (total + 1)) * 100}%`;

    const pasoEl = vistas.get(vista);
    const srProgreso = pasoEl?.querySelector('[data-sr-progreso]');
    if (srProgreso) srProgreso.textContent = `${textoProgreso}. `;

    btnAtras!.hidden = indice === 0;
    textoSiguiente!.textContent = vista === 'resumen' ? tx.calcular : tx.siguiente;

    if (vista === 'resumen') pintarResumen();
    if (vista === 'm2') mostrarErrorM2(m2Tocado && !respondido('m2'));

    actualizarBoton();
    if (conFoco) enfocar(pasoEl?.querySelector<HTMLElement>('.paso__titulo'));
  }

  /* ---------------- Textos de las respuestas ---------------- */

  const siNoTexto = (b: boolean | undefined) => (b === undefined ? '' : b ? tx.estancias.si : tx.estancias.no);

  function respuestaTexto(paso: Paso, r: Partial<Respuestas>): string {
    switch (paso) {
      case 'tipo':
        return r.tipo ? tx.opciones.tipo[r.tipo] : '';
      case 'inmueble':
        return r.inmueble ? tx.opciones.inmueble[r.inmueble] : '';
      case 'ubicacion':
        return r.ubicacion ? tx.opciones.ubicacion[r.ubicacion] : '';
      case 'm2':
        return superficieValida(r.m2) ? formatoSuperficie(r.m2, idioma) : '';
      case 'estado':
        return r.estado ? tx.opciones.estado[r.estado] : '';
      case 'acabados':
        return r.acabados ? tx.opciones.acabados[r.acabados] : '';
      case 'estancias':
        return [
          `${tx.estancias.cocina}: ${siNoTexto(r.cocina)}`,
          `${tx.estancias.banos}: ${r.banos ?? ''}`,
          `${tx.estancias.distribucion}: ${siNoTexto(r.distribucion)}`,
        ].join(' · ');
      case 'extras':
        if (!r.extras) return '';
        return r.extras.length ? r.extras.map((e) => tx.opciones.extras[e]).join(', ') : tx.opciones.extras.ninguno;
      case 'inicio':
        return r.inicio ? tx.opciones.inicio[r.inicio] : '';
    }
  }

  interface Fila {
    paso: Paso;
    termino: string;
    descripcion: string;
    esComentario: boolean;
  }

  function filas(): Fila[] {
    const r = leer();
    const lista: Fila[] = [];
    for (const paso of pasosVisibles()) {
      lista.push({ paso, termino: tx.preguntas[paso], descripcion: respuestaTexto(paso, r), esComentario: false });
      const nota = PASOS_CON_COMENTARIO.includes(paso) ? comentario(paso) : '';
      if (nota) lista.push({ paso, termino: tx.comentario.tuComentario, descripcion: nota, esComentario: true });
    }
    return lista;
  }

  function pintarResumen() {
    const dl = raiz.querySelector('[data-resumen]')!;
    dl.replaceChildren(
      ...filas().map((f) => {
        const fila = document.createElement('div');
        fila.className = `resumen__fila${f.esComentario ? ' resumen__fila--comentario' : ''}`;
        const dt = document.createElement('dt');
        dt.textContent = f.termino;
        const dd = document.createElement('dd');
        dd.textContent = f.descripcion;
        const editar = document.createElement('button');
        editar.type = 'button';
        editar.className = 'enlace-boton resumen__editar';
        editar.textContent = tx.editar;
        editar.setAttribute('aria-label', `${tx.editar}: ${f.esComentario ? `${f.termino} (${tx.preguntas[f.paso]})` : f.termino}`);
        editar.addEventListener('click', () => {
          volverAResumen = true;
          mostrar(f.paso);
          if (f.esComentario) form!.querySelector<HTMLElement>(`[data-comentario="${f.paso}"]`)?.focus();
        });
        fila.append(dt, dd, editar);
        return fila;
      }),
    );
  }

  /* ---------------- Resultado ---------------- */

  const moneda = (n: number) => formatoMoneda(n, idioma);
  const aCentenas = (n: number) => Math.round(n / 100) * 100;

  function pintarResultado() {
    const r = leer();
    if (!respuestasCompletas(r)) return;
    const res = calcularPresupuesto(r);

    raiz.querySelector('[data-total-min]')!.textContent = moneda(res.total.min);
    raiz.querySelector('[data-total-max]')!.textContent = moneda(res.total.max);
    for (const [concepto, h] of Object.entries(res.desglose)) {
      const dd = raiz.querySelector(`[data-desglose="${concepto}"]`);
      if (dd) dd.textContent = `${moneda(aCentenas(h.min))} - ${moneda(aCentenas(h.max))}`;
    }
    raiz.querySelector('[data-plazo]')!.textContent = rellenar(tx.resultado.semanas, { x: res.plazo.min, y: res.plazo.max });

    // Respuestas (también salen en la versión impresa)
    const dl = raiz.querySelector('[data-respuestas]')!;
    dl.replaceChildren(
      ...filas().map((f) => {
        const fila = document.createElement('div');
        fila.className = 'respuestas__fila';
        const dt = document.createElement('dt');
        dt.textContent = f.esComentario ? `${f.termino} · ${tx.preguntas[f.paso]}` : f.termino;
        const dd = document.createElement('dd');
        dd.textContent = f.descripcion;
        fila.append(dt, dd);
        return fila;
      }),
    );

    // Enlace a Contacto con tipo, rango, mensaje, min y max
    const rango = `${moneda(res.total.min)} - ${moneda(res.total.max)}`;
    const lineas = [
      rellenar(tx.mensaje.plantilla, {
        rango,
        tipo: tx.mensaje.tipo[r.tipo],
        inmueble: tx.mensaje.inmueble[r.inmueble],
        m2: formatoSuperficie(r.m2, idioma),
        ubicacion: tx.mensaje.ubicacion[r.ubicacion],
      }),
    ];
    for (const paso of pasosVisibles()) {
      const nota = PASOS_CON_COMENTARIO.includes(paso) ? comentario(paso) : '';
      if (nota) lineas.push(`${tx.mensaje.comentarios}: ${tx.preguntas[paso]}: ${nota}`);
    }
    const params = new URLSearchParams({
      tipo: r.tipo,
      rango,
      mensaje: lineas.join('\n'),
      min: String(res.total.min),
      max: String(res.total.max),
    });
    raiz.querySelector<HTMLAnchorElement>('[data-hablar]')!.href = `${ruta('contacto', idioma)}?${params.toString()}`;

    const fecha = raiz.querySelector('[data-fecha]');
    if (fecha) fecha.textContent = new Intl.DateTimeFormat(localeFecha[idioma], { dateStyle: 'long' }).format(new Date());
  }

  /* ---------------- Navegación ---------------- */

  function avanzar() {
    if (actual === 'resultado') return;

    if (actual === 'resumen') {
      const pendiente = primerPendiente();
      if (pendiente) {
        mostrar(pendiente);
        return;
      }
      sincronizarUrl(true);
      mostrar('resultado');
      return;
    }

    if (!respondido(actual)) {
      if (actual === 'm2') {
        m2Tocado = true;
        mostrarErrorM2(true);
        anunciar(tx.errorM2);
        m2Input!.focus();
      } else {
        aviso!.classList.add('es-error');
        aviso!.textContent = tx.errorOpcion;
        anunciar(tx.errorOpcion);
      }
      return;
    }

    sincronizarUrl();
    const visibles = pasosVisibles();
    if (volverAResumen && !primerPendiente()) {
      volverAResumen = false;
      mostrar('resumen');
      return;
    }
    const siguiente = visibles[visibles.indexOf(actual) + 1];
    mostrar(siguiente ?? 'resumen');
  }

  function retroceder() {
    volverAResumen = false;
    const visibles = pasosVisibles();
    if (actual === 'resumen') {
      mostrar(visibles[visibles.length - 1]);
      return;
    }
    if (actual === 'resultado') return;
    const anterior = visibles[visibles.indexOf(actual) - 1];
    if (anterior) mostrar(anterior);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    avanzar();
  });
  btnAtras.addEventListener('click', retroceder);

  form.addEventListener('change', (e) => {
    const objetivo = e.target as HTMLInputElement;
    if (objetivo.name === 'extras') {
      const casillas = form.querySelectorAll<HTMLInputElement>('input[name="extras"]');
      if (objetivo.value === 'ninguno' && objetivo.checked) {
        casillas.forEach((c) => {
          if (c !== objetivo) c.checked = false;
        });
      } else if (objetivo.checked) {
        casillas.forEach((c) => {
          if (c.value === 'ninguno') c.checked = false;
        });
      }
    }
    if (objetivo.matches('textarea')) return;
    actualizarBoton();
    sincronizarUrl();
  });

  m2Input.addEventListener('input', () => {
    if (m2Tocado) mostrarErrorM2(!respondido('m2'));
    actualizarBoton();
  });
  m2Input.addEventListener('blur', () => {
    if (m2Input.value.trim() !== '' || m2Tocado) {
      m2Tocado = true;
      mostrarErrorM2(!respondido('m2'));
    }
  });

  // Contadores de los comentarios
  form.querySelectorAll<HTMLTextAreaElement>('[data-comentario]').forEach((campo) => {
    const contador = campo.parentElement?.querySelector('[data-contador]');
    const actualizar = () => {
      if (contador) contador.textContent = rellenar(tx.comentario.contador, { n: campo.value.length, max: COMENTARIO_MAX });
    };
    campo.addEventListener('input', actualizar);
    actualizar();
  });

  /* ---------------- Acciones del resultado ---------------- */

  raiz.querySelector('[data-recalcular]')?.addEventListener('click', () => {
    sincronizarUrl(false);
    mostrar('resumen');
  });

  const estadoCopia = raiz.querySelector('[data-copiar-estado]');
  let temporizador: number | undefined;

  function copiarAlternativo(texto: string): boolean {
    const area = document.createElement('textarea');
    area.value = texto;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    area.remove();
    return ok;
  }

  raiz.querySelector('[data-copiar]')?.addEventListener('click', async () => {
    const enlace = window.location.href;
    let ok = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(enlace);
        ok = true;
      } else {
        ok = copiarAlternativo(enlace);
      }
    } catch {
      ok = copiarAlternativo(enlace);
    }
    if (!estadoCopia) return;
    estadoCopia.textContent = ok ? tx.resultado.copiado : tx.resultado.copiarError;
    window.clearTimeout(temporizador);
    temporizador = window.setTimeout(() => {
      estadoCopia.textContent = '';
    }, 4000);
  });

  raiz.querySelector('[data-imprimir]')?.addEventListener('click', () => window.print());

  /* ---------------- Estado inicial desde la URL ---------------- */

  const params = new URLSearchParams(window.location.search);
  const inicial = paramsARespuestas(params);
  escribir(inicial);
  if (inicial.m2 !== undefined) m2Tocado = true;

  if (params.get(PARAM_VISTA) === VALOR_RESULTADO && respuestasCompletas(inicial)) {
    mostrar('resultado', false);
  } else if (Object.keys(inicial).length > 0) {
    mostrar(primerPendiente() ?? 'resumen', false);
  } else {
    mostrar('tipo', false);
  }
}
