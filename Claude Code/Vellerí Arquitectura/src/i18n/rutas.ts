/**
 * Rutas de la web en cada idioma (PRD §4).
 * Español sin prefijo (`/`), inglés con prefijo `/en/`.
 *
 * Uso:
 *   ruta('proyectos', 'en')                  -> '/en/projects'
 *   ruta('ficha', 'es', 'casa-sorrallet')    -> '/proyectos/casa-sorrallet'
 *   rutaEquivalente('/proyectos/casa-sorrallet', 'en') -> '/en/projects/casa-sorrallet'
 */

export const idiomas = ['es', 'en'] as const;
export type Idioma = (typeof idiomas)[number];
export const idiomaPredeterminado: Idioma = 'es';

export const rutas = {
  inicio: { es: '/', en: '/en/' },
  proyectos: { es: '/proyectos', en: '/en/projects' },
  ficha: { es: '/proyectos/[slug]', en: '/en/projects/[slug]' },
  sobre: { es: '/sobre-nosotros', en: '/en/about' },
  equipo: { es: '/equipo', en: '/en/team' },
  premios: { es: '/premios', en: '/en/awards' },
  presupuesto: { es: '/presupuesto', en: '/en/estimate' },
  contacto: { es: '/contacto', en: '/en/contact' },
  avisoLegal: { es: '/aviso-legal', en: '/en/legal-notice' },
  privacidad: { es: '/privacidad', en: '/en/privacy' },
  cookies: { es: '/cookies', en: '/en/cookies' },
} as const satisfies Record<string, Record<Idioma, string>>;

export type ClaveRuta = keyof typeof rutas;

export function esIdioma(valor: unknown): valor is Idioma {
  return typeof valor === 'string' && (idiomas as readonly string[]).includes(valor);
}

/** Devuelve la URL de una página en un idioma. `slug` solo para la ficha de proyecto. */
export function ruta(clave: ClaveRuta, idioma: Idioma, slug?: string): string {
  const plantilla: string = rutas[clave][idioma];
  if (plantilla.includes('[slug]')) {
    if (!slug) throw new Error(`La ruta «${clave}» necesita un slug`);
    return plantilla.replace('[slug]', slug);
  }
  return plantilla;
}

/** Atajo para la ficha de un proyecto. */
export function rutaProyecto(slug: string, idioma: Idioma): string {
  return ruta('ficha', idioma, slug);
}

/** Idioma de una URL o pathname. */
export function idiomaDeRuta(pathname: string): Idioma {
  return /^\/en(\/|$)/.test(pathname) ? 'en' : 'es';
}

function normalizar(pathname: string): string {
  let p = pathname.split(/[?#]/)[0] || '/';
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  if (p.endsWith('/index.html')) p = p.slice(0, -'/index.html'.length) || '/';
  return p === '/en' ? '/en/' : p;
}

/**
 * Identifica qué página es un pathname: clave de ruta y, si es una ficha, el slug.
 * Devuelve null si no coincide con ninguna ruta conocida (p. ej. la 404).
 */
export function identificarRuta(pathname: string): { clave: ClaveRuta; slug?: string } | null {
  const p = normalizar(pathname);
  for (const [clave, porIdioma] of Object.entries(rutas) as [ClaveRuta, Record<Idioma, string>][]) {
    for (const idioma of idiomas) {
      const plantilla = porIdioma[idioma];
      if (plantilla.includes('[slug]')) {
        const [prefijo] = plantilla.split('[slug]');
        if (p.startsWith(prefijo) && p.length > prefijo.length && !p.slice(prefijo.length).includes('/')) {
          return { clave, slug: p.slice(prefijo.length) };
        }
      } else if (p === plantilla || (plantilla.endsWith('/') && p === plantilla.slice(0, -1))) {
        return { clave };
      }
    }
  }
  return null;
}

/**
 * Ruta equivalente de la página actual en otro idioma.
 * Si la página no se reconoce, lleva al inicio del otro idioma.
 */
export function rutaEquivalente(pathname: string, destino: Idioma): string {
  const encontrada = identificarRuta(pathname);
  if (!encontrada) return rutas.inicio[destino];
  return ruta(encontrada.clave, destino, encontrada.slug);
}
