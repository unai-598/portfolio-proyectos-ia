// Datos fijos del caso (CONTENIDO.md, apartado 1) y del autor. Todo el negocio es inventado.

/** Lo que se ve mientras falta un dato del .env (PRD, apartado 3: «Mientras falten, se ve [PENDIENTE]»). */
export const PENDIENTE = '[PENDIENTE]'

export const NEGOCIO = {
  nombre: 'Subministraments Rierol',
  queHace: 'Vende material de fontanería y calefacción a fontaneros, instaladores y ferreterías',
  donde: 'Almacén en el Baix Llobregat, cerca de Barcelona (sin dirección)',
  trabajadores: 25,
  oficinaPedidos: ['Montse Pujalvet', 'Xavier Fontcalvet'],
  horario: 'De lunes a viernes, de 7:30h a 15:30h',
} as const

/**
 * Autor del portfolio (persona real). Solo en `.env` (fuera de git) y en las variables de Vercel.
 * Se lee al preparar la web (build), nunca en el navegador.
 */
const leer = (clave: 'AUTOR_NOMBRE' | 'AUTOR_CORREO') =>
  (import.meta.env[clave] ?? process.env[clave] ?? '').trim()

export const AUTOR = {
  nombre: leer('AUTOR_NOMBRE') || PENDIENTE,
  correo: leer('AUTOR_CORREO') || PENDIENTE,
  /** true si falta el correo: el botón de contacto no debe abrir un mailto vacío. */
  faltaCorreo: !leer('AUTOR_CORREO'),
}

/** Asunto del correo de contacto (CONTENIDO.md, apartado 10). */
export const ASUNTO_CONTACTO = 'Sobre el caso Subministraments Rierol'

/** mailto con la dirección del autor y el asunto ya escritos; null si falta el correo. */
export const mailtoAutor = (): string | null =>
  AUTOR.faltaCorreo ? null : `mailto:${AUTOR.correo}?subject=${encodeURIComponent(ASUNTO_CONTACTO)}`

/**
 * Carpeta del proyecto en GitHub (pie: «Código y prueba en GitHub»; Resultados: «Ver la carpeta de la prueba»).
 * Sale del remoto del repositorio de portfolio. Comprobar al publicar con la skill publicar-web.
 */
export const GITHUB = {
  proyecto: 'https://github.com/unai-598/portfolio-proyectos-ia/tree/main/Claude%20Code/Subministraments%20Rierol',
  evaluacion:
    'https://github.com/unai-598/portfolio-proyectos-ia/tree/main/Claude%20Code/Subministraments%20Rierol/evaluacion',
} as const

/** Secciones de la página principal, en orden (PRD, apartado 4). El id es el ancla (#resumen…). */
export const SECCIONES = [
  { id: 'resumen', nombre: 'Resumen' },
  { id: 'chequeo', nombre: 'El chequeo' },
  { id: 'herramienta', nombre: 'La herramienta' },
  { id: 'resultados', nombre: 'Resultados' },
  { id: 'contacto', nombre: 'Contacto' },
] as const

export type IdSeccion = (typeof SECCIONES)[number]['id']

/** Rutas de la web (salida estática, trailingSlash: 'always'). */
export const RUTAS = {
  inicio: '/',
  avisoLegal: '/aviso-legal/',
  privacidad: '/privacidad/',
} as const

/**
 * Imagen para compartir el enlace (Open Graph). Se genera con `npm run imagen-og`, sin IA.
 * El Layout solo la pone en <head> si el archivo existe en public/media/.
 */
export const IMAGEN_OG = 'og/subministraments-rierol.png'
