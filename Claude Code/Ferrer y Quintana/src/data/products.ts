export type Genero = 'hombre' | 'mujer'

export interface Categoria {
  slug: string
  nombre: string
}

export const categorias: Categoria[] = [
  { slug: 'polos-camisetas', nombre: 'Polos y camisetas' },
  { slug: 'camisas', nombre: 'Camisas' },
  { slug: 'trajes-americanas', nombre: 'Trajes y americanas' },
  { slug: 'punto-jerseis', nombre: 'Punto y jerséis' },
  { slug: 'pantalones', nombre: 'Pantalones' },
  { slug: 'calzado', nombre: 'Calzado' },
  { slug: 'accesorios', nombre: 'Accesorios' },
]

export interface Talla {
  talla: string
  disponible: boolean
}

export interface Color {
  nombre: string
  hex: string
}

export interface Producto {
  id: string
  nombre: string
  categoria: string
  genero: Genero
  precio: number
  colores: Color[]
  material: string
  tallas: Talla[]
  novedad: boolean
  descripcion: string
  image: string | null
}

const C = {
  marino: { nombre: 'Azul marino', hex: '#14213D' },
  verde: { nombre: 'Verde botella', hex: '#1F3D2E' },
  camel: { nombre: 'Camel', hex: '#B08A57' },
  crudo: { nombre: 'Crudo', hex: '#E6DCC6' },
  blanco: { nombre: 'Blanco roto', hex: '#F7F4EC' },
  celeste: { nombre: 'Celeste', hex: '#A9BCD6' },
  burdeos: { nombre: 'Burdeos', hex: '#5A1F2B' },
  gris: { nombre: 'Gris perla', hex: '#8E9097' },
  marron: { nombre: 'Marrón', hex: '#4A3426' },
  arena: { nombre: 'Arena', hex: '#CDB892' },
}

const rango = (desde: number, hasta: number, paso = 1) => {
  const r: string[] = []
  for (let n = desde; n <= hasta; n += paso) r.push(String(n))
  return r
}

export const sistemasTalla = {
  letrasH: ['S', 'M', 'L', 'XL', 'XXL'],
  letrasM: ['XS', 'S', 'M', 'L', 'XL'],
  puntoH: ['S', 'M', 'L', 'XL'],
  camisaH: rango(38, 44),
  camisaM: rango(34, 46, 2),
  trajeH: rango(46, 56, 2),
  chalecoH: rango(46, 54, 2),
  trajeM: rango(34, 46, 2),
  cinturaH: rango(38, 48, 2),
  cinturaM: rango(34, 46, 2),
  calzadoH: rango(39, 46),
  calzadoM: rango(35, 41),
  cinturonH: ['85', '90', '95', '100', '105'],
  calcetinesH: ['39-42', '43-46'],
  unica: ['Única'],
}

type Sistema = keyof typeof sistemasTalla

// `agotadas` indica las posiciones de talla agotadas (dato ficticio).
function crear(
  id: string,
  nombre: string,
  categoria: string,
  genero: Genero,
  precio: number,
  colores: Color[],
  material: string,
  sistema: Sistema,
  agotadas: number[],
  descripcion = 'Una prenda clásica, hecha para durar.',
  novedad = false,
): Producto {
  return {
    id,
    nombre,
    categoria,
    genero,
    precio,
    // Las fotos solo muestran el primer color: no se ofrecen colores sin foto.
    colores: colores.slice(0, 1),
    material,
    tallas: sistemasTalla[sistema].map((talla, i) => ({ talla, disponible: !agotadas.includes(i) })),
    novedad,
    descripcion,
    image: `/img/products/${id}.webp`,
  }
}

