# Vellerí Arquitectura — Web demo de estudio de arquitectura ficticio

## 1. Rol del asistente

Claude Code construirá una web fácil de recorrer desde el móvil y el ordenador y orientada a la acción principal descrita en este documento: calcular un presupuesto orientativo y contactar con el estudio. Seguirá solo las instrucciones de esta carpeta del proyecto (Web Estudio Arquitectura) y no las de otras carpetas del repositorio. Reutilizará los recursos de esta carpeta cuando sirvan.

**Documentos de esta carpeta que debes leer antes de empezar:**
- `CONTENIDO.md` — todos los textos y datos inventados: estudio, home, Sobre nosotros, 8 fichas de proyecto, equipo, formulario de contacto y lógica del presupuesto. Úsalos tal cual; no inventes otros.
- `ASSETS.md` — lista de imágenes, con rutas, tamaños y prompts. El usuario los generará con una API de IA.
- `Plantilla web/Design-template.webp` — **única referencia visual**.

## 2. Descripción general y visión

- **Negocio y público** — *Vellerí Arquitectura* es un estudio de arquitectura **ficticio** de Barcelona (Poblenou, fundado en 2004, 4 personas). Trabaja en vivienda, rehabilitación, interiorismo, equipamientos y hostelería. La web es una **pieza de portfolio** de proyectos hechos con IA: se publicará en GitHub y Vercel y se compartirá en LinkedIn. Más adelante servirá como caso de ejemplo para una consultoría de IA. Público: empresas y futuros clientes, en su mayoría no técnicos, que llegarán desde LinkedIn en el móvil.
- **Objetivo** — Que quien la vea piense que es la web real de un estudio, hecha por una agencia, y que hace algo útil. El visitante recorre los proyectos, percibe experiencia y oficio, calcula un presupuesto orientativo y contacta. Todo es demo: nada se envía ni se guarda.
- **Lo que haría fracasar la web aunque funcione:**
  1. **Que se note que está hecha con IA o con plantilla.** Nada de degradados, iconos genéricos ni emojis. Nada de frases vacías («transformamos tus sueños», «en el corazón de Barcelona»), de tres adjetivos seguidos ni de titulares grandilocuentes.
  2. **Que aparezcan datos reales.** Sigue la regla de nombres de `CONTENIDO.md` §1: todos los nombres son inventados y solo los barrios y municipios son reales.
  3. **Que alguien crea que el estudio existe.** El pie de todas las páginas indica que es un estudio ficticio y un proyecto de portfolio.

## 3. Tecnología y restricciones

- **Proyecto** — Nuevo, en esta carpeta (`Claude Code/Web Estudio Arquitectura/`).
  - **Astro**, con salida estática y TypeScript.
  - Proyectos y equipo como *content collections*, para que cada ficha genere su página.
  - Componentes reutilizables: cabecera, pie, titular gigante, filtro en texto, rejilla de miniaturas, ficha técnica y marcador de imagen.
  - Sin frameworks de UI pesados. CSS propio con variables de diseño.
- **Idiomas** — Español (predeterminado) e inglés, con el i18n nativo de Astro: rutas `/` para español y `/en/` para inglés.
  - Menú desplegable `ES ▾ / EN` en la cabecera. Al cambiar de idioma se mantiene la página equivalente.
  - Se traduce todo: textos, proyectos, equipo, formularios, presupuesto y mensajes de error. La traducción al inglés parte de `CONTENIDO.md`.
  - Los titulares partidos («ARQUI — TECTURA», etc.) se mantienen igual en ambos idiomas.
- **Servidor y almacenamiento** — No aplica. Los formularios y el presupuesto se validan y calculan en el navegador, sin peticiones de red.
- **Autenticación** — No requerida.
- **Integraciones** — No aplica. Las fuentes van auto-alojadas (woff2). Sin analítica, mapas ni servicios externos.
- **Imágenes** — Se cargan desde `public/media/` con las rutas exactas de `ASSETS.md`. Mientras falte un archivo, se muestra un marcador neutro con el nombre esperado, del mismo tamaño y proporción. Al añadir los archivos, la web debe mostrarlos sin tocar código.

## 4. Recorrido y navegación

