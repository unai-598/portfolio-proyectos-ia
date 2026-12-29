# Mapa de archivos · Subministraments Rierol

Actualizado el 29-12-2026. Es la web de un caso de estudio inventado: una herramienta con IA que lee los pedidos de una distribuidora de fontanería y calefacción.

🟢 Puedes cambiarlo tú  ·  🟡 Pide el cambio a Claude  ·  🔑 Clave secreta, no se comparte  ·  ⚫ Se hace solo

## De un vistazo

**De la idea a la web**

```text
 1. LA IDEA        2. LOS TEXTOS        3. LA WEB             4. LISTA PARA PUBLICAR
 ┌──────────┐      ┌──────────────┐     ┌────────────────┐    ┌─────────┐
 │  PRD.md  │ ───► │ CONTENIDO.md │ ──► │ src/ + public/ │ ─► │  dist/  │
 └──────────┘      └──────────────┘     └────────────────┘    └─────────┘
 qué tiene         qué dice             las páginas,          la copia que
 que tener         cada página          fotos y letras        verán los visitantes
```

**Qué pasa cuando alguien prueba su propio pedido**

```text
 ┌──────────────┐     ┌──────────────┐     ┌──────────────┐     ┌───────────────┐
 │ El visitante │ ──► │   Supabase   │ ──► │  IA (OpenAI) │ ──► │  Las reglas   │
 │ lo escribe   │     │ mira límites │     │ lee el pedido│     │ ponen color,  │
 │ o lo sube    │     │ de uso       │     │              │     │ precio y total│
 └──────────────┘     └──────────────┘     └──────────────┘     └───────────────┘
   src/components/      supabase/            src/lib/ia/          src/lib/reglas/
```

**Las carpetas**

```text
📁 Subministraments Rierol
├── 📄 PRD.md · CONTENIDO.md · CLAUDE.md   los documentos que mandan
├── 📁 src/                 la web por dentro: páginas, textos y reglas
├── 📁 public/              fotos, letras e icono
├── 📁 datos/               el catálogo, los clientes y los pedidos de ejemplo
├── 📁 evaluacion/          la prueba de los 100 pedidos y sus resultados
├── 📁 supabase/            la parte que funciona en internet y habla con la IA
├── 📁 scripts/             tareas que se lanzan a mano
├── 📁 docs/                las capturas de la web que salen en el README
├── 📁 design-templates/    capturas que sirvieron de inspiración
├── 📁 clave-imagenes/      la clave para crear imágenes
└── 📁 .claude/             los ayudantes de Claude
```

## Quiero cambiar…

| Quiero cambiar… | Está en | ¿Lo toco? |
|---|---|:---:|
| Una frase de la web | [CONTENIDO.md](CONTENIDO.md). Después, pide a Claude que la pase a la web | 🟢 |
| Lo que tiene que hacer la web | [PRD.md](PRD.md). Después, pide a Claude que haga el cambio | 🟢 |
| Mi nombre o mi correo | `.env`. Al publicar, también en Vercel | 🔑 |
| Los colores o las letras | [global.css](src/styles/global.css) | 🟡 |
| Un producto o un precio | [catalogo.json](datos/catalogo.json) | 🟡 |
| Las suposiciones del ahorro (pedidos al día, precio por hora…) | [suposiciones.json](evaluacion/suposiciones.json) | 🟡 |
| Cómo lee los pedidos la IA | [instrucciones.ts](src/lib/ia/instrucciones.ts). Obliga a repetir la prueba, que cuesta dinero | 🟡 |
| La imagen que sale al compartir el enlace | [subministraments-rierol.png](public/media/og/subministraments-rierol.png) | 🟡 |

## Archivo por archivo

