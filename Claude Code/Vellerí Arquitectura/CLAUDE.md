# Vellerí Arquitectura — web demo

Web de un estudio de arquitectura **ficticio**, hecha como pieza de portfolio. Sigue solo las instrucciones de esta carpeta y no las de otras carpetas del repositorio.

**Fuentes de verdad:** `PRD.md` (requisitos; criterios de aceptación en §8), `CONTENIDO.md` (todos los textos, se usan tal cual), `ASSETS.md` (rutas de imagen) y `Plantilla web/Design-template.webp` (referencia visual, sin calcarla).

## Stack y comandos
- Astro con salida estática, TypeScript, i18n nativo (`/` ES, `/en/` EN) y content collections para proyectos y equipo. CSS propio con variables, sin frameworks de UI.
- `npm run dev` · `npm run build` · `npm test` (tests del cálculo del presupuesto). *Confirmar cuando exista `package.json`.*

## Reglas innegociables
- Solo los 5 colores de PRD §6 y dos fuentes: Switzer e IBM Plex Mono, auto-alojadas.
- Nada que delate IA o plantilla: degradados, iconos genéricos, emojis ni frases vacías.
- Solo nombres inventados (`CONTENIDO.md` §1). El pie avisa de que el estudio es ficticio.
- `noindex, nofollow` en todas las páginas, `robots.txt` con `Disallow: /` y sin JSON-LD de empresa.
- Ninguna petición de red ni servicio externo: los formularios y el presupuesto funcionan en local.
- Imágenes en `public/media/` con las rutas exactas de `ASSETS.md`. Si falta una, se muestra un marcador.
- Todo traducido a ES y EN. Al cambiar de idioma se mantiene la página equivalente.
- Accesibilidad AA, navegación por teclado, `prefers-reduced-motion` y sin scroll horizontal a 375 px.
- Sin commits, push ni despliegue en Vercel sin autorización expresa.

## Cambios posteriores al PRD (estado real del código)
**Obligatorio (decisión del usuario, 3-12-2026):** cada cambio que se haga en la web (código, textos, imágenes o configuración) se anota en esta lista en el mismo turno. La nota dice qué cambia, quién lo decidió y cuándo, y en qué archivos.

- La referencia visual se ha movido a `Plantilla web/Design-template.webp`; las rutas de PRD, CONTENIDO, CLAUDE.md y los subagentes ya apuntan ahí.
- Mas Orcassó lleva en su ficha la «Mención Obra Rehabilitada del Año 2019» (decisión del usuario, 3-12-2026), para que §5.8 coincida con la lista de Premios de §10. Añadida en `CONTENIDO.md` §5.8 y en `src/content/proyectos/mas-orcasso.json`.
- **SEO de Lighthouse por debajo de 90 (66-69), aceptado por el usuario (3-12-2026).** La única auditoría que falla es `is-crawlable`, por el `noindex` y el `Disallow: /` que exige el propio PRD. Se mantiene el `noindex`; es una excepción documentada al criterio de Build de PRD §8.
- **Imagen Open Graph en JPG.** `og:image` apunta a `public/media/og/og-image.jpg`, copia hecha con sharp de `og/og-image.webp`, porque LinkedIn no siempre muestra WebP. Si se regenera el webp, rehacer el jpg.
- **Dominio confirmado:** `https://velleri-arquitectura.vercel.app` (`astro.config.mjs`, sobrescribible con `SITE_URL`).
- **Variantes responsivas.** `public/media/` incluye copias `-480w`, `-960w` y `-1600w` hechas en local con sharp; `Imagen.astro` las añade solas al `srcset`. Si se regenera una imagen, hay que rehacer o borrar sus variantes.
- **Ruta de Sobre nosotros:** `/sobre-nosotros` (el PRD no la fijaba).
- **Comparador antes/después: «Antes» a la izquierda y «Después» a la derecha** (decisión del usuario, 3-12-2026). Cambian de lado las etiquetas y las imágenes (`src/components/proyectos/AntesDespues.astro`). El valor del deslizador indica ahora el porcentaje visible de la imagen «antes» (`src/i18n/textos/proyectos.ts`).
- **README: aclarado el recuento de imágenes** (decisión del usuario, 5-12-2026). «42 imágenes generadas» pasa a «42 imágenes finales … con un tope de 66 generaciones para cubrir los reintentos», porque las generaciones fueron más que las imágenes finales. Cambiado en `README.md`.
- **README: enlace al subagente de revisión** (decisión del usuario, 5-12-2026). En «Cómo se hizo con Claude Code», el paso 4 enlaza ahora a `.claude/agents/quality-review.md`. Cambiado en `README.md`.
- **Carpeta renombrada a `Claude Code/Vellerí Arquitectura/`** (antes `Web Estudio Arquitectura`; decisión del usuario, 5-12-2026). Actualizadas las rutas en `PRD.md` y el enlace del `README.md` raíz del repositorio.
- **Publicada en Vercel** (decisión del usuario, 5-12-2026) en `https://velleri-arquitectura.vercel.app`, importando el repo con Root Directory `Claude Code/Vellerí Arquitectura`. Comprobado en producción: `noindex, nofollow`, `robots.txt` con `Disallow: /` y `og:url`/`og:image` absolutas. Añadido «Probar la demo» en el `README.md` raíz.
- **CTA de las fichas: «¿Tienes un proyecto parecido en mente?»** en lugar de «¿Tienes un proyecto parecido?» (decisión del usuario, 3-12-2026). En inglés: «Have a similar project in mind?». Cambiado en `src/i18n/ui.ts` (`ficha.cta.pregunta`), `CONTENIDO.md` §5, `PRD.md` (recorrido principal) y `.claude/agents/proyectos.md`.
