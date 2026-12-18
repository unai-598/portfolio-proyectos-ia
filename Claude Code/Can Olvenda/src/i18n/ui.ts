// Textos comunes de interfaz, copiados tal cual de CONTENIDO.md (secciones 1, 2 y 10).
// Los textos propios de cada página (Inicio, Nosotros, Carta, Reservas…) los añade
// el subagente de esa página, también desde CONTENIDO.md.
// Convención de marcado: *texto* = cursiva en titulares (se pinta con <TextoRico>).

import type { Idioma, Pagina } from './rutas'

const es = {
  marca: 'Can Olvenda',
  nav: {
    inicio: 'Inicio',
    nosotros: 'Nosotros',
    carta: 'Carta',
    equipo: 'Equipo',
    reservas: 'Reservas',
    contacto: 'Contacto',
  },
  botonReservar: 'Reservar mesa',
  verCarta: 'Ver la carta',
  accesible: {
    abrirMenu: 'Abrir menú',
    cerrarMenu: 'Cerrar menú',
    selectorIdioma: 'Idioma: español',
    saltarContenido: 'Saltar al contenido',
    navPrincipal: 'Menú principal',
    navLegal: 'Enlaces legales',
    fotoPendiente: 'Foto pendiente',
    volverArriba: 'Volver arriba',
  },
  idiomas: { es: 'ES · Español', ca: 'CA · Català', en: 'EN · English' },
  pie: {
    frase: 'Cocina de mercado y brasa de encina en una casa de 1920.',
    rotuloDireccion: 'Dónde estamos',
    rotuloHorario: 'Horario',
    horarioResumido: [
      'Miércoles a sábado: 13:00h–17:00h y 20:00h–00:30h',
      'Domingo: 13:00h–17:00h',
      'Lunes y martes: cerrado',
    ],
    rotuloContacto: 'Contacto',
    legales: { avisoLegal: 'Aviso legal', privacidad: 'Privacidad', cookies: 'Cookies' },
    avisoDemo:
      'Can Olvenda es un restaurante ficticio. Esta web es una demostración: los nombres, datos y fotos son inventados y no se guarda ninguna reserva ni consulta.',
    copyright: '© 2026 Can Olvenda · Demo',
  },
  /** Horario completo por turnos (CONTENIDO.md, sección 1). */
  horario: {
    cerradoDias: 'Lunes y martes',
    cerrado: 'Cerrado',
    comidaTitulo: 'Comida (miércoles a domingo)',
    comida: 'Cocina y comedor abren a las 13:00h. La cocina cierra a las 16:00h y el comedor a las 17:00h.',
    cenaTitulo: 'Cena (miércoles a sábado)',
    cena: 'Cocina y comedor abren a las 20:00h. La cocina cierra a las 23:00h y el comedor a las 00:30h.',
    domingoTitulo: 'Domingo',
    domingo: 'Solo comida',
    nota: 'No hay límite de tiempo por mesa.',
    horasReserva: 'Comida de 13:00h a 15:30h y cena de 20:00h a 22:30h, cada 30 minutos',
  },
  comoLlegar: 'A 5 minutos a pie de la estación de Sarrià (FGC, líneas S1 y S2).',
  seo: {
    inicio: {
      titulo: 'Can Olvenda · Cocina de mercado y brasa en Sarrià',
      descripcion:
        'Restaurante de cocina de mercado y brasa de encina en una casa de 1920 con jardín, en Sarrià-Sant Gervasi. Arroces los domingos.',
    },
    nosotros: {
      titulo: 'Nosotros · Can Olvenda',
      descripcion: 'La casa de 1920, la familia Olvenda desde 1968 y nuestra forma de cocinar con brasa de encina.',
    },
    carta: {
      titulo: 'Carta · Can Olvenda',
      descripcion:
        'Entrantes, arroces, pescados, carnes a la brasa, postres, menús degustación y vinos, con alérgenos y precios.',
    },
    equipo: {
      titulo: 'Equipo · Can Olvenda',
      descripcion: 'Las 5 personas que llevan la cocina y la sala de Can Olvenda.',
    },
    reservas: {
      titulo: 'Reservar mesa · Can Olvenda',
      descripcion: 'Elija día, hora y número de comensales para comer o cenar en Can Olvenda.',
    },
    contacto: {
      titulo: 'Contacto · Can Olvenda',
      descripcion: 'Dirección, horario, teléfono y formulario de consulta de Can Olvenda.',
    },
    // La descripción de las páginas legales está en src/i18n/paginas/legales.ts.
    avisoLegal: { titulo: 'Aviso legal · Can Olvenda', descripcion: '' },
    privacidad: { titulo: 'Privacidad · Can Olvenda', descripcion: '' },
    cookies: { titulo: 'Cookies · Can Olvenda', descripcion: '' },
  } satisfies Record<Pagina, { titulo: string; descripcion: string }>,
  /** Títulos de las páginas legales (CONTENIDO.md, sección 11). */
  legales: { avisoLegal: 'Aviso legal', privacidad: 'Privacidad', cookies: 'Cookies' },
  error404: {
    titulo: 'Esta página no existe',
    texto: 'Puede que la dirección haya cambiado. Desde aquí puede volver al inicio o ver la carta.',
    botonInicio: 'Volver al inicio',
    botonCarta: 'Ver la carta',
  },
  /** Textos alternativos de las fotos (CONTENIDO.md, sección 10). */
  alt: {
    portada: 'Comedor de Can Olvenda con techos altos, mesas vestidas de blanco y luz cálida de tarde',
    historiaFachada: 'Fachada de la casa de 1920 con persianas verdes y una buganvilla',
    historiaComedor: 'Mesa junto a una ventana del comedor, con mantel blanco y copas',
    historiaPlato: 'Plato de canelones gratinados sobre mesa de madera',
    jardinGrande: 'Jardín interior al mediodía con 6 mesas puestas bajo un limonero y 2 magnolios',
    jardinDetalle: 'Copa de vino blanco sobre una mesa a la sombra del limonero',
    galeriaComedor: 'Comedor principal preparado para el servicio de la noche',
    galeriaBrasa: 'Brasa de encina encendida en la cocina, con una parrilla encima',
    galeriaServicio: 'Camarero sirviendo vino en una mesa del comedor',
    galeriaSalon: 'Salón privado en la antigua biblioteca, con una mesa larga para 18 personas',
    galeriaDetalle: 'Detalle de la mesa con servilleta de lino, pan de la casa y aceite',
    galeriaPlato: 'Chuletón recién salido de la brasa, cortado sobre tabla de madera',
    reservasBloque: 'Mesa para 2 junto a la brasa, preparada para la cena',
    nosotrosVestibulo: 'Vestíbulo de la casa con suelo hidráulico y escalera de madera',
    nosotrosMercado: 'Cajas de verduras de temporada en la cocina, recién llegadas del mercado',
    nosotrosArroz: 'Paella de hierro con arroz de montaña sobre la mesa',
    /** Retratos: «{Nombre}, {cargo} de Can Olvenda». */
    retrato: '{nombre}, {cargo} de Can Olvenda',
  },
}

