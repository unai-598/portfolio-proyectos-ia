/**
 * Traducciones al inglés de los datos de catálogo y tiendas, por id o por valor.
 * Los datos originales (src/data) no se tocan: los identificadores, colores y
 * tallas guardados en la cesta y en los pedidos siguen en su formato estable.
 */
export interface ProductoTraducido { nombre: string; descripcion?: string }

export const PRODUCTOS_EN: Record<string, ProductoTraducido> = {
  'polo-marinero-rayas': { nombre: 'Striped marinière polo', descripcion: 'Fine stripes on dense piqué. A polo for the regatta and for Sunday.' },
  'polo-pique-verde': { nombre: 'Bottle green piqué polo' , descripcion: 'Knitted collar and reinforced seams. It improves with every wash.' },
  'polo-manga-larga': { nombre: 'Long-sleeved polo', descripcion: 'Made for autumn afternoons in the country.' },
  'camiseta-algodon-pima': { nombre: 'Pima cotton T-shirt', descripcion: 'Soft to the touch, clean in its drape. The foundation of any outfit.' },
  'polo-rayas-mujer': { nombre: 'Women’s striped polo', descripcion: 'Straight cut and marinière stripes of medium width.' },
  'polo-pique-mujer': { nombre: 'Women’s piqué polo', descripcion: 'Mother-of-pearl buttons and a restrained collar.' },
  'camisa-oxford-celeste': { nombre: 'Sky blue Oxford shirt', descripcion: 'Button-down collar and a weave that softens with the years.' },
  'camisa-popelin-blanca': { nombre: 'White poplin shirt', descripcion: 'The dress shirt as it has always been, with optional double cuffs.' },
  'camisa-lino-arena': { nombre: 'Sand linen shirt', descripcion: 'Washed linen for the warm months.' },
  'camisa-vichy-marino': { nombre: 'Gingham check shirt' },
  'camisa-popelin-mujer': { nombre: 'Women’s poplin shirt', descripcion: 'Classic pattern with discreet darts at the back.' },
  'blusa-lino-mujer': { nombre: 'Women’s linen blouse', descripcion: 'Shirt collar and a gently gathered sleeve.' },
  'americana-cruzada-marino': { nombre: 'Navy double-breasted jacket', descripcion: 'Six buttons, peak lapel and viscose lining.' },
  'traje-principe-gales': { nombre: 'Prince of Wales check suit', descripcion: 'Sewn in the workshop, with a horsehair canvas.' },
  'americana-lana-camel': { nombre: 'Camel wool jacket' },
  'chaleco-lana': { nombre: 'Suit waistcoat' },
  'americana-mujer-pata-gallo': { nombre: 'Houndstooth jacket' },
  'blazer-marino-mujer': { nombre: 'Women’s navy blazer', descripcion: 'Double-breasted, straight cut and natural shoulder.' },
  'jersey-pico-marino': { nombre: 'Navy V-neck jumper' },
  'jersey-cable-crudo': { nombre: 'Cable-knit jumper', descripcion: 'Classic tennis-club cable pattern.' },
  'cardigan-lana-verde': { nombre: 'Wool cardigan' },
  'jersey-cashmere-mujer': { nombre: 'Women’s cashmere jumper' },
  'jersey-trenzado-mujer': { nombre: 'Women’s cable-knit jumper' },
  'chino-arena': { nombre: 'Sand chinos' },
  'bermuda-marino': { nombre: 'Navy Bermuda shorts', descripcion: 'Falls just above the knee.' },
  'pantalon-pinzas-lana': { nombre: 'Pleated wool trousers' },
  'pantalon-pinzas-mujer': { nombre: 'Women’s pleated trousers' },
  'bermuda-mujer': { nombre: 'Women’s cotton Bermuda shorts' },
  'mocasin-borlas-marron': { nombre: 'Tasselled loafer', descripcion: 'Vegetable-tanned leather and a stitched leather sole.' },
  'mocasin-penny': { nombre: 'Penny loafer', descripcion: 'The everyday loafer, with a saddle strap and a light rubber sole.' },
  'nautico-cuero': { nombre: 'Leather boat shoe', descripcion: 'Hand-stitched, with leather laces.' },
  'bota-ante-arena': { nombre: 'Suede boot' },
  'mocasin-mujer': { nombre: 'Women’s loafer' },
  'bailarina-piel': { nombre: 'Leather ballet flat' },
  'corbata-seda-rayas': { nombre: 'Striped silk tie' },
  'panuelo-seda-bolsillo': { nombre: 'Silk pocket square' },
  'cinturon-piel-marron': { nombre: 'Leather belt' },
  'calcetines-algodon': { nombre: 'Cotton socks' },
  'bufanda-lana': { nombre: 'Wool scarf', descripcion: 'Woven in a single piece and finished by hand.' },
  'gafas-carey': { nombre: 'Acetate sunglasses' },
}

