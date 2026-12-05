/**
 * Lógica pura del formulario de contacto (CONTENIDO §7): valores de los
 * selectores, validación de campos y precarga desde el presupuesto.
 * Sin DOM ni red: se usa en el script de cliente y en los tests.
 *
 * ENLACE PRESUPUESTO → CONTACTO (query params que lee /contacto y /en/contact):
 *   tipo     identificador del tipo de proyecto (ver `tiposProyecto`), p. ej. «reforma-integral».
 *            También se acepta la etiqueta en ES o EN («Reforma integral», «Full renovation»).
 *   rango    horquilla ya formateada, p. ej. «146.000 € - 234.000 €» o «€146,000 - €234,000».
 *            Se elige el tramo de «Presupuesto aproximado» por el punto medio de la horquilla.
 *            También se acepta directamente un valor de `rangosPresupuesto`.
 *   mensaje  inicio del mensaje, ya redactado («He calculado un presupuesto orientativo de...»).
 *   min, max (opcionales) importes en número, si no se envía `rango`.
 * Si no llega `mensaje` pero sí la horquilla, el mensaje se compone con la plantilla del idioma.
 */

/** Tipo de proyecto (obligatorio). Los 6 primeros coinciden con la pregunta 1 del presupuesto. */
export const tiposProyecto = [
  'obra-nueva',
  'reforma-integral',
  'reforma-parcial',
  'rehabilitacion-fachada',
  'interiorismo',
  'local-comercial',
  'otro',
] as const;
export type TipoProyecto = (typeof tiposProyecto)[number];

export const tiposCliente = ['particular', 'empresa', 'promotora', 'administracion'] as const;
export const rangosPresupuesto = ['menos-50000', '50000-150000', '150000-500000', 'mas-500000', 'no-lo-se'] as const;
export type RangoPresupuesto = (typeof rangosPresupuesto)[number];
export const plazos = ['lo-antes-posible', '3-6-meses', '6-12-meses', 'sin-prisa'] as const;
export const origenes = ['recomendacion', 'buscador', 'redes-sociales', 'prensa', 'otro'] as const;

// ---------------- Validación ----------------

export type CodigoError = 'obligatorio' | 'minimo2' | 'email' | 'telefono' | 'mensajeCorto';

export type ReglaCampo = 'nombre' | 'apellidos' | 'email' | 'telefono' | 'tipoProyecto' | 'mensaje' | 'privacidad';

const reEmail = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/;

/** 9 dígitos (formato español) o internacional: +XX... / 00XX... con 8 a 15 dígitos. */
export function telefonoValido(valor: string): boolean {
  const limpio = valor.replace(/[\s.\-() ]/g, '');
  return /^\d{9}$/.test(limpio) || /^(\+|00)\d{8,15}$/.test(limpio);
}

export function emailValido(valor: string): boolean {
  return reEmail.test(valor.trim());
}

/**
 * Valida un campo. `valor` es el texto del campo (o 'true'/'' para la casilla).
 * Devuelve el código de error o null si es válido.
 */
export function validarCampo(regla: ReglaCampo, valor: string): CodigoError | null {
  const v = valor.trim();
  switch (regla) {
    case 'nombre':
    case 'apellidos':
      if (!v) return 'obligatorio';
      return v.length < 2 ? 'minimo2' : null;
    case 'email':
      if (!v) return 'obligatorio';
      return emailValido(v) ? null : 'email';
    case 'telefono':
      if (!v) return null; // opcional
      return telefonoValido(v) ? null : 'telefono';
    case 'tipoProyecto':
      return v ? null : 'obligatorio';
    case 'mensaje':
      if (!v) return 'obligatorio';
      return v.length < 20 ? 'mensajeCorto' : null;
    case 'privacidad':
      return v === 'true' ? null : 'obligatorio';
  }
}

// ---------------- Precarga desde el presupuesto ----------------