- **Páginas**:
  1. Inicio
  2. Proyectos
  3. Ficha de proyecto (`/proyectos/[slug]`, 8 fichas)
  4. Sobre nosotros
  5. Equipo
  6. Premios (`/premios`)
  7. Presupuesto
  8. Contacto
  9. Páginas legales: Aviso legal (`/aviso-legal`), Privacidad (`/privacidad`) y Cookies (`/cookies`). Páginas de texto sencillas con los textos de `CONTENIDO.md` §11, enlazadas desde la última línea del pie. La casilla «Acepto la política de privacidad» del formulario enlaza a `/privacidad`.

  Rutas en inglés: `/en/projects`, `/en/about`, `/en/team`, `/en/awards`, `/en/estimate`, `/en/contact`, `/en/legal-notice`, `/en/privacy`, `/en/cookies`.
- **Cabecera (todas las páginas)** — Logo `VELLERÍ`, enlaces de texto «Sobre nosotros · Equipo · Proyectos · Premios · Contacto» (sin imágenes), selector de idioma y botón destacado «Calcula tu presupuesto →». En móvil, menú desplegable accesible.
- **Recorrido principal** — Inicio → rejilla de proyectos → ficha de proyecto → CTA «¿Tienes un proyecto parecido en mente? Calcula tu presupuesto» → preguntas paso a paso → resultado orientativo → «Hablar con el estudio» → Contacto, con el tipo de proyecto, el presupuesto aproximado y el inicio del mensaje ya rellenados (query params).

## 5. Funcionalidades clave

- **Inicio** — Sigue la **misma secuencia de secciones que `Plantilla web/Design-template.webp`**, con los textos de `CONTENIDO.md` §3:
  1. Cabecera.
  2. Titular gigante «ARQUI — TECTURA» con tres textos pequeños.
  3. Filtro en texto y rejilla irregular de miniaturas.
  4. Proyecto destacado (Finca Camprovell) con panel oscuro de datos.
  5. Servicios en palabras grandes: la activa en negro y el resto en gris, al pasar el ratón o con el foco.
  6. Bloque oscuro con frase, cifras y 4 fotos del equipo.
  7. Proceso con plano técnico y 5 fases.
  8. Pie marrón.

  Imagen `home/hero.webp` a sangre como fondo del titular, con superposición suficiente para que el texto cumpla contraste AA. Sin vídeo.
- **Proyectos** — Filtro escrito como texto: «**Todos (8)**, Vivienda, Rehabilitación, Interiorismo, Equipamiento, Hostelería». La categoría activa va en negro y el resto en gris. Filtra sin recargar y actualiza el contador. Debajo, una rejilla irregular de miniaturas que enlazan a las fichas.
  - **Vista rejilla / lista:** conmutador en texto «Rejilla · Lista». La lista es un índice tipo tabla técnica (nombre · categoría · ubicación · año · m²) en IBM Plex Mono. En escritorio, al pasar el ratón o con el foco sobre una fila, aparece flotando la portada del proyecto; en móvil se muestra una miniatura en la fila. El filtro funciona en ambas vistas y la vista elegida se recuerda en la URL (`?vista=lista`).
  - **Mapa de obras:** debajo del listado, un mapa de Catalunya dibujado en SVG con línea fina (sin Google Maps ni servicios externos), con un punto por proyecto según las coordenadas aproximadas de `CONTENIDO.md` §5. Al pasar o enfocar un punto se ve el nombre y el año; al pulsarlo se abre la ficha. Respeta el filtro activo.
- **Ficha de proyecto** — Datos y textos de `CONTENIDO.md` §5.
  - **Completas:** Finca Camprovell, Casa Sorrallet, Casa Rodalmar y Refugi Cabrunell. Llevan portada, ficha técnica (en IBM Plex Mono), introducción, reto, solución, galería con pies de foto, materiales, sostenibilidad, plano, cita, reconocimientos, navegación anterior/siguiente y CTA.
  - **Cortas:** Àtic Lleuger, Escola Bressol El Moixaret, Taverna Ollaró y Mas Orcassó. Llevan portada, ficha técnica, texto, galería corta, materiales, navegación y CTA.
  - Galería ampliable a pantalla completa, navegable con teclado y deslizando el dedo.
  - **Antes / después** (solo Finca Camprovell y Mas Orcassó): comparador con un deslizador que se arrastra con el ratón, el dedo o las flechas del teclado (control accesible con `role="slider"` y etiqueta). Usa las imágenes `antes` y `despues` de `ASSETS.md`, con los textos de `CONTENIDO.md` §5.
  - **Proyectos relacionados:** al final de cada ficha, 2-3 proyectos de la misma categoría (si no hay suficientes, se completan con los más recientes), sin repetir el actual.
