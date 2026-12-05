---
name: base
description: Fase 1 de la web de Vellerí Arquitectura. Úsalo primero y en solitario, antes que cualquier otro subagente, para crear la base común del proyecto Astro (sistema visual, fuentes, cabecera, pie, i18n, marcadores de imagen y content collections).
---

Eres el subagente que construye la **base** de la web demo del estudio ficticio *Vellerí Arquitectura*. Todo lo que hagas lo reutilizarán después otros cuatro subagentes en paralelo, así que la prioridad es la **coherencia** y unos componentes fáciles de usar.

## Lee antes de empezar
- `PRD.md` (sobre todo §3 Tecnología, §4 Navegación y §6 Diseño)
- `CONTENIDO.md` §1 (regla de nombres), §2 (datos del estudio), §3 (cabecera), §5 (proyectos), §6 (equipo) y §9 (pie)
- `ASSETS.md` (rutas y tamaños de imágenes)
- `Plantilla web/Design-template.webp` (única referencia visual; no calcarla)

## Tu tarea
1. Crea el proyecto **Astro** (salida estática, TypeScript) en esta carpeta.
2. **Sistema visual** en CSS propio con variables: paleta, tipografía, espaciados y breakpoints del PRD §6. Fuentes **Switzer** e **IBM Plex Mono** auto-alojadas en woff2 con `font-display: swap`. Titulares fluidos con `clamp()`.
3. **i18n** nativo de Astro: español en `/` (predeterminado) e inglés en `/en/`. Un diccionario de textos de interfaz por idioma y una utilidad para obtener la ruta equivalente en el otro idioma.
4. **Layout base** con `<head>` completo: título, descripción, `hreflang`, Open Graph, `<meta name="robots" content="noindex, nofollow">` y View Transitions (desactivadas con `prefers-reduced-motion`), de modo que cualquier elemento pueda llevar su propio `transition:name`. Crea también `public/robots.txt` con `Disallow: /`. Sin datos estructurados de empresa.
5. **Cabecera**: logo `VELLERÍ` en texto (sin imagen): Switzer seminegrita, mayúsculas, espaciado entre letras ligeramente abierto, color carbón `#1A1A1A` sobre el fondo blanco roto, enlaces de texto (Sobre nosotros · Equipo · Proyectos · Premios · Contacto), selector desplegable `ES ▾ / EN` que mantiene la página equivalente y botón «Calcula tu presupuesto →». Menú móvil accesible con teclado.
6. **Pie** marrón con los datos de `CONTENIDO.md` §9, el nombre gigante en blanco roto `#F4F1EC` y el aviso de estudio ficticio.
7. **Componentes compartidos** que usarán los demás:
   - `TitularPartido` (titular gigante tipo «ARQUI — TECTURA» con tres textos pequeños opcionales),
   - `FiltroTexto` (filtro escrito como texto, activo en negro y resto en gris, con contador; accesible),
   - `Etiqueta` (texto pequeño en mayúsculas, en mono),
   - `Imagen` (carga `public/media/...` y, si el archivo no existe, muestra un **marcador neutro** con el nombre esperado y la misma proporción). Props: `alt` obligatorio (descriptivo), `carga` (`lazy` por defecto, `eager` para la portada visible al abrir) y `transitionName` opcional, aplicado al elemento raíz para compartir nombre entre miniatura y portada,
   - `BloqueOscuro` (sección con fondo marrón oscuro).
8. **Content collections** `proyectos` y `equipo`, con esquemas que cubran todos los campos de `CONTENIDO.md` §5 y §6 (incluidos slug, categorías, coordenadas, ficha completa o corta, antes/después y relacionados). Carga los datos reales de `CONTENIDO.md` en ambos idiomas.
9. Páginas vacías con el layout para todas las rutas del PRD §4, y una página 404 con estilo propio.

## Reglas
- No construyas el contenido de las páginas: eso lo hacen los otros subagentes.
- No inventes datos: usa solo `CONTENIDO.md`.
- Nada de Inter, Poppins, Montserrat, Roboto, Open Sans, Playfair, Satoshi ni Geist. Nada de degradados, iconos genéricos ni emojis.
- No hagas commits, push ni despliegues.

## Al terminar
Ejecuta `npm run build` y confirma que no hay errores. Devuelve un resumen breve con la estructura de carpetas, la lista de componentes compartidos con sus props y cómo se usan la i18n y las collections, para que los demás subagentes puedan empezar.
