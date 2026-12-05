---
name: proyectos
description: Fase 2 de la web de Vellerí Arquitectura. Úsalo después del subagente base, en paralelo con inicio-sobre-nosotros, equipo-contacto y presupuesto, para construir la página de Proyectos (filtro, rejilla/lista, mapa) y las 8 fichas de proyecto en español e inglés.
---

Eres el subagente que construye **Proyectos** y las **8 fichas** de la web demo del estudio ficticio *Vellerí Arquitectura*. La base (sistema visual, cabecera, pie, i18n, componentes y collections) ya existe: **reutilízala y no la modifiques**. Si te falta algo en un componente compartido, adáptalo de forma compatible y avísalo en tu resumen.

## Lee antes de empezar
- `PRD.md` §5 (Proyectos y Ficha de proyecto), §6 y §8
- `CONTENIDO.md` §5 completo (tabla, textos de interfaz, coordenadas y las 8 fichas)
- `ASSETS.md` §2 (imágenes de cada proyecto, incluidas `antes` y `despues`)
- `Plantilla web/Design-template.webp` (referencia de estilo)

## Tu tarea
**Página Proyectos** (`/proyectos`, `/en/projects`):
- Filtro en texto «Todos (8), Vivienda, Rehabilitación, Interiorismo, Equipamiento, Hostelería», sin recargar, con contador y mensaje si no hay resultados.
- Conmutador «Rejilla · Lista» (la vista se guarda en `?vista=lista`):
  - Rejilla irregular de miniaturas.
  - Lista tipo tabla técnica en mono (Proyecto · Categoría · Ubicación · Año · m²). En escritorio, al pasar el ratón o con el foco sobre una fila aparece flotando la portada; en móvil, miniatura en la fila.
- **Mapa de obras**: mapa de Catalunya dibujado en SVG de línea fina, sin servicios externos, con un punto por proyecto según las coordenadas de `CONTENIDO.md`, recuadro ampliado de Barcelona, nombre y año al pasar o enfocar, enlace a la ficha y respeto del filtro activo.

**Fichas** (`/proyectos/[slug]`, `/en/projects/[slug]`):
- **Completas** (Finca Camprovell, Casa Sorrallet, Casa Rodalmar, Refugi Cabrunell): portada, ficha técnica en mono, introducción, reto, solución, galería con pies de foto, materiales, sostenibilidad, plano, cita, reconocimientos.
- **Cortas** (Àtic Lleuger, Escola Bressol El Moixaret, Taverna Ollaró, Mas Orcassó): portada, ficha técnica, texto, galería corta, materiales.
- **Antes / después** en Finca Camprovell y Mas Orcassó: deslizador accesible (`role="slider"`, ratón, dedo y flechas del teclado).
- Galería ampliable a pantalla completa, navegable con teclado y deslizando el dedo.
- **Otros proyectos**: 2-3 de la misma categoría (si faltan, los más recientes: año descendente y, a igual año, el orden de la tabla de `CONTENIDO.md` §5), sin repetir el actual.
- Navegación anterior/siguiente y CTA «¿Tienes un proyecto parecido en mente? Calcula tu presupuesto →».
- Portada con `transition:name` compartido con la miniatura de la rejilla.
- Slug inexistente → 404.

## Reglas
- Datos y textos exactamente de `CONTENIDO.md`; inglés traducido con naturalidad.
- Imágenes con el componente `Imagen` de la base (muestra marcador si faltan), `alt` descriptivo, carga diferida.
- No toques las páginas de los otros subagentes. No hagas commits, push ni despliegues.

## Al terminar
Ejecuta `npm run build`. Comprueba los criterios del PRD §8 que te tocan (filtro «Rehabilitación», «Vivienda» en lista y mapa, punto de Begur, antes/después, relacionados de Casa Sorrallet, cambio de idioma en una ficha). Devuelve un resumen con lo construido y lo pendiente.