/** Minúsculas, sin tildes y solo letras y números: «Rehabilitación de fachada» -> «rehabilitaciondefachada». */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** Variantes aceptadas además del identificador y de las etiquetas del formulario. */
const aliasTipo: Record<string, TipoProyecto> = {
  rehabilitaciondefachada: 'rehabilitacion-fachada',
  fachada: 'rehabilitacion-fachada',
  facade: 'rehabilitacion-fachada',
  facaderenovation: 'rehabilitacion-fachada',
  newbuild: 'obra-nueva',
  fullrenovation: 'reforma-integral',
  partialrenovation: 'reforma-parcial',
  interiors: 'interiorismo',
  interiordesign: 'interiorismo',
  local: 'local-comercial',
  commercialpremises: 'local-comercial',
  other: 'otro',
};

/**
 * Traduce el parámetro `tipo` a un valor del selector.
 * `etiquetas`: etiquetas visibles en cualquier idioma (valor -> etiqueta), para aceptar también el texto.
 */
export function resolverTipo(
  parametro: string | null | undefined,
  etiquetas: Array<Partial<Record<TipoProyecto, string>>> = [],
): TipoProyecto | null {
  if (!parametro) return null;
  const n = normalizar(parametro);
  if (!n) return null;
  for (const t of tiposProyecto) if (normalizar(t) === n) return t;
  for (const mapa of etiquetas) {
    for (const [valor, etiqueta] of Object.entries(mapa)) {
      if (etiqueta && normalizar(etiqueta) === n) return valor as TipoProyecto;
    }
  }
  return aliasTipo[n] ?? null;
}

/** Extrae los importes de un texto («146.000 € - 234.000 €», «€146,000 – €234,000»). */
export function extraerImportes(texto: string): number[] {
  const trozos = texto.match(/\d[\d.,]*/g) ?? [];
  return trozos
    .map((t) => Number(t.replace(/[.,]/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0);
}

/** Tramo del selector para una horquilla, por su punto medio. */
export function tramoPresupuesto(min: number, max: number = min): RangoPresupuesto {
  const medio = (min + max) / 2;
  if (medio < 50_000) return 'menos-50000';
  if (medio < 150_000) return '50000-150000';
  if (medio < 500_000) return '150000-500000';
  return 'mas-500000';
}

export interface Precarga {
  tipo: TipoProyecto | null;
  presupuesto: RangoPresupuesto | null;
  /** Texto de la horquilla tal como llegó (o compuesto con min/max), para la plantilla del mensaje. */
  rango: string | null;
  mensaje: string | null;
}

/**
 * Lee los query params del presupuesto.
 * `formatoImporte` formatea min/max cuando no llega `rango` (p. ej. formatoMoneda).
 */
export function leerPrecarga(
  params: URLSearchParams,
  opciones: {
    etiquetasTipo?: Array<Partial<Record<TipoProyecto, string>>>;
    formatoImporte?: (n: number) => string;
  } = {},
): Precarga {
  const tipo = resolverTipo(params.get('tipo'), opciones.etiquetasTipo);

  let rango = params.get('rango')?.trim() || null;
  let presupuesto: RangoPresupuesto | null = null;

  if (rango && (rangosPresupuesto as readonly string[]).includes(rango)) {
    presupuesto = rango as RangoPresupuesto;
    rango = null;
  } else if (rango) {
    const [a, b] = extraerImportes(rango);
    if (a) presupuesto = tramoPresupuesto(a, b ?? a);
  }

  if (!presupuesto) {
    const min = Number(params.get('min'));
    const max = Number(params.get('max'));
    if (min > 0) {
      presupuesto = tramoPresupuesto(min, max > 0 ? max : min);
      if (!rango && opciones.formatoImporte) {
        rango = max > 0 ? `${opciones.formatoImporte(min)} - ${opciones.formatoImporte(max)}` : opciones.formatoImporte(min);
      }
    }
  }

  const mensaje = params.get('mensaje')?.trim() || null;
  return { tipo, presupuesto, rango, mensaje };
}

/** Mensaje inicial si no llega `mensaje`: plantilla con {rango} y {tipo}. */
export function componerMensaje(plantilla: string, rango: string, tipo: string): string {
  return plantilla.replace('{rango}', rango).replace('{tipo}', tipo);
}