export type Textos = typeof es

const ca: Textos = {
  marca: 'Can Olvenda',
  nav: {
    inicio: 'Inici',
    nosotros: 'Nosaltres',
    carta: 'Carta',
    equipo: 'Equip',
    reservas: 'Reserves',
    contacto: 'Contacte',
  },
  botonReservar: 'Reservar taula',
  verCarta: 'Veure la carta',
  accesible: {
    abrirMenu: 'Obrir el menú',
    cerrarMenu: 'Tancar el menú',
    selectorIdioma: 'Idioma: català',
    saltarContenido: 'Anar al contingut',
    navPrincipal: 'Menú principal',
    navLegal: 'Enllaços legals',
    fotoPendiente: 'Foto pendent',
    volverArriba: 'Tornar a dalt',
  },
  idiomas: { es: 'ES · Español', ca: 'CA · Català', en: 'EN · English' },
  pie: {
    frase: "Cuina de mercat i brasa d'alzina en una casa del 1920.",
    rotuloDireccion: 'On som',
    rotuloHorario: 'Horari',
    horarioResumido: [
      'Dimecres a dissabte: 13:00h–17:00h i 20:00h–00:30h',
      'Diumenge: 13:00h–17:00h',
      'Dilluns i dimarts: tancat',
    ],
    rotuloContacto: 'Contacte',
    legales: { avisoLegal: 'Avís legal', privacidad: 'Privacitat', cookies: 'Galetes' },
    avisoDemo:
      'Can Olvenda és un restaurant fictici. Aquest web és una demostració: els noms, les dades i les fotos són inventats i no es desa cap reserva ni consulta.',
    copyright: '© 2026 Can Olvenda · Demo',
  },
  horario: {
    cerradoDias: 'Dilluns i dimarts',
    cerrado: 'Tancat',
    comidaTitulo: 'Dinar (dimecres a diumenge)',
    comida: 'La cuina i el menjador obren a les 13:00h. La cuina tanca a les 16:00h i el menjador a les 17:00h.',
    cenaTitulo: 'Sopar (dimecres a dissabte)',
    cena: 'La cuina i el menjador obren a les 20:00h. La cuina tanca a les 23:00h i el menjador a les 00:30h.',
    domingoTitulo: 'Diumenge',
    domingo: 'Només dinar',
    nota: 'No hi ha límit de temps per taula.',
    horasReserva: 'Dinar de 13:00h a 15:30h i sopar de 20:00h a 22:30h, cada 30 minuts',
  },
  comoLlegar: "A 5 minuts a peu de l'estació de Sarrià (FGC, línies S1 i S2).",
  seo: {
    inicio: {
      titulo: 'Can Olvenda · Cuina de mercat i brasa a Sarrià',
      descripcion:
        "Restaurant de cuina de mercat i brasa d'alzina en una casa del 1920 amb jardí, a Sarrià-Sant Gervasi. Arrossos els diumenges.",
    },
    nosotros: {
      titulo: 'Nosaltres · Can Olvenda',
      descripcion: "La casa del 1920, la família Olvenda des del 1968 i la nostra manera de cuinar amb brasa d'alzina.",
    },
    carta: {
      titulo: 'Carta · Can Olvenda',
      descripcion:
        'Entrants, arrossos, peixos, carns a la brasa, postres, menús de degustació i vins, amb al·lèrgens i preus.',
    },
    equipo: {
      titulo: 'Equip · Can Olvenda',
      descripcion: 'Les 5 persones que porten la cuina i la sala de Can Olvenda.',
    },
    reservas: {
      titulo: 'Reservar taula · Can Olvenda',
      descripcion: 'Triï dia, hora i nombre de comensals per dinar o sopar a Can Olvenda.',
    },
    contacto: {
      titulo: 'Contacte · Can Olvenda',
      descripcion: 'Adreça, horari, telèfon i formulari de consulta de Can Olvenda.',
    },
    avisoLegal: { titulo: 'Avís legal · Can Olvenda', descripcion: '' },
    privacidad: { titulo: 'Privacitat · Can Olvenda', descripcion: '' },
    cookies: { titulo: 'Galetes · Can Olvenda', descripcion: '' },
  },
  legales: { avisoLegal: 'Avís legal', privacidad: 'Privacitat', cookies: 'Galetes' },
  error404: {
    titulo: 'Aquesta pàgina no existeix',
    texto: "Pot ser que l'adreça hagi canviat. Des d'aquí pot tornar a l'inici o veure la carta.",
    botonInicio: "Tornar a l'inici",
    botonCarta: 'Veure la carta',
  },
  alt: {
    portada: 'Menjador de Can Olvenda amb sostres alts, taules parades de blanc i llum càlida de tarda',
    historiaFachada: 'Façana de la casa del 1920 amb persianes verdes i una buguenvíl·lea',
    historiaComedor: 'Taula al costat d\'una finestra del menjador, amb estovalles blanques i copes',
    historiaPlato: 'Plat de canelons gratinats sobre una taula de fusta',
    jardinGrande: 'Jardí interior al migdia amb 6 taules parades sota un llimoner i 2 magnòlies',
    jardinDetalle: "Copa de vi blanc sobre una taula a l'ombra del llimoner",
    galeriaComedor: 'Menjador principal preparat per al servei del vespre',
    galeriaBrasa: "Brasa d'alzina encesa a la cuina, amb una graella a sobre",
    galeriaServicio: 'Cambrer servint vi en una taula del menjador',
    galeriaSalon: "Saló privat a l'antiga biblioteca, amb una taula llarga per a 18 persones",
    galeriaDetalle: 'Detall de la taula amb tovalló de lli, pa de la casa i oli',
    galeriaPlato: 'Txuletó acabat de sortir de la brasa, tallat sobre una post de fusta',
    reservasBloque: 'Taula per a 2 al costat de la brasa, parada per al sopar',
    nosotrosVestibulo: 'Vestíbul de la casa amb paviment hidràulic i escala de fusta',
    nosotrosMercado: 'Caixes de verdures de temporada a la cuina, acabades d\'arribar del mercat',
    nosotrosArroz: 'Paella de ferro amb arròs de muntanya sobre la taula',
    retrato: '{nombre}, {cargo} de Can Olvenda',
  },
}