### 📌 Los documentos que mandan
Aquí se decide todo antes de tocar la web.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [PRD.md](PRD.md) | Lo que tiene que tener la web y cómo se comprueba que está bien | 🟢 |
| [CONTENIDO.md](CONTENIDO.md) | Todos los textos de la web. Si cambias uno, pide a Claude que lo pase a la web | 🟢 |
| [CLAUDE.md](CLAUDE.md) | Las reglas que sigue Claude y el historial de cambios, con fecha | 🟢 |
| [ASSETS.md](ASSETS.md) | La lista de imágenes hechas con IA: qué se pidió, intentos y gasto | 🟡 |
| [README.md](README.md) | La presentación del proyecto que se lee en GitHub | 🟡 |
| [docs/capturas/](docs/capturas/) · 5 archivos | Las capturas de la web que se ven en el README. Si cambia la web, hay que rehacerlas | 🟡 |
| [LEGAL-NOTAS.md](LEGAL-NOTAS.md) | Notas internas sobre qué datos trata la web. No se ven en la web | 🟡 |

### 🔑 Claves y datos tuyos
Los `.env` los rellenas tú y no se suben a GitHub.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| `.env` | Tu nombre, tu correo, la clave de OpenAI para la prueba y la dirección de la función | 🔑 |
| [.env.example](.env.example) | El modelo vacío del `.env`: dice qué datos hay que rellenar. Este sí se sube | 🟡 |
| `clave-imagenes/.env` | La clave de OpenAI que solo sirve para crear imágenes | 🔑 |

### 🖥️ Las páginas
Cada archivo es una página que se puede abrir en el navegador.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [index.astro](src/pages/index.astro) | La página principal: junta las 5 secciones en orden | 🟡 |
| [aviso-legal.astro](src/pages/aviso-legal.astro) | La página de aviso legal | 🟡 |
| [privacidad.astro](src/pages/privacidad.astro) | La página de privacidad | 🟡 |
| [404.astro](src/pages/404.astro) | La página que sale si alguien entra en una dirección que no existe | 🟡 |

### 🧱 Las 5 secciones de la página principal
En el mismo orden en que se ven.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [Resumen.astro](src/components/secciones/Resumen.astro) | La entrada, con los 3 números principales | 🟡 |
| [Chequeo.astro](src/components/secciones/Chequeo.astro) | Cómo trabaja hoy la empresa, las 6 ideas, los riesgos y el plan | 🟡 |
| [Herramienta.astro](src/components/secciones/Herramienta.astro) | La demo: reúne las pantallas del apartado siguiente | 🟡 |
| [Resultados.astro](src/components/secciones/Resultados.astro) | Los números de la prueba y la calculadora «Pon tus números» | 🟡 |
| [Contacto.astro](src/components/secciones/Contacto.astro) | El botón para escribirte un correo | 🟡 |

### 🛠️ Las pantallas de la herramienta
Lo que ve el visitante desde que elige un pedido hasta que lo aprueba.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [Ejemplos.astro](src/components/herramienta/Ejemplos.astro) | Las tarjetas de los 9 pedidos de ejemplo | 🟡 |
| [PedidoPropio.astro](src/components/herramienta/PedidoPropio.astro) | Donde el visitante escribe su pedido o sube un PDF o una foto | 🟡 |
| [Revision.astro](src/components/herramienta/Revision.astro) | La pantalla de revisión: el pedido original junto a sus líneas | 🟡 |
| [OriginalEjemplo.astro](src/components/herramienta/OriginalEjemplo.astro) | Enseña cada pedido de ejemplo tal como lo envió el cliente | 🟡 |
| [HojaPdf.astro](src/components/herramienta/HojaPdf.astro) | Dibuja la hoja del pedido en PDF para que se lea bien en el móvil | 🟡 |
| [visor-pdf.ts](src/components/herramienta/visor-pdf.ts) | Dibuja las páginas del PDF que sube el visitante, para verlas junto a las líneas | 🟡 |
| [ventana-hoja.ts](src/components/herramienta/ventana-hoja.ts) | La ventana que abre en grande cada página del PDF, con botones para acercar y alejar | 🟡 |
| [Aprobado.astro](src/components/herramienta/Aprobado.astro) | La pantalla que sale después de aprobar el pedido | 🟡 |
| [herramienta.ts](src/components/herramienta/herramienta.ts) | Hace que todo responda: botones, pestañas, archivos y cambios de línea | 🟡 |
| [lineas.ts](src/components/herramienta/lineas.ts) | Dibuja cada línea del pedido, con su color y sus botones | 🟡 |
| [herramienta.css](src/components/herramienta/herramienta.css) | El aspecto de estas pantallas en el ordenador y en el móvil | 🟡 |

