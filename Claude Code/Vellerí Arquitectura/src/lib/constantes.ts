/**
 * Listas cerradas compartidas por las collections y la interfaz.
 * (Aquí y no en content.config.ts para poder importarlas desde cualquier sitio,
 * incluidos scripts de cliente.)
 */

/** Categorías de proyecto, en el orden del filtro (CONTENIDO §5). Etiquetas: t(`categoria.${c}`) */
export const categorias = ['vivienda', 'rehabilitacion', 'interiorismo', 'equipamiento', 'hosteleria'] as const;
export type Categoria = (typeof categorias)[number];

/** Departamentos del equipo, en el orden del filtro (CONTENIDO §6). Etiquetas: t(`departamento.${d}`) */
export const departamentos = ['direccion', 'interiorismo', 'direccion-obra'] as const;
export type Departamento = (typeof departamentos)[number];

/**
 * Formatos de imagen de ASSETS.md con su tamaño intrínseco.
 * El componente <Imagen> los usa para width/height y para la proporción del marcador.
 */
export const formatosImagen = {
  portada: { ancho: 2560, alto: 1440 },    // 16:9, portada de ficha y hero
  horizontal: { ancho: 2400, alto: 1600 }, // 3:2
  vertical: { ancho: 1600, alto: 2000 },   // 4:5
  retrato: { ancho: 1200, alto: 1500 },    // 4:5, equipo
  og: { ancho: 1200, alto: 630 },
} as const;
export type FormatoImagen = keyof typeof formatosImagen;
export const nombresFormatos = Object.keys(formatosImagen) as [FormatoImagen, ...FormatoImagen[]];