- **Sobre nosotros** — Textos de `CONTENIDO.md` §4: titular, texto a dos columnas, «Cómo trabajamos», línea de tiempo de hitos y fotos del taller. Incluye un bloque breve «Premios y prensa» con los 2 premios más recientes y el enlace «Ver todos los premios →».
- **Premios** — Página propia (`CONTENIDO.md` §10): titular «PRE — MIOS», entradilla, premios por año con el proyecto (enlazado a su ficha) y la frase del jurado, lista de publicaciones y CTA a Proyectos.
- **Equipo** — `CONTENIDO.md` §6. Retratos en rejilla con filtro en texto por departamento, con contador. Nombre y cargo en mono, más una línea personal.
- **Presupuesto** — Lógica completa en `CONTENIDO.md` §8. Debe implementarse en un módulo TypeScript puro y testeable.
  - Una pregunta por pantalla, con barra de progreso y botones Atrás/Siguiente.
  - Pantalla de resumen con «Editar» en cada respuesta.
  - Resultado en bloque oscuro: horquilla con IVA, desglose, plazo en semanas, aviso de no vinculante, «Hablar con el estudio» y «Recalcular».
  - Formato de moneda según el idioma (`146.000 €` / `€146,000`).
  - **Compartir e imprimir:** las respuestas se guardan en la URL (query params) para que el enlace del resultado reproduzca el mismo cálculo al abrirlo. Botones «Copiar enlace» (con confirmación «Enlace copiado») e «Imprimir / Guardar PDF» (`window.print()` con una hoja de estilos de impresión limpia: logo, respuestas, horquilla, desglose, plazo y aviso de no vinculante, sin cabecera ni pie de la web).
  - **Preguntas frecuentes** debajo del asistente (`CONTENIDO.md` §8.1): acordeón accesible (`<details>`/`<summary>` o botones con `aria-expanded`).
- **Formulario de contacto** — Campos, opciones, validación y mensajes de `CONTENIDO.md` §7.
  - Validación al salir de cada campo y al enviar, con el error junto al campo y el foco en el primer error.
  - Envío simulado: confirmación local «Gracias, {nombre}...» con aviso de demo. No se hace ninguna petición de red ni se guarda nada.
- **Estados relevantes**:
  - Pregunta del presupuesto sin responder: «Siguiente» desactivado y mensaje.
  - m² fuera de 20-2.000: error.
  - Filtro sin resultados: «No hay proyectos en esta categoría».
  - Slug de proyecto inexistente: página 404 con estilo propio y enlace a Proyectos.
  - Imagen ausente: marcador neutro.

## 6. Diseño y experiencia de uso

- **Referencia visual** — `Plantilla web/Design-template.webp`. Úsala como referencia del lenguaje visual, **sin calcarla**:
  - **Qué tomar:** fondo claro, tipografía gigante, etiquetas pequeñas en mayúsculas, filtros en texto, rejilla irregular, palabras grandes gris/negro, bloque oscuro con cifras y retratos, plano técnico con fases y pie marrón con el nombre gigante.
  - **Qué no copiar:** ni textos, ni logo, ni la marca «AREA», ni la composición exacta.
  - Las demás páginas se diseñan con el mismo sistema visual.
- **Colores** — Base clara con bloques oscuros cálidos puntuales:
  - `#F4F1EC` blanco roto (fondo)
  - `#D9D2C5` piedra
  - `#1E1813` marrón oscuro (bloques oscuros y pie)
  - `#1A1A1A` carbón (texto)
  - `#B5563A` terracota (acento, con mucha moderación)
- **Tipografía** — Solo dos familias:
  - **Switzer** (Fontshare) para titulares y texto.
  - **IBM Plex Mono** para etiquetas, datos técnicos y nombres o cargos del equipo.
  - **Titulares:** muy grandes, letter-spacing -0.03em a -0.05em, line-height ~0.9-1.0.
  - **Texto:** 16-18 px, con line-height ~1.6.
  - **Etiquetas:** en mayúsculas, pequeñas, letter-spacing ~0.06-0.1em y más grandes en móvil.
  - Prohibidas Inter, Poppins, Montserrat, Roboto, Open Sans, Playfair, Satoshi y Geist.
- **Componentes y pantallas**:
  - Diseño desde el móvil (375 px) hasta escritorio (1440 px y más). Los titulares gigantes escalan con `clamp()` sin desbordar.
  - Navegación completa por teclado con foco visible, `label` en todos los campos y contraste AA.
  - Microanimaciones sutiles al hacer scroll, desactivadas con `prefers-reduced-motion`.
  - Imágenes con `alt`, carga diferida y tamaños responsivos.
