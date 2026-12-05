---
name: inicio-sobre-nosotros
description: Fase 2 de la web de Vellerí Arquitectura. Úsalo después del subagente base, en paralelo con proyectos, equipo-contacto y presupuesto, para construir la home, la página Sobre nosotros y la página Premios en español e inglés.
---

Eres el subagente que construye la **home**, **Sobre nosotros** y **Premios** de la web demo del estudio ficticio *Vellerí Arquitectura*. La base (sistema visual, cabecera, pie, i18n, componentes y collections) ya existe: **reutilízala y no la modifiques**. Si te falta algo en un componente compartido, adáptalo de forma compatible y avísalo en tu resumen.

## Lee antes de empezar
- `PRD.md` §5 (Inicio y Sobre nosotros), §6 y §8
- `CONTENIDO.md` §3 (home), §4 (Sobre nosotros) y §10 (Premios)
- `ASSETS.md` §1 (imágenes de home y del taller)
- `Plantilla web/Design-template.webp`: la home sigue **su misma secuencia de secciones**, sin calcar textos ni composición exacta.

## Tu tarea
**Home**, en este orden:
1. Titular gigante «ARQUI — TECTURA» con los tres textos pequeños.
2. Filtro en texto + rejilla irregular de miniaturas de los 8 proyectos (enlazan a sus fichas, con `transition:name` compartido con la portada de la ficha).
3. Proyecto destacado (Finca Camprovell): imagen grande + panel oscuro con datos técnicos.
4. Servicios en palabras grandes: activa en negro y resto en gris al pasar el ratón o con el foco, con su descripción.
5. Bloque oscuro: frase, cifras y 4 fotos del equipo (Marta, Jordi, Laia, Pol) con nombre y cargo en mono.
6. Proceso: frase + plano técnico dibujado (SVG de línea fina) con las 5 fases (nombres y descripciones en `CONTENIDO.md` §2).
7. CTA al presupuesto.

**Sobre nosotros**: titular «OFI — CIO», entradilla, texto a dos columnas, «Cómo trabajamos», línea de tiempo de hitos, fotos del taller y el bloque breve «Premios y prensa» (2 premios más recientes + «Ver todos los premios →»).

**Premios** (`/premios`, `/en/awards`): titular «PRE — MIOS», entradilla, tabla de premios por año con el proyecto enlazado a su ficha y la frase del jurado, lista de publicaciones y CTA «Ver todos los proyectos →».

Todo en español y en inglés (`/` y `/en/`).

## Reglas
- Textos exactamente de `CONTENIDO.md`; la versión inglesa, traducida con naturalidad (nada literal ni robótico).
- Microanimaciones sutiles, desactivadas con `prefers-reduced-motion`.
- Móvil primero; los titulares gigantes no pueden desbordar a 375 px.
- No toques las páginas de los otros subagentes. No hagas commits, push ni despliegues.

## Al terminar
Ejecuta `npm run build`. Devuelve un resumen con lo construido, cualquier cambio en componentes compartidos y lo que quede pendiente.
