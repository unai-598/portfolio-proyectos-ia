# Guía de marca: Ferrer & Quintana

Sastrería y prendas clásicas desde 1974 (marca ficticia). Tradición, calma y calidad: sobria, tradicional sin ser rancia, cálida y clara. No es ostentosa, experimental, fría ni decorada. Público de clase media-alta con gusto clásico.

**Esta guía es la fuente única de los valores de marca** (paleta, tokens, tipografía, forma, voz y excepciones). El agente `.claude/agents/branding.md` solo describe cómo se trabaja (generación, método y control de calidad) y remite aquí. Si cambia un valor, se cambia solo en esta guía (y en `src/styles/tokens.css` si es un token).

## Logotipo
Nombre "Ferrer & Quintana" en serif tipo Cormorant Garamond, con el "&" como elemento central y del mismo peso que las letras. Sin iconos, escudos, coronas ni laureles. Son imágenes realistas (bordado sobre tejido), generadas con GPT Image 2.0 (`gpt-image-2`, calidad media); no hay SVG.

| Pieza | Archivo | Uso |
|---|---|---|
| Horizontal (azul marino sobre ecru) | `public/brand/logo-horizontal.png` | Cabecera y documentos sobre fondo claro |
| Vertical | `public/brand/logo-vertical.png` | Formatos cuadrados o estrechos |
| Negativo (ecru sobre azul marino) | `public/brand/logo-negativo.png` | Pie y bloques oscuros |
| Monograma "F&Q" | `public/brand/monograma.png` | Sellos y tamaños pequeños |
| Sello "Desde 1974" | `public/brand/sello-1974.png` | Calidad artesana, etiquetas, embalaje |do
| Favicon | `public/brand/favicon-32.png`, `favicon-180.png` | Pestaña (32 px) y pantalla de inicio (180 px), derivados del monograma recortado |

Nota: los PNG llevan el tejido de fondo (ecru o azul marino), no son transparentes. El tono real del fondo generado puede diferir ligeramente del HEX de la paleta; en la web, colocar la imagen sobre un bloque liso del token correspondiente o recortarla al texto.

### Área de respeto y tamaños
- Área de respeto: la altura de la "F" en todos los lados.
- Ancho mínimo del horizontal: 120 px. Por debajo, usar el monograma (mínimo 32 px).

## Paleta
| Nombre | HEX | Token | Uso |
|---|---|---|---|
| Ecru | `#F3EEE3` | `--color-ecru` | Fondo general |
| Azul marino | `#14213D` | `--color-marino` | Texto principal, cabecera, pie |
| Verde botella | `#1F3D2E` | `--color-verde` | Botones, bloques, acentos |
| Camel | `#B08A57` | `--color-camel` | Acentos decorativos y sobre fondo oscuro |
| Camel claro | `#D9B37C` | `--color-camel-claro` | Texto sobre fondo oscuro (títulos del pie); aprox. 8:1 sobre marino |
| Tinta | `#1B1A17` | `--color-tinta` | Texto de cuerpo |
| Error | `#8A1C1C` | `--color-error` | Mensajes de error y precio rebajado (pendiente de validación, ver abajo) |
| Arena | `#E9DFCB` | `--color-arena` | Fondo de bloques (editorial, testimonios, cabecera de ofertas) |
| Papel | `#FBF8F1` | `--color-papel` | Superficie clara de las citas |
| Blanco | `#FFFFFF` | `--color-blanco` | Campos y tarjetas sobre ecru |
| Estrella | `#9C7440` | `--color-estrella` | Estrellas de valoraciones (3:1 sobre ecru, solo gráfico, no texto) |

Contrastes: marino sobre ecru, 13,6:1; verde sobre ecru, aprox. 9:1; camel sobre marino, aprox. 5:1. Camel sobre ecru, 2,7:1: nunca para texto. Todo texto, al menos 4,5:1 (3:1 si es grande).

`--color-error: #8A1C1C` no figura en la especificación de marca; se añadió a `tokens.css` por decisión del responsable y queda pendiente de validación (contraste sobre ecru aprox. 8:1, cumple AA).

### Tokens
Los valores vigentes están en `src/styles/tokens.css` (importado una sola vez, en `src/main.tsx`): los colores de la tabla, `--font-titulo`, `--font-texto`, `--radio`, `--radio-grande`, `--sombra-suave`, `--sombra-desplegable` y `--espacio-base`. Ningún componente usa colores fijos fuera de estas variables. Excepciones: los colores de las banderas del selector de idioma (`SelectorIdioma.tsx`), las muestras de color de cada prenda en `products.ts` (datos) y su valor de reserva en `Cuenta.tsx`.

## Tipografía
- Titulares: Cormorant Garamond 500/600. Texto, menús y botones: Jost 400/500 (Google Fonts, `display=swap`, respaldo genérico).
- Sentence case, sin mayúsculas sostenidas, líneas de 75 caracteres como máximo, 16 px mínimo en móvil.

