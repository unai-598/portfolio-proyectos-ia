// Detalles de producto (composición, cuidados y altura del modelo).
// DATOS FICTICIOS DE DEMOSTRACIÓN: no corresponden a prendas reales.
// Las alturas se asignan a cada persona sintética del reparto (scripts/casting/reparto.csv)
// según su complexión visible en la foto. Sin modelo visible (calzado, cinturón, pañuelo,
// calcetines, gafas) no se indica altura.

export interface ParteComposicion {
  parte: string
  material: string
  porcentaje?: number
}

export interface ModeloFoto {
  alturaCm: number
  /** Talla que lleva el modelo; ausente en artículos de talla única. */
  talla?: string
  /** La persona de la foto es mujer: "La modelo" en vez de "El modelo". */
  mujer?: boolean
}

export interface Detalle {
  composicion: ParteComposicion[]
  cuidados: string[]
  origen: string
  modelo?: ModeloFoto
}

const c = (parte: string, material: string, porcentaje?: number): ParteComposicion => ({ parte, material, porcentaje })

const CUIDADOS = {
  algodon: ['Lavar a 30 °C con colores similares y ciclo delicado.', 'No usar lejía. Planchar a temperatura media, del revés.', 'Secar a la sombra y en plano o colgado.'],
  pique: ['Lavar a 30 °C del revés y con colores similares.', 'No usar lejía ni secadora. Planchar a temperatura media.', 'Secar colgado a la sombra para conservar el cuello.'],
  oxford: ['Lavar a 40 °C con ciclo suave.', 'No usar lejía. Planchar a temperatura media-alta, algo húmeda.', 'Colgar en percha al salir de la lavadora.'],
  lino: ['Lavar a 30 °C con ciclo suave, sin centrifugado fuerte.', 'No usar lejía ni secadora. Planchar a temperatura alta con la prenda húmeda.', 'Es normal que el lino arrugue: forma parte de su carácter.'],
  lana: ['Limpieza en seco recomendada; o lavado a mano a 30 °C con detergente para lana.', 'No retorcer ni usar secadora. Secar en plano.', 'Planchar a baja temperatura con paño húmedo.', 'Cuélguela en percha ancha y déjela airear entre usos.'],
  punto: ['Lavar a mano a 30 °C con detergente para lana, o ciclo de lana en lavadora.', 'No retorcer ni usar secadora. Secar en plano, lejos del calor directo.', 'Guardar doblado, nunca colgado, para no deformar el punto.'],
  cachemir: ['Lavar a mano a 30 °C con detergente suave para lana, sin frotar.', 'No retorcer. Secar en plano sobre una toalla.', 'Guardar doblado con un sobre de cedro; evitar la fricción para reducir el boleo.'],
  seda: ['Limpieza en seco profesional.', 'No mojar ni retorcer. Planchar del revés a baja temperatura, sin vapor.', 'Guardar colgada o enrollada, lejos de la luz directa.'],
  piel: ['Limpiar con un paño suave y ligeramente húmedo.', 'Aplicar crema nutritiva para piel con regularidad. Evitar el agua y el calor directo.', 'Guardar con horma o relleno de papel en un lugar aireado.'],
  ante: ['Cepillar con cepillo de crepé en el sentido del pelo.', 'Usar protector específico para ante. No mojar; si se moja, dejar secar a temperatura ambiente.', 'Guardar con horma en un lugar aireado.'],
  acetato: ['Limpiar con un paño de microfibra y agua tibia con jabón neutro.', 'No dejar al sol dentro del coche ni cerca de fuentes de calor.', 'Guardar en su estuche.'],
  calcetines: ['Lavar a 40 °C del revés, con colores similares.', 'No usar lejía. Secar en plano o a temperatura baja.'],
}

const ORIGEN = {
  pt: 'Confeccionado en Portugal',
  es: 'Confeccionado en España',
  it: 'Confeccionado en Italia',
  fr: 'Confeccionado en Francia',
  be: 'Confeccionado en Bélgica',
  ptTej: 'Tejido y confeccionado en Portugal',
  esTej: 'Tejido y confeccionado en España',
  itTej: 'Tejido y confeccionado en Italia',
  ieTej: 'Tejido y confeccionado en Irlanda',
}

