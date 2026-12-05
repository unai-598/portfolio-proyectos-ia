/**
 * Cálculo del presupuesto orientativo (CONTENIDO.md §8).
 *
 * Módulo puro: sin DOM, sin red y sin almacenamiento. Lo usan la página
 * /presupuesto (/en/estimate) en el navegador y los tests de Vitest.
 *
 *   const r = calcularPresupuesto({
 *     tipo: 'reforma-integral', inmueble: 'piso', ubicacion: 'barcelona', m2: 90,
 *     estado: 'actualizacion', acabados: 'medio', cocina: true, banos: 2,
 *     distribucion: false, extras: ['aerotermia'],
 *   });
 *   r.total // { min: 146000, max: 234000 }
 *
 * Fórmula:
 *   1. Obra = base x m² x inmueble x ubicación x estado x acabados (+10 % si hay
 *      cambio de distribución) + partidas (cocina, baños y extras, x acabados).
 *   2. Licencias y tasas = 4 % de la obra.
 *   3. Honorarios = 12 % de la obra en obra nueva, 10 % en el resto (mínimo 3.000 €).
 *   4. IVA = 10 % de la obra en reformas de vivienda; 21 % en obra nueva y locales;
 *      21 % siempre sobre los honorarios. Las licencias y tasas no llevan IVA.
 *   5. Resultado = horquilla mín-máx con IVA, redondeada a miles.
 */

/* ---------------- Opciones (identificadores estables, también en la URL) ---------------- */

/** Identificadores en minúsculas con guiones, iguales al selector «Tipo de proyecto» de Contacto. */
export const TIPOS = [
  'obra-nueva',
  'reforma-integral',
  'reforma-parcial',
  'rehabilitacion-fachada',
  'interiorismo',
  'local-comercial',
] as const;
export const INMUEBLES = ['piso', 'atico', 'casa', 'local', 'edificio'] as const;
export const UBICACIONES = ['barcelona', 'area-metropolitana', 'resto-catalunya'] as const;
export const ESTADOS = ['bien', 'actualizacion', 'deteriorado'] as const;
export const ACABADOS = ['estandar', 'medio', 'alto', 'lujo'] as const;
export const EXTRAS = ['aerotermia', 'domotica', 'piscina', 'ascensor', 'terraza'] as const;
export const INICIOS = ['pronto', '3-6-meses', '6-12-meses', 'no-lo-se'] as const;

export type Tipo = (typeof TIPOS)[number];
export type Inmueble = (typeof INMUEBLES)[number];
export type Ubicacion = (typeof UBICACIONES)[number];
export type Estado = (typeof ESTADOS)[number];
export type Acabados = (typeof ACABADOS)[number];
export type Extra = (typeof EXTRAS)[number];
export type Inicio = (typeof INICIOS)[number];

export const M2_MIN = 20;
export const M2_MAX = 2000;
export const BANOS_MAX = 6;

/* ---------------- Tablas de CONTENIDO.md §8 ---------------- */

export interface Horquilla {
  min: number;
  max: number;
}

/** Precio base de ejecución por m² (sin IVA). */
export const PRECIO_BASE: Record<Tipo, Horquilla> = {
  'obra-nueva': { min: 1800, max: 2400 },
  'reforma-integral': { min: 900, max: 1400 },
  'reforma-parcial': { min: 450, max: 800 },
  'rehabilitacion-fachada': { min: 250, max: 450 },
  interiorismo: { min: 300, max: 700 },
  'local-comercial': { min: 700, max: 1200 },
};

export const COEF_INMUEBLE: Record<Inmueble, number> = {
  piso: 1.0,
  atico: 1.08,
  casa: 1.05,
  local: 0.95,
  edificio: 0.9,
};

export const COEF_UBICACION: Record<Ubicacion, number> = {
  barcelona: 1.1,
  'area-metropolitana': 1.0,
  'resto-catalunya': 0.92,
};

export const COEF_ESTADO: Record<Estado, number> = {
  bien: 0.9,
  actualizacion: 1.0,
  deteriorado: 1.3,
};

export const COEF_ACABADOS: Record<Acabados, number> = {
  estandar: 0.9,
  medio: 1.0,
  alto: 1.25,
  lujo: 1.6,
};

/** Partidas añadidas (se multiplican por el coeficiente de acabados). */
export const PARTIDA_COCINA: Horquilla = { min: 8000, max: 15000 };
export const PARTIDA_BANO: Horquilla = { min: 5000, max: 9000 };
export const PARTIDA_EXTRA: Record<Extra, Horquilla> = {
  aerotermia: { min: 9000, max: 14000 },
  domotica: { min: 4000, max: 10000 },
  piscina: { min: 25000, max: 45000 },
  ascensor: { min: 30000, max: 45000 },
  terraza: { min: 6000, max: 15000 },
};

