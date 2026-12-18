// Textos de Inicio, copiados tal cual de CONTENIDO.md (sección 3). *texto* = cursiva.
import type { Idioma } from '../rutas'

const es = {
  portada: {
    linea: 'Cocina de mercado · Brasa de encina · Sarrià',
    titular: 'Una casa de 1920, *una brasa que no se apaga*',
    entradilla: 'Cocinamos producto de temporada sobre encina en la casa de la familia Olvenda, en Sarrià, desde 1968.',
  },
  historia: {
    rotulo: 'Nuestra historia',
    titular: '3 generaciones *en la misma casa*',
    texto:
      'En 1968, Jaume Olvenda y Montserrat Sorvanell compraron una casa de veraneo de 1920 en Sarrià y abrieron un comedor de 12 mesas. Su nieta Aina cocina hoy en la misma cocina, con la misma brasa de encina y con el producto que trae cada mañana del mercado.',
    enlace: 'Conocer la casa',
  },
  carta: {
    rotulo: 'Nuestra carta',
    titular: 'Lo que hoy *sale de la brasa*',
    entradilla: 'La carta cambia con la temporada. Estos son algunos de los platos que servimos ahora.',
    enlace: 'Ver la carta completa',
  },
  opiniones: {
    rotulo: 'Opiniones',
    titular: 'Así lo cuentan *quienes ya han venido*',
    entradilla: 'Un aniversario en el jardín, los 80 años de un padre y una comida de trabajo: 3 visitas contadas por quienes reservaron la mesa.',
  },
  reservar: {
    rotulo: 'Reservas',
    titular: 'Su mesa, *junto a la brasa*',
    texto: 'Abrimos de miércoles a domingo. Reserve en 3 pasos y elija comedor o jardín en las observaciones.',
  },
  jardin: {
    rotulo: 'El jardín',
    titular: 'Comer *bajo el limonero*',
    texto:
      'Detrás de la casa hay un jardín de 1920 con un limonero, 2 magnolios y 6 mesas. De mayo a octubre servimos en él comidas y cenas cuando el tiempo lo permite.',
    enlace: 'Reservar en el jardín',
  },
  galeria: { rotulo: 'Ambiente', titular: 'La casa, *por dentro*' },
}

export type TextosInicio = typeof es

const ca: TextosInicio = {
  portada: {
    linea: "Cuina de mercat · Brasa d'alzina · Sarrià",
    titular: "Una casa del 1920, *una brasa que no s'apaga*",
    entradilla: 'Cuinem producte de temporada sobre alzina a la casa de la família Olvenda, a Sarrià, des del 1968.',
  },
  historia: {
    rotulo: 'La nostra història',
    titular: '3 generacions *a la mateixa casa*',
    texto:
      "El 1968, Jaume Olvenda i Montserrat Sorvanell van comprar una casa d'estiueig del 1920 a Sarrià i hi van obrir un menjador de 12 taules. La seva néta Aina cuina avui a la mateixa cuina, amb la mateixa brasa d'alzina i amb el producte que porta cada matí del mercat.",
    enlace: 'Conèixer la casa',
  },
  carta: {
    rotulo: 'La nostra carta',
    titular: 'El que avui *surt de la brasa*',
    entradilla: 'La carta canvia amb la temporada. Aquests són alguns dels plats que servim ara.',
    enlace: 'Veure la carta completa',
  },
  opiniones: {
    rotulo: 'Opinions',
    titular: 'Així ho expliquen *els qui ja han vingut*',
    entradilla: "Un aniversari al jardí, els 80 anys d'un pare i un dinar de feina: 3 visites explicades per qui va reservar la taula.",
  },
  reservar: {
    rotulo: 'Reserves',
    titular: 'La seva taula, *a prop de la brasa*',
    texto: 'Obrim de dimecres a diumenge. Reservi en 3 passos i triï menjador o jardí a les observacions.',
  },
  jardin: {
    rotulo: 'El jardí',
    titular: 'Dinar *sota el llimoner*',
    texto:
      'Darrere la casa hi ha un jardí del 1920 amb un llimoner, 2 magnòlies i 6 taules. De maig a octubre hi servim dinars i sopars quan el temps ho permet.',
    enlace: 'Reservar al jardí',
  },
  galeria: { rotulo: 'Ambient', titular: 'La casa, *per dins*' },
}

const en: TextosInicio = {
  portada: {
    linea: 'Market cooking · Holm-oak embers · Sarrià',
    titular: 'A house from 1920, *embers that never go out*',
    entradilla: 'We have cooked seasonal produce over holm oak in the Olvenda family house, in Sarrià, since 1968.',
  },
  historia: {
    rotulo: 'Our story',
    titular: '3 generations *in the same house*',
    texto:
      'In 1968, Jaume Olvenda and Montserrat Sorvanell bought a 1920 summer house in Sarrià and opened a dining room with 12 tables. Today their granddaughter Aina cooks in the same kitchen, over the same holm-oak embers, with produce she brings from the market every morning.',
    enlace: 'About the house',
  },
  carta: {
    rotulo: 'Our menu',
    titular: 'What comes *off the embers* today',
    entradilla: 'The menu changes with the season. Here are some of the dishes we are serving now.',
    enlace: 'See the full menu',
  },
  opiniones: {
    rotulo: 'Reviews',
    titular: "Our tables, *in our guests' words*",
    entradilla: "An anniversary in the garden, a father's 80th birthday and a business lunch: 3 visits, told by the people who booked the table.",
  },
  reservar: {
    rotulo: 'Reservations',
    titular: 'Your table, *by the embers*',
    texto: 'We are open Wednesday to Sunday. Book in 3 steps and choose the dining room or the garden in the notes.',
  },
  jardin: {
    rotulo: 'The garden',
    titular: 'Lunch *under the lemon tree*',
    texto:
      'Behind the house is a garden from 1920 with a lemon tree, 2 magnolias and 6 tables. From May to October we serve lunch and dinner there when the weather allows.',
    enlace: 'Book in the garden',
  },
  galeria: { rotulo: 'Atmosphere', titular: 'Inside *the house*' },
}

export const textosInicio: Record<Idioma, TextosInicio> = { es, ca, en }

/** Filas del zigzag (CONTENIDO.md 3.3): categoría, 3 platos, foto y lado de la foto en escritorio. */
export const FILAS_ZIGZAG = [
  { categoria: 'entrantes', platos: ['croquetas-rustido', 'alcachofas-brasa', 'coca-recapte'], foto: 'alcachofas-brasa', lado: 'derecha' },
  { categoria: 'arroces', platos: ['arroz-montana', 'arroz-negro', 'arroz-pato-setas'], foto: 'arroz-montana', lado: 'izquierda' },
  { categoria: 'carnes', platos: ['chuleton-vaca', 'paletilla-cordero', 'pollo-payes'], foto: 'chuleton-vaca', lado: 'derecha' },
  { categoria: 'postres', platos: ['crema-catalana', 'tarta-queso', 'peras-vino'], foto: 'tarta-queso', lado: 'izquierda' },
] as const