export const productos: Producto[] = [
  // Polos y camisetas
  crear('polo-marinero-rayas', 'Polo marinero de rayas', 'polos-camisetas', 'hombre', 59, [C.marino, C.verde], 'Algodón piqué', 'letrasH', [4], 'Rayas finas sobre piqué denso. Un polo para la regata y para el domingo.', true),
  crear('polo-pique-verde', 'Polo de piqué verde botella', 'polos-camisetas', 'hombre', 55, [C.verde, C.marino, C.crudo], 'Algodón piqué', 'letrasH', [0], 'Cuello de punto y costuras reforzadas. Se lava y mejora.'),
  crear('polo-manga-larga', 'Polo de manga larga', 'polos-camisetas', 'hombre', 65, [C.marino, C.burdeos], 'Algodón peinado', 'letrasH', [3, 4], 'Pensado para las tardes de otoño en el campo.'),
  crear('camiseta-algodon-pima', 'Camiseta de algodón pima', 'polos-camisetas', 'hombre', 39, [C.blanco, C.marino, C.gris], 'Algodón pima', 'letrasH', [4], 'Tacto suave y caída limpia. La base de cualquier conjunto.'),
  crear('polo-rayas-mujer', 'Polo de rayas para mujer', 'polos-camisetas', 'mujer', 59, [C.marino, C.crudo], 'Algodón piqué', 'letrasM', [0], 'Corte recto y rayas marineras de ancho medio.', true),
  crear('polo-pique-mujer', 'Polo de piqué para mujer', 'polos-camisetas', 'mujer', 55, [C.blanco, C.verde, C.celeste], 'Algodón piqué', 'letrasM', [4], 'Botones de nácar y cuello sobrio.'),
  // Camisas
  crear('camisa-oxford-celeste', 'Camisa oxford celeste', 'camisas', 'hombre', 79, [C.celeste, C.blanco], 'Algodón oxford', 'camisaH', [0, 6], 'Cuello abotonado y tejido que se suaviza con los años.'),
  crear('camisa-popelin-blanca', 'Camisa de popelín blanca', 'camisas', 'hombre', 85, [C.blanco], 'Popelín de algodón', 'camisaH', [1], 'La camisa de vestir de siempre, con doble puño opcional.'),
  crear('camisa-lino-arena', 'Camisa de lino arena', 'camisas', 'hombre', 89, [C.arena, C.celeste], 'Lino', 'camisaH', [5, 6], 'Lino lavado para los meses de calor.', true),
  crear('camisa-vichy-marino', 'Camisa de cuadro vichy', 'camisas', 'hombre', 75, [C.marino, C.verde], 'Algodón', 'camisaH', [2]),
  crear('camisa-popelin-mujer', 'Camisa de popelín para mujer', 'camisas', 'mujer', 79, [C.blanco, C.celeste], 'Popelín de algodón', 'camisaM', [6], 'Patrón clásico con pinzas discretas en la espalda.'),
  crear('blusa-lino-mujer', 'Blusa de lino para mujer', 'camisas', 'mujer', 85, [C.crudo, C.marino], 'Lino', 'camisaM', [0], 'Cuello camisero y manga ligeramente abullonada.'),
  // Trajes y americanas
  crear('americana-cruzada-marino', 'Americana cruzada azul marino', 'trajes-americanas', 'hombre', 289, [C.marino], 'Lana fría', 'trajeH', [5], 'Seis botones, solapa en pico y forro de viscosa.', true),
  crear('traje-principe-gales', 'Traje príncipe de Gales', 'trajes-americanas', 'hombre', 459, [C.gris], 'Lana y seda', 'trajeH', [0, 5], 'Cosido en taller, con entretela de crin.'),
  crear('americana-lana-camel', 'Americana de lana camel', 'trajes-americanas', 'hombre', 259, [C.camel, C.marron], 'Lana virgen', 'trajeH', [4]),
  crear('chaleco-lana', 'Chaleco de traje', 'trajes-americanas', 'hombre', 119, [C.gris, C.marino], 'Lana', 'chalecoH', [2]),
  crear('americana-mujer-pata-gallo', 'Americana de pata de gallo', 'trajes-americanas', 'mujer', 269, [C.marron, C.gris], 'Lana', 'trajeM', [0]),
  crear('blazer-marino-mujer', 'Blazer azul marino para mujer', 'trajes-americanas', 'mujer', 249, [C.marino], 'Lana fría', 'trajeM', [5], 'Cruzado, de corte recto y hombro natural.', true),
  // Punto y jerséis
  crear('jersey-pico-marino', 'Jersey de pico azul marino', 'punto-jerseis', 'hombre', 99, [C.marino, C.verde, C.burdeos], 'Lana merino', 'puntoH', [3]),
  crear('jersey-cable-crudo', 'Jersey de punto de cable', 'punto-jerseis', 'hombre', 129, [C.crudo], 'Lana y algodón', 'puntoH', [0], 'Trenzado clásico de club de tenis.', true),
  crear('cardigan-lana-verde', 'Cárdigan de lana', 'punto-jerseis', 'hombre', 119, [C.verde, C.camel], 'Lana merino', 'puntoH', [1]),
  crear('jersey-cashmere-mujer', 'Jersey de cachemir para mujer', 'punto-jerseis', 'mujer', 189, [C.camel, C.crudo, C.marino], 'Cachemir', 'letrasM', [4]),
  crear('jersey-trenzado-mujer', 'Jersey trenzado para mujer', 'punto-jerseis', 'mujer', 119, [C.crudo, C.burdeos], 'Lana merino', 'letrasM', [0]),
  // Pantalones
  crear('chino-arena', 'Pantalón chino arena', 'pantalones', 'hombre', 89, [C.arena, C.marino, C.verde], 'Algodón sarga', 'cinturaH', [5]),
  crear('bermuda-marino', 'Bermuda azul marino', 'pantalones', 'hombre', 59, [C.marino, C.arena], 'Algodón', 'cinturaH', [0, 1], 'Largo justo sobre la rodilla.', true),
  crear('pantalon-pinzas-lana', 'Pantalón de pinzas de lana', 'pantalones', 'hombre', 109, [C.gris, C.marino], 'Lana fría', 'cinturaH', [4]),
  crear('pantalon-pinzas-mujer', 'Pantalón de pinzas para mujer', 'pantalones', 'mujer', 99, [C.marino, C.crudo], 'Lana fría', 'cinturaM', [0]),
  crear('bermuda-mujer', 'Bermuda de algodón para mujer', 'pantalones', 'mujer', 55, [C.arena, C.blanco], 'Algodón', 'cinturaM', [6]),
  // Calzado
  crear('mocasin-borlas-marron', 'Mocasín de borlas', 'calzado', 'hombre', 169, [C.marron, C.marino], 'Piel', 'calzadoH', [0, 7], 'Piel curtida al vegetal y suela de cuero cosida.'),
  crear('mocasin-penny', 'Mocasín penny', 'calzado', 'hombre', 159, [C.burdeos, C.marron], 'Piel', 'calzadoH', [6], 'El mocasín de diario, con antifaz y suela de goma ligera.'),
  crear('nautico-cuero', 'Náutico de cuero', 'calzado', 'hombre', 129, [C.camel, C.marino], 'Piel', 'calzadoH', [1], 'Cosido a mano y cordones de piel.', true),
  crear('bota-ante-arena', 'Bota de ante', 'calzado', 'hombre', 179, [C.arena, C.marron], 'Ante', 'calzadoH', [7]),
  crear('mocasin-mujer', 'Mocasín para mujer', 'calzado', 'mujer', 149, [C.marron, C.burdeos], 'Piel', 'calzadoM', [0]),
  crear('bailarina-piel', 'Bailarina de piel', 'calzado', 'mujer', 119, [C.marino, C.crudo], 'Piel', 'calzadoM', [6]),
  // Accesorios
  crear('corbata-seda-rayas', 'Corbata de seda a rayas', 'accesorios', 'hombre', 49, [C.marino, C.verde], 'Seda', 'unica', []),
  crear('panuelo-seda-bolsillo', 'Pañuelo de seda de bolsillo', 'accesorios', 'hombre', 29, [C.burdeos, C.marino], 'Seda', 'unica', []),
  crear('cinturon-piel-marron', 'Cinturón de piel', 'accesorios', 'hombre', 59, [C.marron, C.marino], 'Piel', 'cinturonH', [0]),
  crear('calcetines-algodon', 'Calcetines de algodón', 'accesorios', 'hombre', 15, [C.marino, C.gris, C.verde], 'Algodón mercerizado', 'calcetinesH', [1]),
  crear('bufanda-lana', 'Bufanda de lana', 'accesorios', 'mujer', 69, [C.camel, C.marino], 'Lana', 'unica', [], 'Tejida en un solo paño y rematada a mano.', true),
  crear('gafas-carey', 'Gafas de sol de acetato', 'accesorios', 'mujer', 119, [C.marron], 'Acetato', 'unica', []),
]

export const productoPorId = (id: string) => productos.find((p) => p.id === id)
export const nombreCategoria = (slug: string) => categorias.find((c) => c.slug === slug)?.nombre ?? slug