## Patrón, iconos y forma
- Rayas verticales finas azul marino y ecru (4 px / 4 px), solo como decoración sobre un bloque liso (hero, separadores). El pie lo usa como banda superior de 10 px (`.pie__rayas`).
- Iconos de trazo fino uniforme (1,5 px a 24 px), sin relleno, en azul marino o verde botella.
- Radios de 2 px en botones, campos, tarjetas e imágenes (`--radio` y `--radio-grande`). Esta guía es la fuente única de valores; los tokens están en `src/styles/tokens.css`. Se cambió el 2026-11-17 desde 8 y 16 px para recuperar el aire de sastrería, más sobrio.
- Excepciones: solo los círculos verdaderos (puntos de galería, contador de la cesta, muestras de color, avatares y botones redondos de icono). Desde el 2026-11-25 no hay pastillas: etiquetas, chips, selector de idioma, buscador y "-X %" usan `--radio`.
- El foco de campos y buscador se marca con `outline`, no con sombra.
- Sombras solo en menús desplegables, buscador y panel del carrito (con valores propios). `--sombra-suave` vale `none`.
- Sin degradados decorativos. Se mantienen el velo del hero, que garantiza el contraste del titular sobre la foto, y el difuminado de los bordes del carrusel de testimonios.
- Superficie clara de las citas: `--color-papel` (#FBF8F1).

## Voz
Sobria, segura, con historia; frases cortas; habla de tejido, oficio y tiempo. Siempre de "usted". Nunca urgencia, ofertas ni precio como argumento. Sin exclamaciones, emojis ni mayúsculas en etiquetas. Evitar: oferta, "compra ya", exclusivo, top, must, trendy, barato.
Cada texto debe poder leerse en voz alta en una boutique de Madrid sin sonar a anuncio. Excepción acotada en `/ofertas` (ver "Ofertas", al final).
Lema: "Vestir bien es una cuestión de tiempo." Subtítulo: el vigente está en `t.hero.sub` (`src/i18n/es.ts`); no copiarlo aquí.

## Usos correctos
- Horizontal sobre ecru y negativo sobre azul marino, siempre sobre base sólida.
- Respetar el área de respeto y el ancho mínimo.
- Monograma para favicon y sellos; sello "Desde 1974" como refuerzo de oficio, nunca como oferta.

## Usos prohibidos
- Estirar, deformar o rotar el logotipo.
- Recolorear fuera de la paleta.
- Colocarlo sobre rayas sin base sólida.
- Añadir sombras, degradados, brillos metálicos o efectos 3D.
- Añadir escudos, coronas, laureles o iconos.
- Camel como color de texto sobre ecru.

## Registro de generación
Modelo `gpt-image-2`, calidad media, 5 piezas, 1 intento cada una; el texto "Ferrer & Quintana" (y "F&Q", "Desde 1974") salió exacto. Script: `scripts/gen_brand.py` (la clave se lee de `.env.local` y no se registra).

## Capa de interfaz premium (`src/styles/premium.css`)
Cabecera sticky que se compacta al hacer scroll, con iconos de cuenta y cesta (contador) y menú móvil; tarjetas de producto con etiqueta (Novedad, Agotado), muestras de color, tallas visibles al pasar el ratón y zoom suave; ficha con confianza (devolución 30 días, envío gratuito desde 150 euros, pago seguro simulado) y acordeones de composición, envío y devoluciones; filtros activos como chips quitables; entrada suave de rejillas al hacer scroll (desactivada con `prefers-reduced-motion`).

## Ofertas (excepción acotada a la voz)
La regla "nunca urgencia ni ofertas" se relaja solo en `/ofertas` y en las prendas rebajadas. Tono sobrio y de "usted"; precio rebajado en `--color-error`, precio original tachado y etiqueta "-X %" del mismo color, con `--radio` (sin pastilla). Cuenta atrás con dígitos en tarjetitas (Cormorant Garamond), sin parpadeos. Prohibida la falsa escasez ("solo quedan…") y las exclamaciones. Aviso de ofertas ficticias siempre visible.

## Composición y altura del modelo

La composición, los cuidados, el origen de fabricación y la altura del modelo de cada ficha son inventados y solo de demostración (`src/data/detalles.ts`). No se citan certificaciones ni marcas reales. No se indica altura cuando la foto no muestra modelo (calzado, cinturón, pañuelo, calcetines, gafas).


## Idiomas (español e inglés)

La web está en español (por defecto) e inglés. El selector de idioma es un menú desplegable con bandera (SVG propio) y el nombre de cada idioma en su lengua ("Español", "English"). Está en la cabecera, a la derecha del todo, y en el menú móvil. La voz de "usted" aplica solo al español; en inglés se trata de "you", con el mismo tono sobrio (sin exclamaciones ni urgencia) y ortografía británica. Los nombres propios (marca, ciudades, direcciones) no se traducen. Los textos viven en `src/i18n/` (ver PRD, sección "Internacionalización").

## Valoraciones y reseñas
Estrella en camel profundo (#9C7440, #D9B37C sobre fondo oscuro). Siempre con la nota "Reseñas ficticias de demostración" en cada sección que muestre reseñas u opiniones (sección de reseñas de la ficha y carrusel de testimonios de la home; en inglés, "Fictitious demo reviews."). Las estrellas pequeñas de las tarjetas de producto no la repiten, para no recargar las rejillas. Tono de las reseñas: realista y variado, sin marcas ni personas reales.