### ✍️ Los textos y los datos fijos, ya dentro de la web
Son copias de los documentos. El cambio se hace primero en `CONTENIDO.md`.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [textos.ts](src/data/textos.ts) | Los textos de la web, copiados de `CONTENIDO.md` | 🟡 |
| [textos-legales.ts](src/data/textos-legales.ts) | Los textos de aviso legal y privacidad, copiados de `CONTENIDO.md` | 🟡 |
| [negocio.ts](src/data/negocio.ts) | Los datos de la empresa inventada y los del autor | 🟡 |

### 🖼️ Fotos, letras e icono
Lo que la web enseña tal cual.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [e3-hoja-malagrida.pdf](public/media/demo/e3-hoja-malagrida.pdf) | El PDF del pedido de ejemplo de Ferreteria Malagrida | 🟡 |
| [e4-lista-sanroma.webp](public/media/demo/e4-lista-sanroma.webp) | La foto de ejemplo de una lista a mano en catalán | 🟡 |
| [e5-lista-borrosa.webp](public/media/demo/e5-lista-borrosa.webp) | La foto borrosa, para enseñar qué pasa cuando no se lee | 🟡 |
| [subministraments-rierol.png](public/media/og/subministraments-rierol.png) | La imagen que sale al compartir el enlace, por ejemplo en LinkedIn | 🟡 |
| [favicon.svg](public/favicon.svg) | El icono pequeño de la pestaña del navegador | 🟡 |
| [fonts/](public/fonts/) · 6 archivos | Las letras de la web (IBM Plex) y su licencia de uso | 🟡 |
| [robots.txt](public/robots.txt) | Deja entrar a LinkedIn y otras redes para que preparen la vista previa | 🟡 |

### 📦 Los datos inventados
La información con la que trabaja la herramienta.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [catalogo.json](datos/catalogo.json) | Los 311 productos, con su referencia y su precio. Si cambia, hay que volver a subir la función | 🟡 |
| [clientes.json](datos/clientes.json) | Los 40 clientes inventados | 🟡 |
| [pedidos-ejemplo.json](datos/pedidos-ejemplo.json) | Los 9 pedidos de ejemplo de la demo | 🟡 |
| [lecturas-ejemplo.json](datos/lecturas-ejemplo.json) | Lo que contestó la IA a esos 9 pedidos. Así se abren al momento y sin gastar | ⚫ |
| [lecturas-referencia.json](datos/lecturas-referencia.json) | Respuestas escritas a mano, solo para las comprobaciones automáticas | 🟡 |

### 📊 La prueba de los 100 pedidos
De aquí salen los números que enseña la web.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [LEEME.md](evaluacion/LEEME.md) | Explica cómo se hizo la prueba y cómo repetirla | 🟡 |
| [hoja-soluciones.html](evaluacion/hoja-soluciones.html) | Cada pedido junto a su respuesta correcta. Ábrela en el navegador | ⚫ |
| [pedidos/](evaluacion/pedidos/) · 100 archivos | Los pedidos de la prueba: correos, WhatsApp, PDF y fotos | 🟡 |
| [soluciones.json](evaluacion/soluciones.json) | La respuesta correcta de cada pedido | 🟡 |
| [respuestas/](evaluacion/respuestas/) · 2 archivos | Lo que contestó cada uno de los 2 modelos de IA | ⚫ |
| [resultados.json](evaluacion/resultados.json) | Los aciertos y fallos de cada modelo. La web lee sus números de aquí | ⚫ |
| [tiempos.json](evaluacion/tiempos.json) | Los tiempos que mediste, a mano y con la herramienta | ⚫ |
| [suposiciones.json](evaluacion/suposiciones.json) | Los datos inventados de la cuenta del ahorro | 🟡 |
| [tarifas.json](evaluacion/tarifas.json) | Lo que cobra OpenAI por cada modelo | 🟡 |
| [pedidos-pdf.json](evaluacion/pedidos-pdf.json) | El contenido con el que se crean los 20 PDF de la prueba | 🟡 |