export const RECARGO_DISTRIBUCION = 0.1;
export const PCT_LICENCIAS = 0.04;
export const PCT_HONORARIOS_OBRA_NUEVA = 0.12;
export const PCT_HONORARIOS = 0.1;
export const HONORARIOS_MINIMOS = 3000;
export const IVA_REDUCIDO = 0.1;
export const IVA_GENERAL = 0.21;

/** Plazo de obra en semanas: fijo + m² / divisor. Se muestra con +/-20 %. */
export const PLAZO: Record<Tipo, { fijo: number; divisor: number }> = {
  'obra-nueva': { fijo: 36, divisor: 10 },
  'reforma-integral': { fijo: 10, divisor: 12 },
  'reforma-parcial': { fijo: 4, divisor: 20 },
  'rehabilitacion-fachada': { fijo: 8, divisor: 50 },
  interiorismo: { fijo: 6, divisor: 25 },
  'local-comercial': { fijo: 8, divisor: 20 },
};
export const MARGEN_PLAZO = 0.2;

/* ---------------- Respuestas ---------------- */

export interface Respuestas {
  tipo: Tipo;
  inmueble: Inmueble;
  ubicacion: Ubicacion;
  m2: number;
  /** Se ignora en obra nueva (coeficiente 1). Obligatorio en el resto. */
  estado?: Estado;
  acabados: Acabados;
  cocina: boolean;
  banos: number;
  distribucion: boolean;
  /** Lista vacía = «Ninguno». */
  extras: Extra[];
  /** No cambia el cálculo. */
  inicio?: Inicio;
}

export type Campo = keyof Respuestas;

export class ErrorPresupuesto extends Error {
  constructor(
    public readonly campo: Campo,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = 'ErrorPresupuesto';
  }
}

const incluye = <T extends string>(lista: readonly T[], v: unknown): v is T =>
  typeof v === 'string' && (lista as readonly string[]).includes(v);

export function esTipo(v: unknown): v is Tipo { return incluye(TIPOS, v); }
export function esInmueble(v: unknown): v is Inmueble { return incluye(INMUEBLES, v); }
export function esUbicacion(v: unknown): v is Ubicacion { return incluye(UBICACIONES, v); }
export function esEstado(v: unknown): v is Estado { return incluye(ESTADOS, v); }
export function esAcabados(v: unknown): v is Acabados { return incluye(ACABADOS, v); }
export function esExtra(v: unknown): v is Extra { return incluye(EXTRAS, v); }
export function esInicio(v: unknown): v is Inicio { return incluye(INICIOS, v); }

/** true si la superficie es un número entre 20 y 2.000 m² (ambos incluidos). */
export function superficieValida(m2: unknown): m2 is number {
  return typeof m2 === 'number' && Number.isFinite(m2) && m2 >= M2_MIN && m2 <= M2_MAX;
}

/** La pregunta del estado se omite en obra nueva. */
export function pideEstado(tipo: Tipo | undefined): boolean {
  return tipo !== 'obra-nueva';
}

/**
 * Campos que faltan o no son válidos para poder calcular.
 * Devuelve una lista vacía si las respuestas están completas.
 * `inicio` no es necesario para el cálculo y no se comprueba aquí.
 */
export function camposPendientes(r: Partial<Respuestas>): Campo[] {
  const faltan: Campo[] = [];
  if (!esTipo(r.tipo)) faltan.push('tipo');
  if (!esInmueble(r.inmueble)) faltan.push('inmueble');
  if (!esUbicacion(r.ubicacion)) faltan.push('ubicacion');
  if (!superficieValida(r.m2)) faltan.push('m2');
  if (pideEstado(r.tipo) && !esEstado(r.estado)) faltan.push('estado');
  if (!esAcabados(r.acabados)) faltan.push('acabados');
  if (typeof r.cocina !== 'boolean') faltan.push('cocina');
  if (!(Number.isInteger(r.banos) && (r.banos as number) >= 0 && (r.banos as number) <= BANOS_MAX)) faltan.push('banos');
  if (typeof r.distribucion !== 'boolean') faltan.push('distribucion');
  if (!Array.isArray(r.extras) || !r.extras.every(esExtra)) faltan.push('extras');
  return faltan;
}

export function respuestasCompletas(r: Partial<Respuestas>): r is Respuestas {
  return camposPendientes(r).length === 0;
}

/* ---------------- Cálculo ---------------- */