const M = (alturaCm: number, talla?: string): ModeloFoto => ({ alturaCm, talla })
/** Igual que M, para fotos con una mujer ("La modelo mide…"). */
const F = (alturaCm: number, talla?: string): ModeloFoto => ({ alturaCm, talla, mujer: true })

export const DETALLES: Record<string, Detalle> = {
  // Polos y camisetas
  'polo-marinero-rayas': { composicion: [c('Tejido principal', 'Algodón piqué', 100), c('Cuello y puños', 'Punto de algodón', 100)], cuidados: CUIDADOS.pique, origen: ORIGEN.pt, modelo: M(183, 'M') },
  'polo-pique-verde': { composicion: [c('Tejido principal', 'Algodón piqué', 100), c('Cuello', 'Punto de algodón', 100)], cuidados: CUIDADOS.pique, origen: ORIGEN.es, modelo: M(187, 'L') },
  'polo-manga-larga': { composicion: [c('Tejido principal', 'Algodón peinado', 100), c('Puños', 'Algodón', 97), c('Puños', 'Elastano', 3)], cuidados: CUIDADOS.algodon, origen: ORIGEN.it, modelo: M(185, 'M') },
  'camiseta-algodon-pima': { composicion: [c('Tejido principal', 'Algodón pima', 100)], cuidados: CUIDADOS.algodon, origen: ORIGEN.pt, modelo: M(180, 'L') },
  'polo-rayas-mujer': { composicion: [c('Tejido principal', 'Algodón piqué', 100), c('Cuello', 'Punto de algodón', 100)], cuidados: CUIDADOS.pique, origen: ORIGEN.es, modelo: F(168, 'S') },
  'polo-pique-mujer': { composicion: [c('Tejido principal', 'Algodón piqué', 100), c('Botones', 'Nácar')], cuidados: CUIDADOS.pique, origen: ORIGEN.it, modelo: F(174, 'M') },
  // Camisas
  'camisa-oxford-celeste': { composicion: [c('Tejido principal', 'Algodón oxford', 100), c('Botones', 'Nácar')], cuidados: CUIDADOS.oxford, origen: ORIGEN.pt, modelo: M(182, '40') },
  'camisa-popelin-blanca': { composicion: [c('Tejido principal', 'Popelín de algodón', 100), c('Botones', 'Nácar')], cuidados: CUIDADOS.oxford, origen: ORIGEN.it, modelo: M(184, '39') },
  'camisa-lino-arena': { composicion: [c('Tejido principal', 'Lino', 100), c('Botones', 'Nácar')], cuidados: CUIDADOS.lino, origen: ORIGEN.fr, modelo: M(181, '40') },
  'camisa-vichy-marino': { composicion: [c('Tejido principal', 'Algodón', 100), c('Botones', 'Resina')], cuidados: CUIDADOS.oxford, origen: ORIGEN.es, modelo: M(186, '41') },
  'camisa-popelin-mujer': { composicion: [c('Tejido principal', 'Popelín de algodón', 98), c('Tejido principal', 'Elastano', 2), c('Botones', 'Nácar')], cuidados: CUIDADOS.oxford, origen: ORIGEN.it, modelo: F(170, '36') },
  'blusa-lino-mujer': { composicion: [c('Tejido principal', 'Lino', 100), c('Botones', 'Nácar')], cuidados: CUIDADOS.lino, origen: ORIGEN.be, modelo: F(165, '38') },
  // Trajes y americanas
  'americana-cruzada-marino': { composicion: [c('Exterior', 'Lana fría', 100), c('Forro', 'Viscosa', 100), c('Botones', 'Resina')], cuidados: CUIDADOS.lana, origen: ORIGEN.es, modelo: M(188, '50') },
  'traje-principe-gales': { composicion: [c('Exterior', 'Lana', 92), c('Exterior', 'Seda', 8), c('Forro', 'Cupro', 100), c('Entretela', 'Crin y algodón')], cuidados: CUIDADOS.lana, origen: ORIGEN.it, modelo: M(183, '54') },
  'americana-lana-camel': { composicion: [c('Exterior', 'Lana virgen', 98), c('Exterior', 'Elastano', 2), c('Forro', 'Viscosa', 100)], cuidados: CUIDADOS.lana, origen: ORIGEN.pt, modelo: M(186, '48') },
  'chaleco-lana': { composicion: [c('Exterior', 'Lana', 100), c('Espalda y forro', 'Viscosa', 100)], cuidados: CUIDADOS.lana, origen: ORIGEN.es, modelo: M(181, '46') },
  'americana-mujer-pata-gallo': { composicion: [c('Exterior', 'Lana', 100), c('Forro', 'Viscosa', 100)], cuidados: CUIDADOS.lana, origen: ORIGEN.es, modelo: F(169, '38') },
  'blazer-marino-mujer': { composicion: [c('Exterior', 'Lana fría', 97), c('Exterior', 'Elastano', 3), c('Forro', 'Viscosa', 100)], cuidados: CUIDADOS.lana, origen: ORIGEN.pt, modelo: F(176, '36') },
  // Punto y jerséis
  'jersey-pico-marino': { composicion: [c('Tejido principal', 'Lana merino', 100)], cuidados: CUIDADOS.punto, origen: ORIGEN.itTej, modelo: M(180, 'M') },
  'jersey-cable-crudo': { composicion: [c('Tejido principal', 'Lana', 70), c('Tejido principal', 'Algodón', 30)], cuidados: CUIDADOS.punto, origen: ORIGEN.ieTej, modelo: M(184, 'M') },
  'cardigan-lana-verde': { composicion: [c('Tejido principal', 'Lana merino', 100), c('Botones', 'Madera de nogal')], cuidados: CUIDADOS.punto, origen: ORIGEN.esTej, modelo: M(178, 'XL') },
  'jersey-cashmere-mujer': { composicion: [c('Tejido principal', 'Cachemir', 100)], cuidados: CUIDADOS.cachemir, origen: ORIGEN.it, modelo: F(166, 'M') },
  'jersey-trenzado-mujer': { composicion: [c('Tejido principal', 'Lana merino', 100)], cuidados: CUIDADOS.punto, origen: ORIGEN.ptTej, modelo: F(167, 'S') },
  // Pantalones
  'chino-arena': { composicion: [c('Tejido principal', 'Algodón sarga', 98), c('Tejido principal', 'Elastano', 2), c('Bolsillos', 'Algodón', 100)], cuidados: CUIDADOS.algodon, origen: ORIGEN.pt, modelo: M(185, '40') },
  'bermuda-marino': { composicion: [c('Tejido principal', 'Algodón', 100), c('Bolsillos', 'Algodón', 100)], cuidados: CUIDADOS.algodon, origen: ORIGEN.es, modelo: M(188, '40') },
  'pantalon-pinzas-lana': { composicion: [c('Tejido principal', 'Lana fría', 100), c('Forro delantero', 'Viscosa', 100)], cuidados: CUIDADOS.lana, origen: ORIGEN.it, modelo: M(179, '46') },
  'pantalon-pinzas-mujer': { composicion: [c('Tejido principal', 'Lana fría', 98), c('Tejido principal', 'Elastano', 2), c('Forro delantero', 'Viscosa', 100)], cuidados: CUIDADOS.lana, origen: ORIGEN.pt, modelo: F(172, '38') },
  'bermuda-mujer': { composicion: [c('Tejido principal', 'Algodón', 98), c('Tejido principal', 'Elastano', 2)], cuidados: CUIDADOS.algodon, origen: ORIGEN.es, modelo: F(170, '38') },
  // Calzado (sin modelo en las fotos: solo pies)
  'mocasin-borlas-marron': { composicion: [c('Exterior', 'Piel de vacuno curtida al vegetal'), c('Forro', 'Piel de cabra'), c('Suela', 'Cuero cosido'), c('Plantilla', 'Piel')], cuidados: CUIDADOS.piel, origen: ORIGEN.es },
  'mocasin-penny': { composicion: [c('Exterior', 'Piel de vacuno'), c('Forro', 'Piel de cabra'), c('Suela', 'Goma ligera'), c('Plantilla', 'Piel')], cuidados: CUIDADOS.piel, origen: ORIGEN.pt },
  'nautico-cuero': { composicion: [c('Exterior', 'Piel de vacuno'), c('Cordones', 'Piel'), c('Forro', 'Algodón'), c('Suela', 'Goma antideslizante')], cuidados: CUIDADOS.piel, origen: ORIGEN.it },
  'bota-ante-arena': { composicion: [c('Exterior', 'Ante de vacuno'), c('Forro', 'Piel'), c('Suela', 'Crepé de caucho')], cuidados: CUIDADOS.ante, origen: ORIGEN.es },
  'mocasin-mujer': { composicion: [c('Exterior', 'Piel de vacuno'), c('Forro', 'Piel de cabra'), c('Suela', 'Cuero, con tacón de goma')], cuidados: CUIDADOS.piel, origen: ORIGEN.it },
  'bailarina-piel': { composicion: [c('Exterior', 'Piel de cordero'), c('Forro', 'Piel de cabra'), c('Suela', 'Cuero, con puntera de goma')], cuidados: CUIDADOS.piel, origen: ORIGEN.es },
  // Accesorios
  'corbata-seda-rayas': { composicion: [c('Exterior', 'Seda', 100), c('Entretela', 'Lana', 100)], cuidados: CUIDADOS.seda, origen: ORIGEN.it, modelo: M(184) },
  'panuelo-seda-bolsillo': { composicion: [c('Tejido principal', 'Seda', 100), c('Dobladillo', 'Enrollado a mano')], cuidados: CUIDADOS.seda, origen: ORIGEN.fr },
  'cinturon-piel-marron': { composicion: [c('Exterior', 'Piel de vacuno'), c('Forro', 'Piel'), c('Hebilla', 'Latón con baño dorado mate')], cuidados: CUIDADOS.piel, origen: ORIGEN.es },
  'calcetines-algodon': { composicion: [c('Tejido principal', 'Algodón mercerizado', 78), c('Tejido principal', 'Poliamida', 20), c('Tejido principal', 'Elastano', 2)], cuidados: CUIDADOS.calcetines, origen: ORIGEN.pt },
  'bufanda-lana': { composicion: [c('Tejido principal', 'Lana', 100)], cuidados: CUIDADOS.lana, origen: ORIGEN.itTej, modelo: F(174) },
  'gafas-carey': { composicion: [c('Montura', 'Acetato'), c('Lentes', 'Policarbonato con filtro UV400'), c('Bisagras', 'Acero inoxidable')], cuidados: CUIDADOS.acetato, origen: ORIGEN.it },
}

/** Altura según idioma: "1,86 m" (es) o "1.86 m (6'1\")" (en). */
export function formatearAltura(cm: number, locale: 'es' | 'en' = 'es'): string {
  const m = new Intl.NumberFormat(locale === 'es' ? 'es-ES' : 'en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cm / 100)
  if (locale === 'es') return `${m} m`
  const pulgadas = Math.round(cm / 2.54)
  return `${m} m (${Math.floor(pulgadas / 12)}'${pulgadas % 12}")`
}

/** Frase "El modelo mide 1,86 m y lleva la talla M." ("La modelo…" si `mujer`). */
export function fraseModelo(m: ModeloFoto, locale: 'es' | 'en' = 'es'): string {
  const h = formatearAltura(m.alturaCm, locale)
  if (locale === 'en') return m.talla ? `Model is ${h} and wears size ${m.talla}.` : `Model is ${h}.`
  const sujeto = m.mujer ? 'La modelo' : 'El modelo'
  return m.talla ? `${sujeto} mide ${h} y lleva la talla ${m.talla}.` : `${sujeto} mide ${h}.`
}

export const textoComposicion = (p: ParteComposicion) => (p.porcentaje != null ? `${p.porcentaje} % ${p.material.toLowerCase()}` : p.material)
