// Textos de la página Carta, copiados tal cual de CONTENIDO.md (sección 5, «Cabecera de la página»
// y «Textos de interfaz de la Carta»). Los platos, categorías y notas están en src/data/.
import type { Idioma } from '../rutas'

const es = {
  rotulo: 'Carta de temporada',
  titular: 'La carta',
  entradilla:
    'Cocina de mercado y brasa de encina. Los precios incluyen IVA. Si tiene alguna alergia, díganoslo al reservar o al llegar.',
  indice: 'Categorías de la carta',
  abrirFicha: 'Ver detalle de {plato}',
  descripcion: 'Descripción',
  ingredientes: 'Ingredientes principales',
  zonaUva: 'Zona y uva',
  alergenos: 'Alérgenos',
  pases: 'Pases',
  maridaje: 'Maridaje',
  precio: 'Precio',
  sinAlergenos: 'No contiene ninguno de los 14 alérgenos principales',
  cerrar: 'Cerrar',
  avisoAlergenos:
    'Si tiene alguna alergia o intolerancia, díganoslo: le indicaremos qué platos puede tomar o los adaptaremos.',
}
export type TextosCarta = typeof es

const ca: TextosCarta = {
  rotulo: 'Carta de temporada',
  titular: 'La carta',
  entradilla:
    "Cuina de mercat i brasa d'alzina. Els preus inclouen IVA. Si té alguna al·lèrgia, digui'ns-ho en reservar o en arribar.",
  indice: 'Categories de la carta',
  abrirFicha: 'Veure el detall de {plato}',
  descripcion: 'Descripció',
  ingredientes: 'Ingredients principals',
  zonaUva: 'Zona i raïm',
  alergenos: 'Al·lèrgens',
  pases: 'Passos',
  maridaje: 'Maridatge',
  precio: 'Preu',
  sinAlergenos: 'No conté cap dels 14 al·lèrgens principals',
  cerrar: 'Tancar',
  avisoAlergenos:
    "Si té alguna al·lèrgia o intolerància, digui'ns-ho: li indicarem quins plats pot prendre o els adaptarem.",
}

const en: TextosCarta = {
  rotulo: 'Seasonal menu',
  titular: 'The menu',
  entradilla:
    'Market cooking and holm-oak embers. Prices include VAT. If you have any allergies, please tell us when you book or when you arrive.',
  indice: 'Menu categories',
  abrirFicha: 'View details of {plato}',
  descripcion: 'Description',
  ingredientes: 'Main ingredients',
  zonaUva: 'Region and grape',
  alergenos: 'Allergens',
  pases: 'Courses',
  maridaje: 'Wine pairing',
  precio: 'Price',
  sinAlergenos: 'Contains none of the 14 main allergens',
  cerrar: 'Close',
  avisoAlergenos:
    'If you have any allergy or intolerance, please tell us: we will tell you which dishes you can have or adapt them.',
}

export const textosCarta: Record<Idioma, TextosCarta> = { es, ca, en }
