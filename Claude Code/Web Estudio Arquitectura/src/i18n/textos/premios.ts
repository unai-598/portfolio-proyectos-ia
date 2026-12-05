/**
 * Premios y publicaciones (CONTENIDO §10), en español y en inglés.
 * Todos los premios, jurados y medios son inventados.
 * La página Premios muestra todo; Sobre nosotros, los 2 premios más recientes.
 */
import type { Idioma } from '../rutas';

export interface Premio {
  anio: number;
  /** Nombre del premio, sin la categoría (así aparece en Sobre nosotros). */
  premio: string;
  /** Categoría, si la hay («categoría Turismo»). */
  categoria?: string;
  /** Slug del proyecto premiado (enlaza a su ficha). */
  proyecto: string;
  jurado: string;
}

export interface Publicacion {
  anio: number;
  /** Nombre del medio (va en cursiva). */
  medio: string;
  /** Número o sección («nº 47», «especial madera»). */
  detalle: string;
  proyecto: string;
}

interface TextosPremios {
  entradilla: string;
  premiosTitulo: string;
  publicacionesTitulo: string;
  columnas: { anio: string; premio: string; proyecto: string; jurado: string; medio: string };
  juradoPrefijo: string;
  verProyectos: string;
  resumen: { etiqueta: string; verTodos: string };
  premios: Premio[];
  publicaciones: Publicacion[];
}

export const textosPremios: Record<Idioma, TextosPremios> = {
  es: {
    entradilla: 'No trabajamos para ganar premios, pero nos alegra cuando una obra llega a más gente.',
    premiosTitulo: 'Premios',
    publicacionesTitulo: 'Publicaciones',
    columnas: { anio: 'Año', premio: 'Premio', proyecto: 'Proyecto', jurado: 'Lo que dijo el jurado', medio: 'Medio' },
    juradoPrefijo: 'El jurado',
    verProyectos: 'Ver todos los proyectos',
    resumen: { etiqueta: 'Premios y prensa', verTodos: 'Ver todos los premios' },
    premios: [
      {
        anio: 2025,
        premio: "Premi Voltavent d'Arquitectura",
        categoria: 'categoría Turismo',
        proyecto: 'refugi-cabrunell',
        jurado: 'Una ampliación que no compite con la borda: el hotel crece sin que el valle lo note.',
      },
      {
        anio: 2024,
        premio: "Finalista Premi Voltavent d'Arquitectura",
        proyecto: 'casa-sorrallet',
        jurado: 'La casa se adapta a la pendiente en lugar de imponerse a ella.',
      },
      {
        anio: 2023,
        premio: 'Mención Obra Rehabilitada del Año',
        proyecto: 'finca-camprovell',
        jurado: 'Rehabilitar con los vecinos dentro y recuperar las voltas en lugar de sustituirlas.',
      },
      {
        anio: 2021,
        premio: 'Mención Obra Pública Sostenible',
        proyecto: 'escola-bressol-el-moixaret',
        jurado: 'Madera, patio y Passivhaus en un solar donde parecía imposible.',
      },
      {
        anio: 2019,
        premio: 'Mención Obra Rehabilitada del Año',
        proyecto: 'mas-orcasso',
        jurado: 'Lo nuevo se distingue de lo antiguo sin quitarle protagonismo.',
      },
    ],
    publicaciones: [
      { anio: 2024, medio: 'Revista Tolzamar', detalle: 'nº 47', proyecto: 'refugi-cabrunell' },
      { anio: 2023, medio: 'Revista Tolzamar', detalle: 'nº 41', proyecto: 'finca-camprovell' },
      { anio: 2022, medio: 'Revista Garbellosa', detalle: 'dossier «Habitar la pendiente»', proyecto: 'casa-sorrallet' },
      { anio: 2020, medio: 'Cuaderno Ombrenc', detalle: 'especial madera', proyecto: 'escola-bressol-el-moixaret' },
      { anio: 2019, medio: 'Revista Tolzamar', detalle: 'nº 33', proyecto: 'casa-rodalmar' },
    ],
  },

  en: {
    entradilla: 'We don’t work to win awards, but we are glad when a building reaches more people.',
    premiosTitulo: 'Awards',
    publicacionesTitulo: 'Publications',
    columnas: { anio: 'Year', premio: 'Award', proyecto: 'Project', jurado: 'What the jury said', medio: 'Publication' },
    juradoPrefijo: 'The jury',
    verProyectos: 'View all projects',
    resumen: { etiqueta: 'Awards and press', verTodos: 'View all awards' },
    premios: [
      {
        anio: 2025,
        premio: "Premi Voltavent d'Arquitectura",
        categoria: 'Tourism category',
        proyecto: 'refugi-cabrunell',
        jurado: 'An extension that does not compete with the old barn: the hotel grows and the valley hardly notices.',
      },
      {
        anio: 2024,
        premio: "Finalist, Premi Voltavent d'Arquitectura",
        proyecto: 'casa-sorrallet',
        jurado: 'The house works with the slope instead of imposing itself on it.',
      },
      {
        anio: 2023,
        premio: 'Restored Building of the Year mention',
        proyecto: 'finca-camprovell',
        jurado: 'Restoring a building with the residents still living in it, and saving the vaults instead of replacing them.',
      },
      {
        anio: 2021,
        premio: 'Sustainable Public Building mention',
        proyecto: 'escola-bressol-el-moixaret',
        jurado: 'Timber, a courtyard and Passivhaus on a plot where it all seemed impossible.',
      },
      {
        anio: 2019,
        premio: 'Restored Building of the Year mention',
        proyecto: 'mas-orcasso',
        jurado: 'The new parts are easy to tell from the old without upstaging them.',
      },
    ],
    publicaciones: [
      { anio: 2024, medio: 'Revista Tolzamar', detalle: 'no. 47', proyecto: 'refugi-cabrunell' },
      { anio: 2023, medio: 'Revista Tolzamar', detalle: 'no. 41', proyecto: 'finca-camprovell' },
      { anio: 2022, medio: 'Revista Garbellosa', detalle: '“Habitar la pendiente” feature', proyecto: 'casa-sorrallet' },
      { anio: 2020, medio: 'Cuaderno Ombrenc', detalle: 'special issue on timber', proyecto: 'escola-bressol-el-moixaret' },
      { anio: 2019, medio: 'Revista Tolzamar', detalle: 'no. 33', proyecto: 'casa-rodalmar' },
    ],
  },
};