export interface Resultado {
  /** Horquilla final con IVA, redondeada a miles. */
  total: Horquilla;
  /** Importes sin redondear. La suma de las cinco partidas es el total antes de redondear. */
  desglose: {
    /** Ejecución por m² con coeficientes (y +10 % por distribución). */
    obra: Horquilla;
    /** Cocina, baños y extras. */
    partidas: Horquilla;
    licencias: Horquilla;
    honorarios: Horquilla;
    iva: Horquilla;
  };
  /** Obra + partidas: base de licencias, honorarios e IVA de obra. */
  obraTotal: Horquilla;
  /** Total sin redondear. */
  totalExacto: Horquilla;
  /** Tipos aplicados. */
  ivaObra: number;
  pctHonorarios: number;
  /** Plazo de obra en semanas (horquilla +/-20 %, redondeada). */
  plazo: Horquilla;
}

const mapa = (h: Horquilla, f: (n: number) => number): Horquilla => ({ min: f(h.min), max: f(h.max) });
const suma = (...hs: Horquilla[]): Horquilla => ({
  min: hs.reduce((s, h) => s + h.min, 0),
  max: hs.reduce((s, h) => s + h.max, 0),
});

export function redondearAMiles(n: number): number {
  return Math.round(n / 1000) * 1000;
}

/**
 * IVA de la obra: 21 % en obra nueva y en locales (por intervención o por inmueble);
 * 10 % en el resto, que son reformas o rehabilitaciones de vivienda.
 */
export function tipoIvaObra(tipo: Tipo, inmueble: Inmueble): number {
  if (tipo === 'obra-nueva' || tipo === 'local-comercial' || inmueble === 'local') return IVA_GENERAL;
  return IVA_REDUCIDO;
}

/** Plazo de obra en semanas, como horquilla +/-20 % redondeada (mínimo 1). */
export function calcularPlazo(tipo: Tipo, m2: number): Horquilla {
  const { fijo, divisor } = PLAZO[tipo];
  const semanas = fijo + m2 / divisor;
  return {
    min: Math.max(1, Math.round(semanas * (1 - MARGEN_PLAZO))),
    max: Math.max(1, Math.round(semanas * (1 + MARGEN_PLAZO))),
  };
}

/** Lanza ErrorPresupuesto si falta algún dato o la superficie no está entre 20 y 2.000 m². */
export function calcularPresupuesto(r: Respuestas): Resultado {
  const pendientes = camposPendientes(r);
  if (pendientes.length > 0) {
    const campo = pendientes[0];
    const mensaje =
      campo === 'm2'
        ? `La superficie debe estar entre ${M2_MIN} y ${M2_MAX} m²`
        : `Falta o no es válida la respuesta «${campo}»`;
    throw new ErrorPresupuesto(campo, mensaje);
  }

  const acabados = COEF_ACABADOS[r.acabados];
  const estado = pideEstado(r.tipo) ? COEF_ESTADO[r.estado as Estado] : 1;
  const coeficiente = COEF_INMUEBLE[r.inmueble] * COEF_UBICACION[r.ubicacion] * estado * acabados;
  const distribucion = r.distribucion ? 1 + RECARGO_DISTRIBUCION : 1;

  const obra = mapa(PRECIO_BASE[r.tipo], (p) => p * r.m2 * coeficiente * distribucion);

  const sinCoef = suma(
    r.cocina ? PARTIDA_COCINA : { min: 0, max: 0 },
    mapa(PARTIDA_BANO, (p) => p * r.banos),
    ...[...new Set(r.extras)].map((e) => PARTIDA_EXTRA[e]),
  );
  const partidas = mapa(sinCoef, (p) => p * acabados);

  const obraTotal = suma(obra, partidas);
  const licencias = mapa(obraTotal, (o) => o * PCT_LICENCIAS);
  const pctHonorarios = r.tipo === 'obra-nueva' ? PCT_HONORARIOS_OBRA_NUEVA : PCT_HONORARIOS;
  const honorarios = mapa(obraTotal, (o) => Math.max(HONORARIOS_MINIMOS, o * pctHonorarios));
  const ivaObra = tipoIvaObra(r.tipo, r.inmueble);
  const iva = {
    min: obraTotal.min * ivaObra + honorarios.min * IVA_GENERAL,
    max: obraTotal.max * ivaObra + honorarios.max * IVA_GENERAL,
  };

  const totalExacto = suma(obraTotal, licencias, honorarios, iva);

  return {
    total: mapa(totalExacto, redondearAMiles),
    desglose: { obra, partidas, licencias, honorarios, iva },
    obraTotal,
    totalExacto,
    ivaObra,
    pctHonorarios,
    plazo: calcularPlazo(r.tipo, r.m2),
  };
}