export const DESCRIPCION_DEFECTO_ES = 'Una prenda clásica, hecha para durar.'
export const DESCRIPCION_DEFECTO_EN = 'A classic piece, made to last.'

export const CATEGORIAS_EN: Record<string, string> = {
  'polos-camisetas': 'Polos and T-shirts',
  'camisas': 'Shirts',
  'trajes-americanas': 'Suits and jackets',
  'punto-jerseis': 'Knitwear and jumpers',
  'pantalones': 'Trousers',
  'calzado': 'Shoes',
  'accesorios': 'Accessories',
}

export const COLORES_EN: Record<string, string> = {
  'Azul marino': 'Navy',
  'Verde botella': 'Bottle green',
  'Camel': 'Camel',
  'Crudo': 'Ecru',
  'Blanco roto': 'Off-white',
  'Celeste': 'Sky blue',
  'Burdeos': 'Burgundy',
  'Gris perla': 'Pearl grey',
  'Marrón': 'Brown',
  'Arena': 'Sand',
}

export const MATERIALES_EN: Record<string, string> = {
  'Algodón piqué': 'Piqué cotton',
  'Algodón peinado': 'Combed cotton',
  'Algodón pima': 'Pima cotton',
  'Algodón oxford': 'Oxford cotton',
  'Popelín de algodón': 'Cotton poplin',
  'Lino': 'Linen',
  'Algodón': 'Cotton',
  'Lana fría': 'Tropical wool',
  'Lana y seda': 'Wool and silk',
  'Lana virgen': 'Virgin wool',
  'Lana': 'Wool',
  'Lana merino': 'Merino wool',
  'Lana y algodón': 'Wool and cotton',
  'Cachemir': 'Cashmere',
  'Algodón sarga': 'Cotton twill',
  'Piel': 'Leather',
  'Ante': 'Suede',
  'Seda': 'Silk',
  'Algodón mercerizado': 'Mercerised cotton',
  'Acetato': 'Acetate',
}

export const TALLAS_EN: Record<string, string> = { 'Única': 'One size' }

export interface TiendaTraducida { nombre: string; horario: string; comoLlegar: string[] }

export const TIENDAS_EN: Record<string, TiendaTraducida> = {
  madrid: {
    nombre: 'Flagship store',
    horario: 'Monday to Friday, 10:00-14:00 and 16:00-20:00; Saturday, 10:00-14:00',
    comoLlegar: [
      'By metro: five minutes on foot from the nearest station.',
      'By car: public car park two hundred metres away.',
      'On foot: the entrance is on the even-numbered side of the street, next to number 14.',
    ],
  },
  sevilla: {
    nombre: 'Second store',
    horario: 'Monday to Friday, 10:00-14:00 and 16:00-20:00; Saturday, 10:00-14:00',
    comoLlegar: [
      'By tram: stop three minutes away on foot.',
      'By car: underground car park a hundred metres away.',
      'On foot: the store faces the promenade, beneath the arcades.',
    ],
  },
}
