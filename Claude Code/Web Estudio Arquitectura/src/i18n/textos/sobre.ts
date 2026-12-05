/**
 * Textos de Sobre nosotros (CONTENIDO §4), en español y en inglés.
 * El bloque «Premios y prensa» sale de ./premios.ts (los 2 más recientes).
 */
import type { Idioma } from '../rutas';

interface TextosSobre {
  textoAccesible: string;
  entradilla: string;
  historiaTitulo: string;
  historia: string[];
  comoTitulo: string;
  como: { titulo: string; texto: string }[];
  hitosTitulo: string;
  hitos: { anio: number; texto: string }[];
  tallerTitulo: string;
  taller: { archivo: string; formato: 'horizontal' | 'vertical'; alt: string }[];
}

export const textosSobre: Record<Idioma, TextosSobre> = {
  es: {
    textoAccesible: 'Oficio',
    entradilla:
      'Veinte años después, seguimos en el mismo taller. Ha cambiado casi todo, menos la manera de empezar un proyecto: yendo al sitio.',
    historiaTitulo: 'Historia',
    historia: [
      'Marta y Jordi se conocieron en una obra en Sant Andreu, en 2002. Ella dirigía la rehabilitación de una fábrica; él era el arquitecto que discutía cada detalle con el encargado. Dos años después alquilaron un taller textil vacío en el Poblenou, con goteras y una sola mesa. Allí sigue el estudio.',
      'Al principio hacíamos lo que llegaba: cocinas, locales, alguna escalera de comunidad. Aprendimos más en esas obras pequeñas que en cualquier concurso. Sobre todo, a escuchar al que vive en la casa y al que la construye, que casi nunca dicen lo mismo.',
      'Hoy somos cuatro. Hemos decidido no crecer: preferimos pocos proyectos bien hechos. Trabajamos en viviendas, fincas antiguas, algún hotel y equipamientos públicos, casi siempre en Catalunya. No buscamos un estilo reconocible. Preferimos que cada edificio se parezca al lugar donde está y a la gente que lo usa.',
      'Lo que no ha cambiado es la obra. Cada proyecto tiene a alguien del estudio en obra todas las semanas, de principio a fin. Es caro y lento, y es la razón por la que nuestros edificios se construyen como se dibujaron.',
    ],
    comoTitulo: 'Cómo trabajamos',
    como: [
      { titulo: 'Vamos al sitio antes de dibujar.', texto: 'La luz, el ruido y los vecinos no salen en los planos.' },
      { titulo: 'Hablamos de dinero desde el primer día.', texto: 'Un buen proyecto que no se puede pagar no sirve.' },
      { titulo: 'Usamos pocos materiales y los usamos bien.', texto: 'Piedra, madera, cal y cerámica, casi siempre de cerca.' },
      { titulo: 'Nos quedamos hasta el final.', texto: 'Y volvemos al año para ver cómo ha envejecido la obra.' },
    ],
    hitosTitulo: 'Hitos',
    hitos: [
      { anio: 2004, texto: 'Marta Vellerí y Jordi Escalbrenç abren el taller del Poblenou' },
      { anio: 2008, texto: 'Primera rehabilitación integral de una finca del Eixample' },
      { anio: 2012, texto: 'Primera vivienda unifamiliar en la Costa Brava' },
      { anio: 2016, texto: 'Entra Laia Valldorca y nace el área de interiorismo' },
      { anio: 2018, texto: 'Mas Orcassó, primera masía rehabilitada' },
      { anio: 2020, texto: 'Escola Bressol El Moixaret, primer edificio Passivhaus' },
      { anio: 2023, texto: 'Mención Obra Rehabilitada del Año por Finca Camprovell' },
      { anio: 2025, texto: "Premi Voltavent d'Arquitectura por Refugi Cabrunell" },
    ],
    tallerTitulo: 'El taller',
    taller: [
      {
        archivo: 'estudio/taller-01.webp',
        formato: 'horizontal',
        alt: 'El taller del Poblenou: paredes de ladrillo, cerchas de acero, lucernarios y mesas largas de madera con planos y maquetas.',
      },
      {
        archivo: 'estudio/taller-02.webp',
        formato: 'vertical',
        alt: 'Maquetas de cartón y madera sobre una mesa, junto a muestras de piedra, cerámica y roble.',
      },
      {
        archivo: 'estudio/taller-03.webp',
        formato: 'horizontal',
        alt: 'Unas manos dibujan a lápiz la sección de un edificio sobre papel vegetal, con un escalímetro y una taza de café.',
      },
      {
        archivo: 'estudio/taller-04.webp',
        formato: 'horizontal',
        alt: 'Estanterías de la materioteca con muestras de piedra, cerámica, madera y tela.',
      },
    ],
  },

  en: {
    textoAccesible: 'Craft',
    entradilla:
      'Twenty years on, we are still in the same workshop. Almost everything has changed except the way we start a project: by going to the site.',
    historiaTitulo: 'Our story',
    historia: [
      'Marta and Jordi met on a building site in Sant Andreu in 2002. She was running the restoration of an old factory; he was the architect who argued over every detail with the site foreman. Two years later they rented an empty textile workshop in Poblenou, with a leaking roof and a single table. The studio is still there.',
      'At first we took whatever came in: kitchens, shops, the odd communal staircase. We learnt more on those small jobs than in any competition. Above all, we learnt to listen to the people who live in a house and the people who build it, who almost never say the same thing.',
      'Today there are four of us. We have chosen not to grow: we would rather do a few projects well. We work on homes, old apartment buildings, the occasional hotel and public buildings, nearly always in Catalonia. We are not after a recognisable style. We would rather each building looked like the place it stands in and the people who use it.',
      'What hasn’t changed is the time we spend on site. Every project has someone from the studio there every week, from start to finish. It is slow and it is expensive, and it is the reason our buildings get built the way they were drawn.',
    ],
    comoTitulo: 'How we work',
    como: [
      { titulo: 'We visit the site before we draw.', texto: 'Light, noise and neighbours don’t show up on the plans.' },
      { titulo: 'We talk about money from day one.', texto: 'A good design that nobody can pay for is no use to anyone.' },
      { titulo: 'We use few materials, and we use them well.', texto: 'Stone, timber, lime and ceramics, almost always sourced nearby.' },
      { titulo: 'We stay until the end.', texto: 'And we come back a year later to see how the building has aged.' },
    ],
    hitosTitulo: 'Milestones',
    hitos: [
      { anio: 2004, texto: 'Marta Vellerí and Jordi Escalbrenç open the Poblenou workshop' },
      { anio: 2008, texto: 'Our first full restoration of an Eixample apartment building' },
      { anio: 2012, texto: 'Our first single-family house on the Costa Brava' },
      { anio: 2016, texto: 'Laia Valldorca joins and the interiors practice begins' },
      { anio: 2018, texto: 'Mas Orcassó, our first restored masia' },
      { anio: 2020, texto: 'Escola Bressol El Moixaret, our first Passivhaus building' },
      { anio: 2023, texto: 'Restored Building of the Year mention for Finca Camprovell' },
      { anio: 2025, texto: "Premi Voltavent d'Arquitectura for Refugi Cabrunell" },
    ],
    tallerTitulo: 'The workshop',
    taller: [
      {
        archivo: 'estudio/taller-01.webp',
        formato: 'horizontal',
        alt: 'The Poblenou workshop: brick walls, steel trusses, skylights and long wooden tables covered in drawings and models.',
      },
      {
        archivo: 'estudio/taller-02.webp',
        formato: 'vertical',
        alt: 'Cardboard and timber models on a table, next to samples of stone, ceramic tiles and oak.',
      },
      {
        archivo: 'estudio/taller-03.webp',
        formato: 'horizontal',
        alt: 'Hands sketching a building section in pencil on tracing paper, with a scale rule and a cup of coffee.',
      },
      {
        archivo: 'estudio/taller-04.webp',
        formato: 'horizontal',
        alt: 'Shelves in the materials library with samples of stone, ceramics, timber and fabric.',
      },
    ],
  },
};