/* ---------------- Rango para el formulario de Contacto ---------------- */

/** Opciones de «Presupuesto aproximado» en Contacto (CONTENIDO.md §7), salvo «Aún no lo sé». */
export const RANGOS_CONTACTO = ['menos-50000', '50000-150000', '150000-500000', 'mas-500000'] as const;
export type RangoContacto = (typeof RANGOS_CONTACTO)[number];

/** Rango de Contacto que corresponde al punto medio de la horquilla. */
export function rangoContacto(total: Horquilla): RangoContacto {
  const medio = (total.min + total.max) / 2;
  if (medio < 50000) return 'menos-50000';
  if (medio < 150000) return '50000-150000';
  if (medio < 500000) return '150000-500000';
  return 'mas-500000';
}

/* ---------------- Respuestas <-> parámetros de URL ----------------
 * Claves e identificadores no dependen del idioma, así el enlace sirve en ES y EN.
 *   ?tipo=reforma-integral&inmueble=piso&ubicacion=barcelona&m2=90&estado=actualizacion
 *   &acabados=medio&cocina=si&banos=2&distribucion=no&extras=aerotermia&inicio=pronto
 * Los comentarios libres no se guardan en la URL.
 */

export const PARAMS_RESPUESTAS = [
  'tipo', 'inmueble', 'ubicacion', 'm2', 'estado', 'acabados',
  'cocina', 'banos', 'distribucion', 'extras', 'inicio',
] as const;

const SI = 'si';
const NO = 'no';
const NINGUNO = 'ninguno';

export function respuestasAParams(r: Partial<Respuestas>): URLSearchParams {
  const p = new URLSearchParams();
  if (r.tipo) p.set('tipo', r.tipo);
  if (r.inmueble) p.set('inmueble', r.inmueble);
  if (r.ubicacion) p.set('ubicacion', r.ubicacion);
  if (superficieValida(r.m2)) p.set('m2', String(r.m2));
  if (r.estado && pideEstado(r.tipo)) p.set('estado', r.estado);
  if (r.acabados) p.set('acabados', r.acabados);
  if (typeof r.cocina === 'boolean') p.set('cocina', r.cocina ? SI : NO);
  if (typeof r.banos === 'number') p.set('banos', String(r.banos));
  if (typeof r.distribucion === 'boolean') p.set('distribucion', r.distribucion ? SI : NO);
  if (Array.isArray(r.extras)) p.set('extras', r.extras.length ? r.extras.join(',') : NINGUNO);
  if (r.inicio) p.set('inicio', r.inicio);
  return p;
}

const booleano = (v: string | null): boolean | undefined => (v === SI ? true : v === NO ? false : undefined);

/** Lee las respuestas de la URL. Ignora valores desconocidos o fuera de rango. */
export function paramsARespuestas(p: URLSearchParams): Partial<Respuestas> {
  const r: Partial<Respuestas> = {};
  const tipo = p.get('tipo');
  if (esTipo(tipo)) r.tipo = tipo;
  const inmueble = p.get('inmueble');
  if (esInmueble(inmueble)) r.inmueble = inmueble;
  const ubicacion = p.get('ubicacion');
  if (esUbicacion(ubicacion)) r.ubicacion = ubicacion;
  const m2Texto = p.get('m2');
  const m2 = m2Texto !== null && m2Texto.trim() !== '' ? Number(m2Texto) : NaN;
  if (superficieValida(m2)) r.m2 = m2;
  const estado = p.get('estado');
  if (esEstado(estado)) r.estado = estado;
  const acabados = p.get('acabados');
  if (esAcabados(acabados)) r.acabados = acabados;
  const cocina = booleano(p.get('cocina'));
  if (cocina !== undefined) r.cocina = cocina;
  const banosTexto = p.get('banos');
  const banos = banosTexto !== null && /^\d+$/.test(banosTexto) ? Number(banosTexto) : NaN;
  if (Number.isInteger(banos) && banos >= 0 && banos <= BANOS_MAX) r.banos = banos;
  const distribucion = booleano(p.get('distribucion'));
  if (distribucion !== undefined) r.distribucion = distribucion;
  const extras = p.get('extras');
  if (extras === NINGUNO) r.extras = [];
  else if (extras) {
    const lista = extras.split(',');
    if (lista.every(esExtra)) r.extras = [...new Set(lista)] as Extra[];
  }
  const inicio = p.get('inicio');
  if (esInicio(inicio)) r.inicio = inicio;
  return r;
}