### 🤖 Los ayudantes de Claude
Instrucciones que Claude sigue en cada tarea.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [base.md](.claude/agents/base.md) | El ayudante que preparó colores, letras, cabecera y pie | 🟡 |
| [generation-image.md](.claude/agents/generation-image.md) | El ayudante que crea las imágenes con IA | 🟡 |
| [quality-review.md](.claude/agents/quality-review.md) | El ayudante que revisa y corrige la web al final | 🟡 |
| [mapa-archivos/](.claude/skills/mapa-archivos/) | Las instrucciones para mantener al día este mapa | 🟡 |
| [recordar-publicar-web.py](.claude/hooks/recordar-publicar-web.py) | Recuerda a Claude los pasos a seguir cuando hablas de publicar | 🟡 |
| [settings.json](.claude/settings.json) | Enciende ese aviso automático | 🟡 |

### 💡 Inspiración
No sale en la web.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [design-templates/](design-templates/) · 3 archivos | Capturas de otras herramientas que sirvieron de referencia para el diseño | 🟢 |

## Lo más técnico

Pulsa en cada título para abrirlo.

<details>
<summary><b>🧩 Piezas que se repiten en la web</b> · 14 archivos</summary>

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [global.css](src/styles/global.css) | Los colores, las letras y los espacios de toda la web | 🟡 |
| [Layout.astro](src/layouts/Layout.astro) | El marco común de todas las páginas. También pide a Google que no las muestre | 🟡 |
| [Cabecera.astro](src/components/Cabecera.astro) | La franja de arriba, con el nombre y el menú | 🟡 |
| [Pie.astro](src/components/Pie.astro) | La franja de abajo, con el aviso de caso inventado y los enlaces legales | 🟡 |
| [Seccion.astro](src/components/Seccion.astro) | El molde de cada sección: título, entradilla y espacio | 🟡 |
| [PaginaLegal.astro](src/components/PaginaLegal.astro) | El molde de las 2 páginas legales | 🟡 |
| [Boton.astro](src/components/Boton.astro) | Los botones | 🟡 |
| [VerMas.astro](src/components/VerMas.astro) | Los bloques que se abren con «Ver más» | 🟡 |
| [Aviso.astro](src/components/Aviso.astro) | Las cajas de aviso, como «No subas datos reales» | 🟡 |
| [Dato.astro](src/components/Dato.astro) | Los números grandes de Resumen y Resultados | 🟡 |
| [Estado.astro](src/components/Estado.astro) | La etiqueta verde, amarilla o roja de cada línea | 🟡 |
| [Etiqueta.astro](src/components/Etiqueta.astro) | Las etiquetas pequeñas, como «Suposición del caso» | 🟡 |
| [Bandeja.astro](src/components/Bandeja.astro) | El fondo gris donde se apoya el pedido original | 🟡 |
| [Imagen.astro](src/components/Imagen.astro) | Muestra las fotos. Si falta una, deja un hueco limpio | 🟡 |

</details>

<details>
<summary><b>⚖️ Las reglas de la herramienta (la parte sin IA)</b> · 9 archivos</summary>

Las usan igual la demo y la prueba. Si cambian, hay que volver a subir la función a Supabase.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [catalogo.ts](src/lib/reglas/catalogo.ts) | Busca en el catálogo los productos más parecidos a lo que pide el cliente | 🟡 |
| [normalizar.ts](src/lib/reglas/normalizar.ts) | Entiende acentos, plurales, catalán y abreviaturas como «cu» | 🟡 |
| [clientes.ts](src/lib/reglas/clientes.ts) | Reconoce qué cliente envía el pedido | 🟡 |
| [revision.ts](src/lib/reglas/revision.ts) | Decide el color de cada línea, los importes y cuándo se puede aprobar | 🟡 |
| [borrador.ts](src/lib/reglas/borrador.ts) | Escribe la respuesta al cliente, con las preguntas pendientes | 🟡 |
| [ia.ts](src/lib/reglas/ia.ts) | Comprueba que la IA contesta con la forma esperada | 🟡 |
| [index.ts](src/lib/reglas/index.ts) | La puerta de entrada: junta todas estas reglas | 🟡 |
| [cargar-node.ts](src/lib/reglas/cargar-node.ts) | Carga el catálogo y los clientes para la prueba y las comprobaciones | 🟡 |
| [comparar.ts](src/lib/prueba/comparar.ts) | El corrector de la prueba: compara cada resultado con su solución | 🟡 |