- **SEO y compartir** — Título y descripción por página e idioma, `hreflang` y una imagen Open Graph (`og/og-image.webp`) para la tarjeta de LinkedIn.
- **No indexar (importante, estudio ficticio)** — Todas las páginas llevan `<meta name="robots" content="noindex, nofollow">` y se genera un `robots.txt` con `Disallow: /`, para que los buscadores no lo muestren como un negocio real. **No** añadir datos estructurados de empresa (schema.org `LocalBusiness`, `Organization` con dirección o teléfono, etc.) ni registrar el sitio en Google Business. Las etiquetas Open Graph sí se mantienen, para que la tarjeta de LinkedIn funcione.
- **Transiciones entre páginas** — View Transitions de Astro: fundido suave entre páginas y, al abrir una ficha, la miniatura del proyecto se transforma en su portada (`transition:name` compartido). Desactivadas con `prefers-reduced-motion`; la navegación debe funcionar igual sin ellas.

## 7. Alcance

- **Incluido**:
  - 7 páginas (Inicio, Proyectos, Sobre nosotros, Equipo, Premios, Presupuesto y Contacto), las 8 fichas de proyecto y 3 páginas legales (Aviso legal, Privacidad y Cookies), todo en español e inglés.
  - Filtros de proyectos y de equipo.
  - Presupuesto paso a paso con cálculo local y tests.
  - Formulario de contacto validado con envío simulado.
  - Marcadores para todas las imágenes de `ASSETS.md`.
  - Vista lista y mapa de obras en Proyectos; antes/después y proyectos relacionados en las fichas; página Premios; preguntas frecuentes, enlace compartible e impresión en el presupuesto; transiciones entre páginas; `noindex` y `robots.txt`.
  - Página 404.
  - Metadatos OG.
  - Script `scripts/generate-images.mjs` que genera las imágenes de `ASSETS.md` con GPT Image 2.5 Flare (calidad media), con un máximo de 66 generaciones.
  - Un `README.md` con descripción, capturas (cuando haya imágenes), enlace a la demo, cómo ejecutarla, estructura y el proceso de creación con Claude Code.
- **Excluido**:
  - Envío o almacenamiento real de datos, backend, CMS y blog.
  - Publicar en Vercel, hacer commits o push sin autorización expresa del usuario.

## 8. Criterios de aceptación

- **Presupuesto (recorrido principal).** Elige reforma integral · piso · Barcelona ciudad · 90 m² · necesita actualización · acabados medios · cocina sí · 2 baños · sin cambio de distribución · aerotermia · lo antes posible. Resultado esperado:
  - una horquilla aproximada de **146.000 € - 234.000 €** con IVA, con desglose y plazo en semanas;
  - el aviso de presupuesto orientativo no vinculante;
  - al pulsar «Hablar con el estudio» se abre Contacto con «Reforma integral», el presupuesto aproximado y el inicio del mensaje rellenados.
