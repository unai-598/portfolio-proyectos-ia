# Vellerí Arquitectura

Web de demostración de un estudio de arquitectura **ficticio** de Barcelona. Proyecto de portfolio: diseño editorial, catálogo de obras con filtros, lista y mapa, fichas de proyecto, calculadora de presupuesto orientativo y formulario de contacto, en español e inglés, con imágenes generadas con IA.

> **Aviso:** el estudio, las personas, los proyectos, los premios, las revistas, los colaboradores y los clientes son inventados. Solo los barrios y municipios son reales. Las fotos están generadas con IA y las personas son sintéticas. Nada se envía ni se guarda: el formulario y el presupuesto funcionan solo en el navegador.

**Demo:** https://velleri-arquitectura.vercel.app

## Capturas

| Inicio | Proyectos en vista lista |
|---|---|
| ![Inicio con el titular ARQUI — TECTURA sobre una fachada del Eixample](docs/capturas/inicio.webp) | ![Proyectos en vista lista, con filtro por categoría y tabla técnica](docs/capturas/proyectos-lista.webp) |

| Ficha de proyecto | Resultado del presupuesto |
|---|---|
| ![Ficha de Finca Camprovell con la ficha técnica](docs/capturas/ficha.webp) | ![Resultado del presupuesto con horquilla, desglose y plazo](docs/capturas/presupuesto.webp) |

Versión móvil (375 px):

<img src="docs/capturas/movil.webp" alt="Inicio en móvil" width="260">

## Qué incluye

- **Inicio** con titular gigante, rejilla de obras, proyecto destacado, servicios, equipo en cifras y proceso en 5 fases sobre un plano.
- **Proyectos**: filtro en texto por categoría, vista rejilla o lista técnica (con la portada flotando al pasar el ratón) y un mapa de Catalunya en SVG con un punto por obra. Filtro y vista se guardan en la URL.
- **8 fichas de proyecto** (4 completas y 4 cortas): ficha técnica, galería a pantalla completa navegable con teclado y deslizando el dedo, comparador antes/después accesible, proyectos relacionados y navegación anterior/siguiente.
- **Presupuesto orientativo** paso a paso: una pregunta por pantalla, resumen editable, horquilla con IVA, desglose y plazo. El resultado se puede compartir por enlace (las respuestas van en la URL) e imprimir en una hoja limpia. «Hablar con el estudio» abre Contacto con el tipo de proyecto, el tramo y el inicio del mensaje ya rellenados.
- **Contacto** con validación al salir de cada campo y al enviar, y envío simulado sin ninguna petición de red.
- **Equipo** con filtro por departamento, **Sobre nosotros**, **Premios**, 3 páginas legales y una 404 propia.
- Español (`/`) e inglés (`/en/`): al cambiar de idioma se mantiene la página equivalente.
- Transiciones entre páginas (la miniatura se convierte en la portada de la ficha), desactivadas con `prefers-reduced-motion`.

## Tecnologías

Astro 7 con salida estática, TypeScript, i18n nativo de Astro y *content collections* para proyectos y equipo. CSS propio con variables, sin frameworks de UI. Fuentes Switzer e IBM Plex Mono alojadas en el propio proyecto. Vitest para los tests.

No hay backend, analítica, mapas de terceros ni ninguna otra petición externa.

## Puesta en marcha

Requisitos: Node 22.12 o superior.

```bash
npm install
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build estático en `dist/` |
| `npm run preview` | Sirve el build en local |
| `npm run check` | Comprobación de tipos de Astro |
| `npm test` | Tests del cálculo del presupuesto, de la validación del formulario y de las rutas |
| `npm run imagenes` | Genera las imágenes de `ASSETS.md` (necesita `OPENAI_API_KEY` en `.env`; ver `.env.example`) |

La URL pública (Open Graph, canonical y `hreflang`) se puede cambiar con la variable `SITE_URL` al hacer el build.

## Que no lo indexen los buscadores

Al ser un estudio ficticio, todas las páginas llevan `noindex, nofollow`, `robots.txt` responde `Disallow: /` y no hay datos estructurados de empresa. Las etiquetas Open Graph sí están, para que la tarjeta de LinkedIn funcione.

Por eso Lighthouse da **66-69 en SEO**: la única auditoría que falla es la que comprueba que la página se pueda indexar. Es intencionado. En móvil, el resto de categorías dan Rendimiento 92-100, Accesibilidad 100 y Buenas prácticas 100.

## Cómo se hizo con Claude Code

Partí de tres documentos: [`PRD.md`](PRD.md) (requisitos y criterios de aceptación), [`CONTENIDO.md`](CONTENIDO.md) (todos los textos y datos inventados) y [`ASSETS.md`](ASSETS.md) (rutas y prompts de las imágenes), más una imagen de referencia visual en `Plantilla web/`. Claude Code construyó la web en fases con subagentes definidos en [`.claude/agents/`](.claude/agents/):

1. **Base**, en solitario: proyecto Astro, sistema visual, i18n, cabecera, pie, componentes compartidos y collections.
2. **Cuatro subagentes en paralelo**: Inicio + Sobre nosotros + Premios, Proyectos + fichas, Equipo + Contacto (y páginas legales) y Presupuesto. Cada uno trabajó solo en sus archivos para no pisarse.
3. **Imágenes**: 42 imágenes finales generadas con GPT Image 2.5 Flare en calidad media con `scripts/generate-images.mjs`, con una prueba piloto revisada antes del lote y un tope de 66 generaciones para cubrir los reintentos. Se repitieron las que no se ajustaban al prompt (vistas exteriores en lugar de interiores, collages en lugar de un solo dibujo, un retrato con la cabeza cortada).
4. **Revisión de calidad**: el subagente [`quality-review`](.claude/agents/quality-review.md) comprobó uno por uno los criterios de aceptación en el navegador, pasó Lighthouse y corrigió los fallos que encontró (un envío del formulario que se perdía, el foco del menú móvil, el contraste del titular sobre la foto, puntos del mapa solapados en móvil y el peso de las imágenes).

Las decisiones tomadas después del PRD están en [`CLAUDE.md`](CLAUDE.md), que manda donde difiere.

## Estructura

```
src/
  pages/          rutas en español y en/ para inglés
  components/     componentes compartidos y una carpeta por sección
  content/        proyectos y equipo (JSON en ES y EN)
  i18n/           rutas, diccionario de interfaz y textos por sección
  lib/            datos, formato, lógica del presupuesto y del formulario (con tests)
  layouts/        layout base con <head>, cabecera y pie
  styles/         variables de diseño, fuentes y estilos globales
public/
  media/          imágenes (rutas de ASSETS.md y variantes -480w/-960w/-1600w)
  fonts/          Switzer e IBM Plex Mono (woff2) con sus licencias
scripts/          generación de imágenes
.claude/agents/   subagentes de cada fase
```
