// Textos de Nosotros, copiados tal cual de CONTENIDO.md (sección 4). *texto* = cursiva.
import type { Idioma } from '../rutas'

const es = {
  rotulo: 'Nosotros',
  titular: 'Una casa de familia *desde 1968*',
  entradilla: 'Can Olvenda es la casa de la familia Olvenda y su restaurante. Llevamos 3 generaciones cocinando en ella.',
  casa: {
    titular: 'La casa',
    texto:
      'La casa se construyó en 1920 como residencia de verano de una familia de comerciantes de tejidos. Conserva el suelo hidráulico del vestíbulo, los techos de 4 metros y la escalera de madera. En 1968 la compraron Jaume Olvenda y Montserrat Sorvanell, que habían llevado una casa de comidas en la Bonanova durante 10 años.',
  },
  familia: {
    titular: '3 generaciones',
    texto:
      'Montserrat cocinaba y Jaume llevaba la sala. En 1991 tomó el relevo su hijo Lluís, que instaló la brasa de encina que seguimos usando. Desde 2015 la cocina es de Aina, su hija, que se formó en la casa y en cocinas de San Sebastián y Lyon antes de volver.',
  },
  cocina: {
    titular: 'Mercado, temporada *y brasa*',
    textos: [
      'Aina compra cada mañana en el mercado de Sarrià y la carta cambia 4 veces al año, con cada estación.',
      'La brasa se enciende a las 11:00h con encina de la Segarra y no se apaga hasta el cierre de la cocina. Sobre ella hacemos las carnes, buena parte del pescado, las verduras y hasta uno de los postres.',
      'Los domingos a mediodía hacemos arroces en paella de hierro, como hacía Montserrat.',
    ],
  },
  jardin: {
    titular: 'El jardín',
    texto:
      'El jardín interior es el original de 1920. Tiene 6 mesas para 24 personas y abre de mayo a octubre si el tiempo acompaña. Si prefiere comer fuera, indíquelo en las observaciones de su reserva.',
  },
  salon: {
    titular: 'El salón privado',
    texto:
      'En el primer piso, la antigua biblioteca de la casa es hoy un salón para grupos de 9 a 18 personas: cumpleaños, comidas de empresa o bautizos. Preparamos un menú cerrado con usted. Para reservarlo, escríbanos desde Contacto.',
    boton: 'Escribirnos',
  },
}

export type TextosNosotros = typeof es

const ca: TextosNosotros = {
  rotulo: 'Nosaltres',
  titular: 'Una casa de família *des del 1968*',
  entradilla: 'Can Olvenda és la casa de la família Olvenda i el seu restaurant. Fa 3 generacions que hi cuinem.',
  casa: {
    titular: 'La casa',
    texto:
      "La casa es va construir el 1920 com a residència d'estiu d'una família de comerciants de teixits. Conserva el paviment hidràulic del vestíbul, els sostres de 4 metres i l'escala de fusta. El 1968 la van comprar Jaume Olvenda i Montserrat Sorvanell, que havien portat una casa de menjars a la Bonanova durant 10 anys.",
  },
  familia: {
    titular: '3 generacions',
    texto:
      "La Montserrat cuinava i en Jaume portava la sala. El 1991 va agafar el relleu el seu fill Lluís, que va instal·lar la brasa d'alzina que encara fem servir. Des del 2015 la cuina és de l'Aina, la seva filla, que es va formar a la casa i en cuines de Sant Sebastià i Lió abans de tornar.",
  },
  cocina: {
    titular: 'Mercat, temporada *i brasa*',
    textos: [
      "L'Aina compra cada matí al mercat de Sarrià i la carta canvia 4 vegades l'any, amb cada estació.",
      "La brasa s'encén a les 11:00h amb alzina de la Segarra i no s'apaga fins que tanca la cuina. A sobre hi fem les carns, bona part del peix, les verdures i fins i tot unes postres.",
      'Els diumenges a migdia fem arrossos en paella de ferro, com feia la Montserrat.',
    ],
  },
  jardin: {
    titular: 'El jardí',
    texto:
      "El jardí interior és l'original del 1920. Té 6 taules per a 24 persones i obre de maig a octubre si el temps acompanya. Si prefereix menjar a fora, indiqui-ho a les observacions de la reserva.",
  },
  salon: {
    titular: 'El saló privat',
    texto:
      "Al primer pis, l'antiga biblioteca de la casa és avui un saló per a grups de 9 a 18 persones: aniversaris, dinars d'empresa o batejos. Preparem un menú tancat amb vostè. Per reservar-lo, escrigui'ns des de Contacte.",
    boton: "Escriure'ns",
  },
}

const en: TextosNosotros = {
  rotulo: 'About us',
  titular: 'A family house *since 1968*',
  entradilla: "Can Olvenda is the Olvenda family's house and its restaurant. We have cooked here for 3 generations.",
  casa: {
    titular: 'The house',
    texto:
      'The house was built in 1920 as the summer residence of a family of textile merchants. It keeps the hydraulic tile floor in the hall, the 4-metre ceilings and the wooden staircase. In 1968 it was bought by Jaume Olvenda and Montserrat Sorvanell, who had run an eating house in la Bonanova for 10 years.',
  },
  familia: {
    titular: '3 generations',
    texto:
      'Montserrat cooked and Jaume ran the dining room. In 1991 their son Lluís took over and installed the holm-oak grill we still use. Since 2015 the kitchen has been run by his daughter Aina, who trained in the house and in kitchens in San Sebastián and Lyon before coming back.',
  },
  cocina: {
    titular: 'Market, season *and embers*',
    textos: [
      'Aina shops at the Sarrià market every morning, and the menu changes 4 times a year, with each season.',
      'The grill is lit at 11:00h with holm oak from la Segarra and stays lit until the kitchen closes. We cook the meat, much of the fish, the vegetables and even one dessert over it.',
      'On Sunday lunchtime we make rice dishes in iron paellas, as Montserrat used to.',
    ],
  },
  jardin: {
    titular: 'The garden',
    texto:
      'The inner garden is the original one from 1920. It has 6 tables for 24 people and is open from May to October, weather permitting. If you would like to eat outside, please say so in the notes of your booking.',
  },
  salon: {
    titular: 'The private room',
    texto:
      "On the first floor, the house's old library is now a room for groups of 9 to 18: birthdays, company lunches or christenings. We put together a set menu with you. To book it, please write to us from the Contact page.",
    boton: 'Write to us',
  },
}

export const textosNosotros: Record<Idioma, TextosNosotros> = { es, ca, en }