</details>

<details>
<summary><b>🧠 La lectura con IA y Supabase</b> · 8 archivos y 1 carpeta</summary>

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [instrucciones.ts](src/lib/ia/instrucciones.ts) | Lo que se le pide a la IA cuando lee un pedido | 🟡 |
| [leer.ts](src/lib/ia/leer.ts) | Hace las 2 consultas a la IA: leer el pedido y elegir los productos | 🟡 |
| [manejador.ts](src/lib/ia/manejador.ts) | Comprueba cada pedido que llega y decide qué se contesta | 🟡 |
| [index.ts](supabase/functions/procesar-pedido/index.ts) | La función que está en internet: recibe el pedido y devuelve el resultado | 🟡 |
| [20261224102757_registro_uso.sql](supabase/migrations/20261224102757_registro_uso.sql) | Crea la tabla que cuenta los usos, sin guardar el pedido ni la IP | 🟡 |
| [config.toml](supabase/config.toml) | Los ajustes de Supabase | 🟡 |
| [deno.json](supabase/functions/procesar-pedido/deno.json) | La lista de programas que necesita la función | 🟡 |
| [deno.lock](supabase/functions/procesar-pedido/deno.lock) | La versión exacta de esos programas | ⚫ |
| `supabase/.temp/` | Archivos de paso de Supabase | ⚫ |

</details>

<details>
<summary><b>🔌 Conexiones y cuentas de la web</b> · 12 archivos</summary>

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [api.ts](src/lib/api.ts) | Envía el pedido del visitante a Supabase y recoge la respuesta | 🟡 |
| [ahorro.ts](src/lib/ahorro.ts) | La cuenta del ahorro que usa la calculadora | 🟡 |
| [evaluacion.ts](src/lib/evaluacion.ts) | Calcula los porcentajes y el coste a partir de la prueba | 🟡 |
| [evaluacion.ts](src/data/evaluacion.ts) | Lleva los resultados a la web y dice qué modelo de IA usa la demo | 🟡 |
| [formato.ts](src/lib/formato.ts) | Escribe los números a la española: 1.234,56 € | 🟡 |
| [estados.ts](src/lib/estados.ts) | Define los 3 estados de una línea: verde, amarillo y rojo | 🟡 |
| [etiqueta-resultado.ts](src/lib/etiqueta-resultado.ts) | Escribe la etiqueta «Resultado guardado de la prueba del…» | 🟡 |
| [anunciar.ts](src/lib/anunciar.ts) | Avisa de los cambios a las personas ciegas que usan lector de pantalla | 🟡 |
| [catalogo.ts](src/data/catalogo.ts) | Lleva el catálogo y los clientes a la web | 🟡 |
| [pedidos-ejemplo.ts](src/data/pedidos-ejemplo.ts) | Lleva los 9 pedidos de ejemplo a la web | 🟡 |
| [lecturas-ejemplo.ts](src/data/lecturas-ejemplo.ts) | Lleva a la web las respuestas guardadas de esos 9 pedidos | 🟡 |
| [content.config.ts](src/content.config.ts) | Comprueba que a los pedidos de ejemplo no les falta ningún dato | 🟡 |

</details>

<details>
<summary><b>▶️ Tareas que se lanzan a mano</b> · 11 archivos y 1 carpeta</summary>

