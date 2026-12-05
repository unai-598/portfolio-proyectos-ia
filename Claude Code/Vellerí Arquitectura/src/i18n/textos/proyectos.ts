/**
 * Textos de interfaz propios de Proyectos y de las fichas (los compartidos
 * están en src/i18n/ui.ts). Mismas claves en es y en.
 *
 *   const tp = textosProyectos(idioma);
 *   tp('galeria.ampliar', { n: 1, total: 3 })
 */
import type { Idioma } from '../rutas';

const es = {
  // Entradilla de la página (texto final de la sección Proyectos, CONTENIDO §3)
  'pagina.entradilla':
    'Una selección de obras construidas en los últimos veinte años. Cada una empezó con una conversación y terminó con alguien viviendo dentro.',
  'pagina.listado': 'Listado de proyectos',

  'lista.leyenda': 'Índice de proyectos con categoría, ubicación, año y superficie',

  'mapa.etiqueta': 'Mapa de Catalunya con la ubicación aproximada de cada obra',
  'mapa.recuadro': 'Detalle de Barcelona',
  'mapa.barcelona': 'Barcelona',
  'mapa.nota': 'Ubicaciones aproximadas, por municipio o barrio.',
  'mapa.punto': '{nombre}, {anio}',

  'ficha.volver': 'Proyectos',
  'ficha.texto': 'El proyecto',
  'ficha.navegacion': 'Navegación entre proyectos',
  'ficha.datos': 'Datos de la obra',

  'antesDespues.titulo': 'Antes / después',
  'antesDespues.valor': '{n} % de la imagen «antes» visible',

  'galeria.ampliar': 'Ampliar imagen {n} de {total}',
  'galeria.dialogo': 'Galería de {nombre}',
  'galeria.cerrar': 'Cerrar',
  'galeria.anterior': 'Imagen anterior',
  'galeria.siguiente': 'Imagen siguiente',
  'galeria.contador': '{n} / {total}',
} as const;

type ClaveProyectos = keyof typeof es;

const en: Record<ClaveProyectos, string> = {
  'pagina.entradilla':
    'A selection of buildings completed over the last twenty years. Each one started with a conversation and ended with someone living inside.',
  'pagina.listado': 'Project list',

  'lista.leyenda': 'Index of projects with category, location, year and floor area',

  'mapa.etiqueta': 'Map of Catalonia showing the approximate location of each project',
  'mapa.recuadro': 'Barcelona detail',
  'mapa.barcelona': 'Barcelona',
  'mapa.nota': 'Approximate locations, by town or neighbourhood.',
  'mapa.punto': '{nombre}, {anio}',

  'ficha.volver': 'Projects',
  'ficha.texto': 'The project',
  'ficha.navegacion': 'Project navigation',
  'ficha.datos': 'Project details',

  'antesDespues.titulo': 'Before / after',
  'antesDespues.valor': '{n}% of the “before” image showing',

  'galeria.ampliar': 'Enlarge image {n} of {total}',
  'galeria.dialogo': '{nombre} gallery',
  'galeria.cerrar': 'Close',
  'galeria.anterior': 'Previous image',
  'galeria.siguiente': 'Next image',
  'galeria.contador': '{n} / {total}',
};

const textos: Record<Idioma, Record<ClaveProyectos, string>> = { es, en };

export function textosProyectos(idioma: Idioma) {
  return function tp(clave: ClaveProyectos, variables?: Record<string, string | number>): string {
    let texto = textos[idioma][clave] ?? textos.es[clave];
    if (variables) for (const [k, v] of Object.entries(variables)) texto = texto.replaceAll(`{${k}}`, String(v));
    return texto;
  };
}
