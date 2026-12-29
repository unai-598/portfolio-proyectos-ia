// Normalización de texto para buscar en el catálogo: minúsculas, sin acentos, plurales, sinónimos
// (castellano y catalán) y abreviaturas («cu», «del 22», 1/2"). Sin dependencias: funciona en el
// navegador, en Node (npm run evaluar, tests) y en Deno (función de Supabase).

/** Palabras que no ayudan a distinguir productos. Las unidades (mm, cm, m, l, g, ml) también se quitan: el número basta. */
const VACIAS = new Set([
  'de', 'del', 'd', 'la', 'el', 'l', 'lo', 'los', 'las', 'les', 'els', 'y', 'i', 'para', 'per', 'con', 'amb',
  'un', 'una', 'uno', 'uns', 'unes', 'unos', 'unas', 'en', 'a', 'al', 'o', 'x', 'por', 'sin',
  'mm', 'cm', 'm', 'l', 'g', 'ml', 'kg', 'litro', 'litre', 'ud', 'uds', 'unidad', 'pieza', 'pza',
  'pulgada', 'pulg', 'polzada', 'mida', 'medida',
])

/**
 * Sinónimos → palabra canónica. Se aplican después de quitar el plural, así que basta con el singular
 * (y alguna forma rara de plural catalán que no sale bien con la regla general).
 */
const SINONIMOS: Record<string, string> = {
  // materiales
  cu: 'cobre', coure: 'cobre', cobr: 'cobre',
  llauto: 'laton', laton: 'laton',
  multicap: 'multicapa', multicape: 'multicapa',
  alumini: 'aluminio',
  acer: 'acero', inox: 'inoxidable',
  // piezas
  colze: 'codo', colzo: 'codo', curva: 'codo', colz: 'codo',
  maniguet: 'manguito', maneguet: 'manguito',
  t: 'te',
  tap: 'tapon', tapo: 'tapon',
  reduccio: 'reduccion',
  clau: 'llave', claus: 'llave',
  aixeta: 'grifo', aixete: 'grifo',
  pas: 'paso',
  bola: 'esfera',
  escaire: 'escuadra',
  latiguet: 'latiguillo',
  tub: 'tubo', tubs: 'tubo',
  rotllo: 'rollo',
  teflo: 'teflon',
  vas: 'vaso',
  expansio: 'expansion',
  automatic: 'automatico', auto: 'automatico',
  element: 'elemento',
  sifo: 'sifon',
  desguas: 'desague', desaigue: 'desague',
  dutxa: 'ducha', banyera: 'banera', rentadora: 'lavadora', pica: 'fregadero', fregadera: 'fregadero',
  jardi: 'jardin',
  estany: 'estano',
  junt: 'junta', juntes: 'junta',
  pot: 'bote',
  soldadura: 'soldar', soldar: 'soldar',
  termostatic: 'termostatica', termostatico: 'termostatica', termostat: 'termostato',
  capcal: 'cabezal',
  calefaccio: 'calefaccion',
  aigua: 'agua',
  mascle: 'macho', femella: 'hembra',
  dreta: 'derecha', esquerra: 'izquierda',
  segellador: 'sellador',
}

/** Quita el plural de una palabra (castellano y catalán), con reglas sencillas. */
function singular(palabra: string): string {
  if (palabra.length <= 3 || !palabra.endsWith('s') || /\d/.test(palabra)) return palabra
  let base = palabra.slice(0, -1)
  // radiadores → radiador, tapones → tapon, purgadores → purgador, manuales → manual
  if (base.endsWith('e') && base.length > 4 && /[rnldj]/.test(base.charAt(base.length - 2))) base = base.slice(0, -1)
  return base
}

/** Texto en minúsculas, sin acentos, con medidas y pulgadas en un formato fijo. */
export function normalizarTexto(texto: string): string {
  return (
    texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/·/g, '')
      .replace(/ø/g, ' ')
      // comillas de pulgada y apóstrofos («1/2"», «1/2''», «d'expansió»)
      .replace(/["“”″]|''/g, ' ')
      .replace(/['’]/g, ' ')
      // «1 1/4» → «1-1/4» (una sola medida)
      .replace(/(\d)\s+(\d)\s*\/\s*(\d)/g, '$1-$2/$3')
      .replace(/(\d)\s*\/\s*(\d)/g, '$1/$2')
      // «1/2x3/8», «22x18» → «1/2 x 3/8»
      .replace(/(\d)\s*x\s*(\d)/g, '$1 x $2')
      // «90°» → «90»
      .replace(/°/g, ' ')
      // «22mm», «8l», «250g» → «22 mm»
      .replace(/(\d)([a-z]+)/g, '$1 $2')
      // «1,50 m» → «1.50»
      .replace(/(\d),(\d)/g, '$1.$2')
      .replace(/[^a-z0-9/.\-\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  )
}

/** Palabras útiles para buscar: normalizadas, en singular, con sinónimos y sin palabras vacías. */
export function palabras(texto: string): string[] {
  const salida: string[] = []
  for (let p of normalizarTexto(texto).split(' ')) {
    p = p.replace(/^[.\-]+|[.\-]+$/g, '')
    if (!p) continue
    // los guiones solo se quedan dentro de medidas («1-1/4»); «clic-clac» son 2 palabras
    const trozos = /^\d/.test(p) ? [p] : p.split('-')
    for (let t of trozos) {
      if (!t || VACIAS.has(t)) continue
      t = singular(t)
      t = SINONIMOS[t] ?? t
      if (VACIAS.has(t)) continue
      salida.push(t)
    }
  }
  return salida
}

export const esNumero = (palabra: string) => /^\d/.test(palabra)

/** Distancia de edición (Levenshtein), con corte: devuelve max + 1 si se pasa. */
export function distancia(a: string, b: string, max = 2): number {
  if (Math.abs(a.length - b.length) > max) return max + 1
  let previa = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const actual = [i]
    let minimo = i
    for (let j = 1; j <= b.length; j++) {
      const coste = a[i - 1] === b[j - 1] ? 0 : 1
      const v = Math.min(previa[j]! + 1, actual[j - 1]! + 1, previa[j - 1]! + coste)
      actual.push(v)
      if (v < minimo) minimo = v
    }
    if (minimo > max) return max + 1
    previa = actual
  }
  return previa[b.length]!
}

/** Quita la cantidad del principio de una línea de pedido: «20 codos cu del 22» → «codos cu del 22». */
export const sinCantidadInicial = (linea: string) =>
  linea.replace(/^\s*[-–•*]?\s*\d+(?:[.,]\d+)?\s*(?:x\s+)?/i, '').trim()