const en: Textos = {
  marca: 'Can Olvenda',
  nav: {
    inicio: 'Home',
    nosotros: 'About us',
    carta: 'Menu',
    equipo: 'Our team',
    reservas: 'Reservations',
    contacto: 'Contact',
  },
  botonReservar: 'Book a table',
  verCarta: 'See the menu',
  accesible: {
    abrirMenu: 'Open menu',
    cerrarMenu: 'Close menu',
    selectorIdioma: 'Language: English',
    saltarContenido: 'Skip to content',
    navPrincipal: 'Main menu',
    navLegal: 'Legal links',
    fotoPendiente: 'Photo pending',
    volverArriba: 'Back to top',
  },
  idiomas: { es: 'ES · Español', ca: 'CA · Català', en: 'EN · English' },
  pie: {
    frase: 'Market cooking and holm-oak embers in a house built in 1920.',
    rotuloDireccion: 'Find us',
    rotuloHorario: 'Opening hours',
    horarioResumido: [
      'Wednesday to Saturday: 13:00h–17:00h and 20:00h–00:30h',
      'Sunday: 13:00h–17:00h',
      'Monday and Tuesday: closed',
    ],
    rotuloContacto: 'Contact',
    legales: { avisoLegal: 'Legal notice', privacidad: 'Privacy', cookies: 'Cookies' },
    avisoDemo:
      'Can Olvenda is a fictional restaurant. This website is a demo: names, details and photos are invented, and no booking or enquiry is stored.',
    copyright: '© 2026 Can Olvenda · Demo',
  },
  horario: {
    cerradoDias: 'Monday and Tuesday',
    cerrado: 'Closed',
    comidaTitulo: 'Lunch (Wednesday to Sunday)',
    comida: 'Kitchen and dining room open at 13:00h. The kitchen closes at 16:00h and the dining room at 17:00h.',
    cenaTitulo: 'Dinner (Wednesday to Saturday)',
    cena: 'Kitchen and dining room open at 20:00h. The kitchen closes at 23:00h and the dining room at 00:30h.',
    domingoTitulo: 'Sunday',
    domingo: 'Lunch only',
    nota: 'There is no time limit per table.',
    horasReserva: 'Lunch from 13:00h to 15:30h and dinner from 20:00h to 22:30h, every 30 minutes',
  },
  comoLlegar: 'A 5-minute walk from Sarrià station (FGC, lines S1 and S2).',
  seo: {
    inicio: {
      titulo: 'Can Olvenda · Market cooking and embers in Sarrià',
      descripcion:
        'Market cooking and holm-oak grill in a 1920 house with a garden, in Sarrià-Sant Gervasi. Rice dishes on Sundays.',
    },
    nosotros: {
      titulo: 'About us · Can Olvenda',
      descripcion: 'The 1920 house, the Olvenda family since 1968 and how we cook over holm-oak embers.',
    },
    carta: {
      titulo: 'Menu · Can Olvenda',
      descripcion: 'Starters, rice dishes, fish, grilled meats, desserts, tasting menus and wines, with allergens and prices.',
    },
    equipo: {
      titulo: 'Our team · Can Olvenda',
      descripcion: 'The 5 people behind the kitchen and dining room at Can Olvenda.',
    },
    reservas: {
      titulo: 'Book a table · Can Olvenda',
      descripcion: 'Choose the day, time and number of guests for lunch or dinner at Can Olvenda.',
    },
    contacto: {
      titulo: 'Contact · Can Olvenda',
      descripcion: 'Address, opening hours, phone and enquiry form for Can Olvenda.',
    },
    avisoLegal: { titulo: 'Legal notice · Can Olvenda', descripcion: '' },
    privacidad: { titulo: 'Privacy · Can Olvenda', descripcion: '' },
    cookies: { titulo: 'Cookies · Can Olvenda', descripcion: '' },
  },
  legales: { avisoLegal: 'Legal notice', privacidad: 'Privacy', cookies: 'Cookies' },
  error404: {
    titulo: 'This page does not exist',
    texto: 'The address may have changed. From here you can return to the home page or see the menu.',
    botonInicio: 'Back to home',
    botonCarta: 'See the menu',
  },
  alt: {
    portada: "Can Olvenda's dining room with high ceilings, white-laid tables and warm afternoon light",
    historiaFachada: "The 1920 house's façade with green shutters and a bougainvillea",
    historiaComedor: 'Table by a dining-room window, with a white tablecloth and glasses',
    historiaPlato: 'Plate of gratinated cannelloni on a wooden table',
    jardinGrande: 'Inner garden at midday with 6 laid tables under a lemon tree and 2 magnolias',
    jardinDetalle: 'Glass of white wine on a table in the shade of the lemon tree',
    galeriaComedor: 'Main dining room set for evening service',
    galeriaBrasa: 'Holm-oak embers glowing in the kitchen, with a grill on top',
    galeriaServicio: 'Waiter pouring wine at a table in the dining room',
    galeriaSalon: 'Private room in the old library, with a long table for 18',
    galeriaDetalle: 'Table detail with a linen napkin, house bread and olive oil',
    galeriaPlato: 'Rib steak fresh off the grill, carved on a wooden board',
    reservasBloque: 'Table for 2 by the grill, set for dinner',
    nosotrosVestibulo: "The house's hall with hydraulic tiles and a wooden staircase",
    nosotrosMercado: 'Crates of seasonal vegetables in the kitchen, just in from the market',
    nosotrosArroz: 'Iron paella with mountain rice on the table',
    retrato: '{nombre}, {cargo} at Can Olvenda',
  },
}

export const ui: Record<Idioma, Textos> = { es, ca, en }

/** Textos comunes del idioma. Uso: `const t = textos(lang); t.nav.carta`. */
export function textos(idioma: Idioma): Textos {
  return ui[idioma]
}

/** Sustituye marcadores {clave} de un texto: `rellenar(t.alt.retrato, { nombre, cargo })`. */
export function rellenar(texto: string, valores: Record<string, string | number>): string {
  return texto.replace(/\{(\w+)\}/g, (m, k: string) => (k in valores ? String(valores[k]) : m))
}