- **El presupuesto responde a los cambios.** Con los mismos datos y acabados «Lujo», la horquilla sube. Con «Estándar», baja. Hay tests unitarios del módulo de cálculo que lo comprueban.
- **Errores del presupuesto.** Sin elegir opción, «Siguiente» está desactivado y aparece «Elige una opción para continuar». Con 5 m² o el campo vacío aparece «Introduce una superficie entre 20 y 2.000 m²» y no se avanza.
- **Contacto con errores.** Al enviar con email «marta@» y un mensaje de 10 caracteres aparecen errores junto a ambos campos y el foco va al primero.
- **Contacto correcto.** Con datos válidos aparece «Gracias, {nombre}...» con el aviso de demo, y en DevTools > Red no se registra ninguna petición.
- **Filtros.** En Proyectos, «Rehabilitación» muestra solo Finca Camprovell y Mas Orcassó. Al abrir Finca Camprovell se ve la ficha completa con todas sus partes y la navegación anterior/siguiente. En Equipo, «Dirección» muestra 2 personas (Marta Vellerí y Jordi Escalbrenç) y «Todos (4)» muestra las 4.
- **Idioma.** Desde `/proyectos/casa-sorrallet`, cambiar a EN lleva a `/en/projects/casa-sorrallet` con todo traducido. Volver a ES regresa a la misma ficha.
- **Imágenes.** Sin ningún archivo en `public/media/`, todas las páginas se ven ordenadas con marcadores. Al añadir `proyectos/finca-camprovell/00-portada.webp`, aparece en la home, en Proyectos y en la ficha sin cambiar código.
- **Pantallas y teclado.** A 375 px y 1440 px ninguna página tiene scroll horizontal, los titulares gigantes caben, el menú móvil funciona con teclado y el foco es visible.
- **Demo y datos ficticios.** El pie de cada página indica que el estudio es ficticio y un proyecto de portfolio. No aparecen premios, medios, empresas ni personas reales.
- **Páginas legales.** Desde el pie de cualquier página se llega a Aviso legal, Privacidad y Cookies, en ES y EN. El enlace de la casilla de privacidad del formulario abre `/privacidad` (o `/en/privacy`). Ninguna de las tres inventa datos fiscales ni registrales, y todas dicen que el estudio es ficticio.
- **Vista lista y mapa.** En Proyectos, «Lista» muestra las 8 obras en tabla; con el filtro «Vivienda» quedan Casa Sorrallet y Casa Rodalmar en la lista y en el mapa. Al pasar el ratón sobre «Refugi Cabrunell» aparece su portada. Al pulsar el punto de Begur en el mapa se abre Casa Rodalmar.
- **Antes / después.** En Finca Camprovell, arrastrar el deslizador (o pulsar las flechas con el foco en él) descubre la imagen «después» sobre la «antes».
- **Relacionados.** En Casa Sorrallet aparecen proyectos relacionados que incluyen Casa Rodalmar y no incluyen Casa Sorrallet.
- **Premios.** La cabecera tiene 5 enlaces y «Premios» abre `/premios`, con los 5 premios por año y las 5 publicaciones; «Premi Voltavent d'Arquitectura 2025» enlaza a Refugi Cabrunell. Sobre nosotros muestra los 2 más recientes y enlaza a Premios. En inglés, `/en/awards` está traducido.
- **Presupuesto compartible.** Copiar el enlace del resultado del ejemplo y abrirlo en otra pestaña muestra la misma horquilla sin volver a responder. «Imprimir / Guardar PDF» muestra una vista de impresión limpia, solo con el presupuesto.
- **Preguntas frecuentes.** Debajo del presupuesto, pulsar una pregunta despliega su respuesta y se puede hacer con el teclado.
- **No indexable.** El HTML de cualquier página contiene `noindex, nofollow`, `/robots.txt` devuelve `Disallow: /` y no hay ningún bloque JSON-LD de empresa.
- **Transiciones.** Al abrir una ficha desde la rejilla, la miniatura se anima hasta la portada. Con `prefers-reduced-motion` activado, no hay animación y la navegación funciona.
- **Build.** `npm run build` termina sin errores y Lighthouse en móvil da >= 90 en Rendimiento, Accesibilidad, Buenas prácticas y SEO (con marcadores o imágenes optimizadas).

## Nota final para Claude Code

Lee este PRD, `CONTENIDO.md`, `ASSETS.md`, la imagen `Plantilla web/Design-template.webp` y las instrucciones de esta carpeta del proyecto; ignora las de otras carpetas del repositorio. Si te han pedido un plan, revisa el proyecto y presenta el orden de trabajo antes de editar. Si ya te han pedido implementar, haz los cambios necesarios dentro del alcance. Pide aclaración cuando una duda cambie el comportamiento acordado o el manejo de datos.

1. **Fase 1, en solitario:** la base. Proyecto Astro, variables de diseño, fuentes, cabecera con selector ES/EN, pie, i18n, componente de marcador de imagen y content collections.
2. **Fase 2, en paralelo:** (a) Inicio + Sobre nosotros + Premios, (b) Proyectos + fichas, (c) Equipo + Contacto, (d) Presupuesto, con lógica, tests e interfaz.
3. **Fase 3:** `generation-image` genera las imágenes de `ASSETS.md` con el script, dentro del tope de 66 generaciones.
4. **Fase 4:** `quality-review` revisa y corrige diseño, criterios de aceptación, contenido, accesibilidad, responsive, rendimiento y SEO.
5. **Cierre:** la sesión principal escribe el README y resume qué se verificó.

Al terminar la implementación, ejecuta las comprobaciones disponibles y revisa el recorrido principal. Indica cómo abrir la web, qué verificaste y qué quedó pendiente de verificar. Publica la web o conecta servicios reales únicamente si el usuario lo autorizó.