Pídeselas a Claude. Las 2 que llevan 💶 gastan dinero de OpenAI.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [evaluar.ts](scripts/evaluar.ts) | 💶 Pasa la prueba de los 100 pedidos | 🟡 |
| [generate-images.mjs](scripts/generate-images.mjs) | 💶 Crea las imágenes de `ASSETS.md` con IA | 🟡 |
| [guardar-ejemplos.ts](scripts/guardar-ejemplos.ts) | Pasa a la demo las respuestas de la última prueba | 🟡 |
| [hoja-soluciones.ts](scripts/hoja-soluciones.ts) | Rehace la hoja de soluciones que se abre en el navegador | 🟡 |
| [generar-og.mjs](scripts/generar-og.mjs) | Rehace la imagen que sale al compartir el enlace | 🟡 |
| [generar-pdf-e3.mjs](scripts/generar-pdf-e3.mjs) | Rehace el PDF de ejemplo de Ferreteria Malagrida | 🟡 |
| [generar-pdf-prueba.mjs](scripts/generar-pdf-prueba.mjs) | Rehace los 20 PDF de la prueba | 🟡 |
| [dificultar-fotos.mjs](scripts/dificultar-fotos.mjs) | Hace más difíciles de leer 5 fotos de la prueba | 🟡 |
| [pagina.astro](scripts/cronometro/pagina.astro) · [integracion.mjs](scripts/cronometro/integracion.mjs) · [pedidos.mjs](scripts/cronometro/pedidos.mjs) | El cronómetro con el que mediste los tiempos. Solo funciona en tu ordenador | 🟡 |
| `scripts/output/` | Copias originales de las imágenes y la primera vuelta de la prueba. No la borres | ⚫ |

</details>

<details>
<summary><b>✅ Comprobaciones automáticas</b> · 10 archivos</summary>

Avisan si un cambio estropea algo que ya funcionaba. No salen en la web.

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [reglas.test.ts](src/lib/reglas/reglas.test.ts) · [busqueda.test.ts](src/lib/reglas/busqueda.test.ts) | Que los colores, las cuentas y el buscador funcionan bien | 🟡 |
| [ejemplos.test.ts](src/lib/reglas/ejemplos.test.ts) | Que los 9 pedidos de ejemplo dan lo que pide el PRD | 🟡 |
| [datos.test.ts](src/lib/reglas/datos.test.ts) · [textos.test.ts](src/lib/textos.test.ts) | Que el catálogo, los clientes y algunos textos cuadran con los documentos | 🟡 |
| [leer.test.ts](src/lib/ia/leer.test.ts) · [manejador.test.ts](src/lib/ia/manejador.test.ts) | Que la lectura con IA responde bien, sin gastar dinero | 🟡 |
| [comparar.test.ts](src/lib/prueba/comparar.test.ts) · [pedidos.test.ts](src/lib/prueba/pedidos.test.ts) | Que los 100 pedidos y su corrector están bien | 🟡 |
| [ahorro.test.ts](src/lib/ahorro.test.ts) | Que la cuenta del ahorro sale bien | 🟡 |

</details>

<details>
<summary><b>⚙️ Ajustes y carpetas automáticas</b> · 6 archivos y 3 carpetas</summary>

| Archivo | Para qué sirve | ¿Lo toco? |
|---|---|:---:|
| [package.json](package.json) | La lista de programas que necesita la web y las órdenes para usarla | 🟡 |
| [package-lock.json](package-lock.json) | La versión exacta de cada uno de esos programas | ⚫ |
| [astro.config.mjs](astro.config.mjs) | Los ajustes de Astro, el programa con el que está hecha la web | 🟡 |
| [tsconfig.json](tsconfig.json) | Los ajustes para detectar errores en el código | 🟡 |
| [env.d.ts](src/env.d.ts) | Dice qué datos espera la web del archivo `.env` | 🟡 |
| [.gitignore](.gitignore) | Dice qué no se sube nunca a GitHub, como las claves | 🟡 |
| `node_modules/` | Los programas ya descargados. Si se borra, se vuelve a descargar | ⚫ |
| `dist/` | La web preparada para publicar. Se rehace cada vez | ⚫ |
| `.astro/` | Archivos de paso de Astro | ⚫ |

</details>
