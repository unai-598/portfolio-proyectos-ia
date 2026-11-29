# PRD: web de la marca de ropa ficticia "Ferrer & Quintana"

## 1. Contexto y objetivo

Web de demostración (datos 100 % inventados) de una marca generalista de ropa de estilo *old money*: polos de rayas, mocasines, trajes, punto, camisas y accesorios. El público objetivo es de clase media-alta con gusto clásico.

- La estructura parte de `Contexto diseño/design template.webp`: barra de anuncios, hero, colecciones, banda de valores, banner editorial, novedades, bloque de calidad, testimonios, newsletter y pie oscuro.
- Idioma: español de España por defecto, con versión en inglés (ver sección 15, "Internacionalización").
- El carrito se guarda en el navegador y el pago se hace con **Stripe Checkout en modo pruebas**: no se cobra dinero real. Los datos de clientes y compras se guardan en Supabase (ver sección 11).
- No se nombran barrios ni se usan las etiquetas "pijo" o "cayetano" en el texto visible. El público se alcanza con tono, producto y estética sobria.

**Estado actual:** la web está construida (catálogo, ficha, cesta, checkout con Stripe en pruebas, cuenta de cliente, páginas editoriales, ofertas e inglés) y las imágenes están generadas. El estado real del código y los cambios posteriores a este PRD están en [CLAUDE.md](CLAUDE.md), que manda sobre este documento.

## 2. Decisiones tomadas

| Tema | Decisión |
|---|---|
| Imágenes | Las fotos de producto las genera GPT Image 2.0 de OpenAI con el agente [generation-image](.claude/agents/generation-image.md) (sección 12): 40 principales más 17 vistas extra de galería. |
| Stack | Vite + React + TypeScript + React Router + Motion (Framer Motion) + CSS con variables de diseño. Sin servidor propio: el backend es Supabase, con Edge Functions para el pago (sección 11). |
| Carrito y pago | Carrito en `localStorage` hasta el checkout. "Finalizar compra" abre Stripe Checkout en modo pruebas; la compra solo se registra en Supabase cuando Stripe confirma el pago (ver sección 11). No se cobra dinero real. |
| Backend | Supabase: base de datos, autenticación, reglas de seguridad (RLS) y Edge Functions (`crear-checkout` y `stripe-webhook`). |
| Registro y acceso | Supabase Auth con email y contraseña. La contraseña nunca se guarda en nuestras tablas. |
| Formulario de contacto | Validación local. No se guarda en esta fase. |

### Generación de imágenes
La hizo el agente [generation-image](.claude/agents/generation-image.md): clave, scripts, carpetas de salida y registro. El registro de lo generado, con el prompt de cada imagen, está en [docs/registro-imagenes/](docs/registro-imagenes/LEEME.md).

## 3. Marca ficticia

- **Nombre:** Ferrer & Quintana, sastrería y prendas desde 1974.
- **Tienda insignia:** Calle del Alférez Montoya 14, 28001 Madrid.
- **Segunda tienda:** Paseo de las Acacias 7, Sevilla.
- **Teléfono:** 91 555 01 42.
- **Email:** contacto@ferrerquintana.example.
- **Horario:** lunes a viernes, 10:00h-14:00h y 16:00h-20:00h (cerrado de 14:00h a 16:00h); sábado, 10:00h-14:00h.
- **Promesa:** ropa clásica, tejidos nobles, hecha para durar.

## 4. Diseño

**Branding:** toda la identidad (logotipo, paleta, tipografía, patrón de rayas, iconografía, tokens, voz y reglas de uso) la define el agente [branding](.claude/agents/branding.md). Manda sobre cualquier valor de este PRD. La exploración con tablero de referencia usa GPT Image 2.0 con la clave de `.env.local`, como las imágenes de producto (sección 12).

**Skill de diseño:** para diseñar e implementar la interfaz (layout, tipografía, hero, movimiento) se usa la skill `/frontend-design:frontend-design`, siempre dentro de los límites del agente [branding](.claude/agents/branding.md), que manda sobre paleta, tipografía y tokens.

### Layout
- Orden de la plantilla con rejilla editorial asimétrica.
- Alineación a la izquierda.
- Responsive hasta 390 px sin scroll horizontal.

### Elemento memorable: hero a pantalla completa
- Altura 100vh con imagen de campaña a sangre (modelo con polo de rayas o americana).
- Titular serif de gran tamaño.
- Secuencia de carga: las rayas marineras barren la pantalla y revelan imagen y titular con máscara.
- Después, parallax suave al hacer scroll (Motion `useScroll`).
- Dos botones: "Descubrir la colección" y "Visitar nuestra tienda".
- Tira inferior con tres datos reales de marca: desde 1974, dos tiendas, devolución en 30 días.
- Con `prefers-reduced-motion`, versión estática sin animaciones.

### Movimiento
- Una secuencia de entrada en el hero.
- Transiciones suaves entre páginas.
- Paneles de carrito y filtros con animación al actuar.
- Todo el movimiento respeta `prefers-reduced-motion`.

### Calidad base
- Responsive hasta móvil.
- Foco visible por teclado.
- Contraste AA.
- Radios y sombras según el agente de branding.

## 5. Páginas y funcionalidades

### `/` Home
Anuncio de devoluciones, hero, colecciones (Hombre, Mujer, Accesorios), banda de valores, banner editorial, novedades con pestañas, calidad artesana, testimonios, newsletter con validación local y pie de página.

### `/categoria/:slug`
Categorías: Polos y camisetas, Camisas, Trajes y americanas (incluye los chalecos), Punto y jerséis, Pantalones, Calzado, Accesorios.

- Búsqueda por texto.
- Filtros: precio (rango), talla, color, material y disponibilidad.
- Orden: precio y novedades.
- Contador de resultados.
- Estado vacío con botón "Quitar filtros".

### `/producto/:id`
Ficha con galería, selector de talla, selector de color y botón "Añadir a la cesta".

### `/historia`
Página editorial extensa (~1.300 palabras): cabecera con imagen de archivo, origen (1974), cita, cifras, oficio, línea temporal 1974-hoy, las dos tiendas, valores, comunidad, futuro y cierre con llamadas a tiendas y colecciones. Siete imágenes de archivo generadas con IA en `public/img/historia/`; fundadores ficticios. Estilos en `src/styles/historia.css`.

### `/tiendas`
- Ficha de cada tienda: dirección, teléfono, email, horario y cómo llegar.
- Botones "Llamar a la tienda" y "Copiar dirección".

### `/contacto`
Formulario a dos columnas: datos de contacto a un lado y formulario al otro.

**Campos:**
- Nombre y apellidos (obligatorios).
- Email (obligatorio).
- Teléfono (opcional, formato español).
- Motivo de consulta: pedido, devolución o cambio, asesoramiento de talla, cita en tienda, trabajo con nosotros, otro.
- Tienda preferida.
- Nº de pedido: solo visible si el motivo es pedido o devolución.
- Fecha preferida: solo visible si el motivo es cita en tienda.
- Mensaje, con contador de caracteres.
- Preferencia de contacto: email o teléfono.
- Casilla de privacidad (obligatoria).
- Casilla de newsletter (opcional).

**Comportamiento:**
- Validación en línea y al enviar.
- Errores concretos junto a cada campo.
- Foco en el primer campo con error.
- Campo trampa anti-spam (honeypot).
- Botón con estado de envío.
- Confirmación con resumen y referencia ficticia.
- No envía ni guarda nada.

### Páginas de apoyo
- Preguntas frecuentes
- Envíos y cambios
- Guía de tallas
- Métodos de pago
- Aviso legal, privacidad y cookies. Texto ficticio marcado como demo.
- Banner de cookies simulado.
- Página 404.

### Registro, acceso y cuenta
- `/registro`: nombre (obligatorio), apellidos (obligatorio), email (obligatorio), contraseña (mínimo 8 caracteres), teléfono (opcional), dirección de envío (calle y número, código postal, ciudad, provincia), casilla de privacidad obligatoria y casilla de newsletter opcional. Validación en línea. Al registrarse se crea la cuenta en Supabase Auth y la fila en `clientes`.
- `/acceso`: email y contraseña, con enlace para recuperar la contraseña.
- `/cuenta`: datos personales editables, historial de compras (referencia, fecha, total y artículos), cerrar sesión y "Eliminar mi cuenta" con confirmación.
- Checkout: "Finalizar compra" exige sesión iniciada. Sin sesión, redirige a `/acceso` y vuelve al carrito después. Los datos de envío se rellenan con los de la cuenta y pueden cambiarse para ese pedido. Antes del botón de confirmar se muestra un bloque opcional "Antes de confirmar, quizá le interese" con hasta 4 recomendaciones (versión superior de lo que lleva, 1-1,6x de precio, y complementos que combinan; sin agotados, mismo género, nada premarcado) y el aviso de envío gratuito desde 150 €. Lógica en `src/lib/recomendaciones.ts`.
- Al confirmar, la web redirige a Stripe Checkout (modo pruebas). Cuando Stripe confirma el pago, el servidor crea la fila en `compras` y sus artículos en `compra_lineas`. La confirmación muestra la referencia del pedido.

### Carrito
Panel lateral con cantidades, subtotal y envío gratuito a partir de un umbral.

### Asistente de chat (todas las páginas)
Chatbot flotante, abajo a la derecha, para que el cliente haga consultas sobre la tienda (prendas, tallas, envíos, cambios y tiendas). Responde con OpenAI a través de una Edge Function de Supabase y guarda las conversaciones en la base de datos (ver sección 11).

- El asistente se llama **Aurelio** (nombre ficticio). Pasados 4 segundos aparece una invitación junto al botón ("¿Tiene alguna duda? Resuélvala hablando con Aurelio, nuestro asistente de IA."), con botón para cerrarla; una vez descartada o abierto el chat, no vuelve a salir (`localStorage`, `fq-chat-invitacion`).
- Botón circular que abre un panel con cabecera (monograma, título y cierre), conversación (hora, burbujas, indicador de escritura), cuatro consultas frecuentes como botones y barra de entrada con botón de enviar.
- Estructura tomada de la plantilla `Contexto diseño/template widget chatbot.webp`, con el aspecto de la marca: radios de 2 px, sin sombras, degradados ni emojis, y trato de usted. Textos en `t.chat` (`es.ts` y `en.ts`).
- El panel muestra siempre el aviso de que es un asistente de IA de demostración, que puede equivocarse y que la conversación se guarda. Si el servicio falla o se alcanza un límite, se muestra un mensaje de error que remite a `/contacto` o al teléfono.
- Componentes: `src/components/ChatWidget.tsx` y `src/styles/chat.css`, montado en `Layout.tsx`. Punto único de conexión: `obtenerRespuesta` en `src/lib/chatbot.ts`.
- Convive con otros elementos: se coloca encima del aviso de cookies (`--cookies-alto`) y se oculta con el panel de la cesta abierto. Accesible por teclado (Escape cierra y devuelve el foco) y sin animaciones con `prefers-reduced-motion`.
- **Servidor:** Edge Function `chat` (`supabase/functions/chat/index.ts`, `verify_jwt = true`). La clave de OpenAI nunca va en el navegador ni en el repositorio, igual que `service_role`. Instrucciones de marca (voz de Aurelio, datos de tiendas, envíos, devoluciones y catálogo de `_shared/catalogo.ts`), historial leído de la base de datos, y límites: 500 caracteres por mensaje, 20 mensajes por conversación y hora, 100 por conversación, 300 por hora en total y, por visitante (huella irreversible de la IP), 5 conversaciones nuevas y 40 mensajes por hora.
- **Datos:** tablas `chat_conversaciones` (con `cliente_id` nulo si no había sesión) y `chat_mensajes`, con RLS sin políticas (solo `service_role`). Conservación de 12 meses con `purgar_chat_antiguo`, **pendiente de programar**. La política de privacidad (`/legal`) informa del tratamiento.
- **Ritmo de la respuesta:** pausa mínima con el indicador de escritura y texto que aparece poco a poco; sin animación con `prefers-reduced-motion`. El detalle del proceso seguido, la incidencia de permisos y lo pendiente está en [CLAUDE.md](CLAUDE.md).
- **Modelo:** variable `OPENAI_MODELO` (secreto de la función), independiente del modelo de imágenes (`gpt-image-2`).

### Pie de página (todas las páginas)
- Logotipo y frase de marca.
- Columnas: Colecciones (categorías), Marca (historia, tiendas, contacto, ofertas), Ayuda (Envíos y cambios, guía de tallas, preguntas frecuentes, métodos de pago) y Legal (Aviso legal, privacidad, cookies).
- Bloque "Nuestras tiendas": dirección, horario, teléfono y email. Teléfono y email con enlaces `tel:` y `mailto:`.
- Redes sociales y línea de derechos con aviso de marca ficticia.

## 6. Copywriting y voz de marca

Escribir para un lector de gusto clásico y poder adquisitivo alto que no quiere sentirse vendido. El público se reconoce por el tono, el oficio de las prendas y los escenarios: club, regata, campo, boda, cena de gala.

**Voz, tratamiento y reglas de redacción:** las define el agente [branding](.claude/agents/branding.md), que también revisa los textos. Criterio: cada texto debe poder leerse en voz alta en una boutique de Madrid sin sonar a anuncio.

### Eslóganes y titulares
- **Hero:** "Vestir bien es una cuestión de tiempo." Subtítulo: "Desde 1974, sastrería y prendas clásicas que se heredan." Alternativo: "Lo clásico no pasa de moda. Solo se lleva mejor."
- **Hombre:** "Para quien no necesita llamar la atención."
- **Mujer:** "Elegancia que no necesita presentación."
- **Accesorios:** "Los detalles que dicen más que cualquier logotipo."
- **Banda de valores:** "Tejidos nobles", "Hecho para durar", "Devolución en 30 días" ("Pruébela en casa, sin prisa. Si no es lo que esperaba, devuélvala sin explicaciones ni coste.").
- **Banner editorial:** "Del club de regatas a la cena de gala."
- **Novedades:** "Lo último que ha llegado a nuestros probadores."
- **Calidad artesana:** "Cosido a mano por talleres que llevan décadas con nosotros."
- **Testimonios:** "Lo que opinan quienes nos visten." Slider continuo hacia la izquierda (solo CSS, 8 opiniones ES/EN, sin pausa por petición; con prefers-reduced-motion se muestra en rejilla estática). Componente `TestimoniosSlider.tsx`, estilos en `testimonios.css`.
- **Tiendas:** "Pase a vernos. Le atendemos sin prisa."
- **Contacto:** "Estaremos encantados de atenderle."
- **Newsletter:** "Reciba las novedades antes que nadie."

### CTAs por página
| Página | Acción | Texto |
|---|---|---|
| Home (hero) | Principal | "Descubrir la colección" |
| Home (hero) | Secundaria | "Visitar nuestra tienda" |
| Home (colecciones) | Enlace | "Ver la colección" |
| Categoría | Enlace | "Ver todo" |
| Ficha de producto | Principal | "Añadir a la cesta" |
| Carrito | Principal | "Finalizar compra" |
| Tiendas | Principal | "Llamar a la tienda" / "Cómo llegar" |
| Contacto | Principal | "Enviar consulta" |
| Newsletter | Principal | "Quiero recibirlas" |
| Registro | Principal | "Crear cuenta" |
| Acceso | Principal | "Iniciar sesión" |
| Cookies | Principal / secundaria | "Aceptar" / "Configurar" |

### Microcopy
- **Sin resultados:** "No encontramos prendas con esos filtros. Pruebe a ampliar la talla o el rango de precio." Botón: "Quitar filtros".
- **Sin talla:** "Elija una talla para continuar."
- **Email vacío en contacto:** "Indique un email para poder responderle."
- **Producto añadido:** "Añadido a su cesta."
- **Cesta vacía:** "Su cesta está vacía. Le invitamos a descubrir nuestras novedades."
- **Confirmación de contacto:** "Gracias, [nombre]. Le responderemos en menos de 24 horas. Su referencia es FQ-2026-0421."
- **404:** "Esta página no forma parte de nuestro catálogo." Botón: "Volver a la portada".

## 7. Requisitos de datos

- `src/data/products.ts`: unos 40 productos ficticios con nombre, categoría, precio, tallas, colores, material, disponibilidad e imágenes.
- Es la única fuente de datos para categorías, filtros, búsqueda y ficha.

### Tallas por categoría
Cada producto lleva en `products.ts` la lista de tallas de su categoría. Las tallas de hombre son las de la tabla. Donde hay versión de mujer (colección Mujer), se usa su propia numeración.

| Categoría | Sistema | Tallas de hombre | Tallas de mujer |
|---|---|---|---|
| Polos y camisetas | Letras | S, M, L, XL, XXL | XS, S, M, L, XL |
| Camisas | Cuello en cm | 38, 39, 40, 41, 42, 43, 44 | 34 a 46 (pares) |
| Trajes y americanas | Numeración española | 46, 48, 50, 52, 54, 56 | 34 a 46 (pares) |
| Chalecos | Numeración española | 46, 48, 50, 52, 54 | 34 a 46 (pares) |
| Punto y jerséis | Letras | S, M, L, XL | XS, S, M, L, XL |
| Pantalones y bermudas | Cintura | 38, 40, 42, 44, 46, 48 | 34 a 46 (pares) |
| Calzado | Numeración europea | 39 a 46 | 35 a 41 |
| Cinturones | Largo en cm | 85, 90, 95, 100, 105 | 75, 80, 85, 90 |
| Calcetines | Por pie | 39-42, 43-46 | 35-38, 39-42 |
| Corbata, pañuelo, bufanda, bolso y gafas | Talla única | "Única" | "Única" |

- Cada producto tiene en `products.ts` el estado de cada talla (disponible o agotada). Al menos una o dos tallas por producto están agotadas, para que el filtro de disponibilidad tenga datos que mostrar. Es un dato ficticio.
- Los productos de talla única no muestran selector de talla: el botón "Añadir a la cesta" funciona directamente.
- El filtro de talla de cada categoría muestra solo las tallas de esa categoría.
- La guía de tallas de la FAQ incluye las tablas de equivalencias de esta tabla.

## 8. Criterios de aceptación

1. En Camisas, con talla 40 y precio ≤ 90 €, solo aparecen productos que cumplen ambas condiciones y el contador se actualiza.
2. Buscar "mocasín" en Calzado devuelve solo mocasines. Sin resultados, aparece el estado vacío con "Quitar filtros".
3. Añadir sin talla muestra un aviso claro. Con talla, el contador del carrito sube y el contenido persiste al recargar.
4. Con `prefers-reduced-motion` activo no hay animaciones de entrada ni parallax en el hero.
5. En `/contacto`, enviar vacío marca los campos obligatorios con su error y lleva el foco al primero.
6. En `/contacto`, elegir "Devolución" muestra el campo de nº de pedido.
7. En `/contacto`, con datos válidos aparece la confirmación con referencia y el formulario se limpia.
8. El pie de cualquier página muestra dirección, horario, teléfono y email. El enlace al mapa lleva a `/tiendas`.
8b. En cualquier página hay un botón de chat abajo a la derecha. Al pulsarlo se abre el asistente, que acepta un mensaje o una consulta frecuente y responde Aurelio con la IA (pausa breve y escritura progresiva); la conversación queda guardada en Supabase. Escape lo cierra, al cerrar sesión se empieza una conversación nueva, y con el aviso de cookies visible no se solapan.
9. El hero ocupa la pantalla completa en escritorio y en móvil. Sus dos botones llevan a novedades y a la tienda.
10. Sin `.env.local` de Supabase, la web muestra catálogo y carrito, pero el registro y la compra muestran un aviso de configuración pendiente.
11. La web muestra las 40 imágenes principales y las vistas extra de galería según el agente generation-image, sin recuadros de color en ninguna ficha.
12. Registrarse con datos válidos crea una cuenta en Auth y una fila en `clientes` con `privacidad_aceptada_at` informado.
13. Registrarse sin marcar la privacidad no envía el formulario y muestra "Acepte la política de privacidad para crear su cuenta."
14. Pagar con sesión iniciada (tarjeta de pruebas de Stripe) crea una fila en `compras` y sus filas en `compra_lineas`, con los precios del momento. Repetir el aviso de Stripe no duplica la compra.
15. Comprar sin sesión redirige a `/acceso`.
16. Con dos cuentas de prueba, ninguna puede consultar en la API las compras ni los datos de la otra.
17. Cambiar la dirección del perfil no modifica las compras anteriores.
18. Eliminar la cuenta borra la fila de `clientes` y deja las compras anonimizadas.

## 9. Orden de trabajo

1. Inicializar Vite + React + TypeScript.
2. Tokens de diseño, datos y layout base.
3. Home con hero y pie.
4. Categorías con filtros y búsqueda.
5. Ficha de producto y carrito.
6. Tiendas con mapa, contacto, FAQ y páginas legales.
7. Animaciones y SEO básico (títulos y descripciones).
8. Supabase: tablas, políticas RLS y cliente.
9. Registro, acceso, cuenta y checkout conectados a Supabase.
10. Generación de imágenes con el agente generation-image.
11. Revisión final con el agente quality-review y corrección de lo que señale, hasta obtener veredicto apto.

Además, el agente [quality-review](.claude/agents/quality-review.md) revisa el trabajo al terminar cada fase, antes de entregárselo al usuario.

## 10. Verificación

- `npm run dev` y revisión en navegador, en escritorio y a 390 px: home → categoría → filtros → ficha → carrito → recarga.
- `npm run build` sin errores de tipos.
- Comprobación de navegación por teclado y de contraste.
- Revisión de calidad con el agente [quality-review](.claude/agents/quality-review.md): ninguna entrega llega al usuario sin su informe. Si el veredicto es `NO APTO`, se corrige y se vuelve a revisar.

## 11. Backend con Supabase

### Configuración
- Proyecto de Supabase propio para esta demo.
- Variables en `.env.local`, que no se sube al repositorio (los secretos de las Edge Functions van en `supabase/.env` y en los secretos de Supabase):
  - `VITE_SUPABASE_URL`: URL del proyecto.
  - `VITE_SUPABASE_ANON_KEY`: clave pública (anon o publishable). Puede ir en el navegador solo porque las políticas RLS limitan lo que cada usuario puede leer o escribir.
- La clave `service_role` **no** se usa en el frontend ni en el repositorio.
- `.env.example` documenta los nombres de las variables sin valores.

### Tabla `clientes`
Una fila por cuenta registrada. Contiene datos personales.

| Columna | Tipo | Notas |
|---|---|---|
| id | uuid, PK | Igual al id de `auth.users`. |
| nombre | text, obligatorio | |
| apellidos | text, obligatorio | |
| email | text, único, obligatorio | Copia del email de la cuenta. |
| telefono | text, opcional | |
| calle | text | |
| codigo_postal | text | 5 dígitos. |
| ciudad | text | |
| provincia | text | |
| pais | text | Por defecto `ES`. |
| acepta_newsletter | boolean | Por defecto `false`. |
| privacidad_aceptada_at | timestamptz, obligatorio | Fecha y hora del consentimiento. |
| created_at | timestamptz | Por defecto `now()`. |

### Tabla `compras`
Una fila por pedido confirmado.

| Columna | Tipo | Notas |
|---|---|---|
| id | uuid, PK | |
| cliente_id | uuid, FK a `clientes.id`, obligatorio | `on delete restrict`: no se borran pedidos al borrar un cliente. |
| referencia | text, único | Formato `FQ-AAAA-NNNN`. |
| estado | text | `confirmada`, `enviada`, `entregada`, `cancelada`. En esta fase, solo `confirmada`. |
| subtotal_eur | numeric(10,2) | |
| gastos_envio_eur | numeric(10,2) | |
| total_eur | numeric(10,2) | |
| envio_nombre, envio_direccion, envio_codigo_postal, envio_ciudad, envio_provincia | text | Copia de la dirección usada en ese pedido. Cambiar la dirección del perfil no modifica pedidos anteriores. |
| created_at | timestamptz | |

### Tabla `compra_lineas`
Una fila por artículo de cada compra.

| Columna | Tipo | Notas |
|---|---|---|
| id | uuid, PK | |
| compra_id | uuid, FK a `compras.id` | `on delete cascade`. |
| producto_id | text | Id de `src/data/products.ts`. |
| nombre_producto | text | Nombre en el momento de la compra. |
| talla | text | |
| color | text | |
| cantidad | integer | Mayor que 0. |
| precio_unitario_eur | numeric(10,2) | Precio en el momento de la compra. Los productos viven en el código, así que el precio se guarda aquí. |

Se usan tres tablas para poder contar ventas por producto.

### Tablas del chat
- `chat_conversaciones`: una fila por conversación con el asistente. `cliente_id` es nulo si el visitante no había iniciado sesión. Guarda también una huella irreversible de la IP, usada solo para los límites de uso.
- `chat_mensajes`: los mensajes de cada conversación, que el servidor lee como historial.
- RLS activado y **sin políticas**: solo accede `service_role` desde la Edge Function `chat`. Conservación de 12 meses con `purgar_chat_antiguo` (pendiente de programar).

### Autenticación
- Supabase Auth con email y contraseña. Confirmación de email activada.
- La contraseña la gestiona Supabase Auth y no se copia a ninguna tabla.
- Recuperación de contraseña por email.
- El alta en Auth y la fila en `clientes` se crean juntas. Si falla la fila, se deshace el alta y se muestra un error claro.

### Políticas RLS (Row Level Security), obligatorias en todas las tablas
- `clientes`: un usuario lee y actualiza solo su fila (`id = auth.uid()`) e inserta solo la suya en el registro.
- `compras`: un usuario lee sus compras (`cliente_id = auth.uid()`). No puede insertar, actualizar ni borrar: solo las crea el servidor (`stripe-webhook`) tras el pago.
- `compra_lineas`: solo lectura, y solo si la compra asociada es del usuario.
- `checkout_pendientes`: sin políticas; solo accede `service_role` desde las Edge Functions.
- Ninguna tabla es pública ni admite lectura anónima.
- Verificar con dos cuentas de prueba que una no ve los datos de la otra.

### Flujos de datos
- **Registro:** formulario → Supabase Auth → fila en `clientes`.
- **Compra:** checkout con sesión iniciada → la Edge Function `crear-checkout` recalcula los precios en el servidor y guarda el pedido en `checkout_pendientes` → pago en Stripe Checkout (modo pruebas) → `stripe-webhook` verifica la firma y llama a `registrar_compra_pagada`, que crea la compra y sus líneas en una sola transacción, de forma idempotente por `stripe_session_id` → confirmación con referencia → vaciado del carrito local. Así una compra nunca queda a medias ni se duplica. Las migraciones están en `supabase/migrations/`.
- **Eliminar cuenta:** borra la fila de `clientes` y la cuenta de Auth. Las compras se conservan anonimizadas (cliente desvinculado) por obligaciones fiscales. *Confirmar con asesoría legal.*

### Privacidad y cumplimiento (RGPD / LOPDGDD)
- Casilla de privacidad obligatoria en el registro, con la fecha guardada en `privacidad_aceptada_at`.
- Casilla de newsletter separada y opcional.
- Página de privacidad con finalidad, base legal, plazos de conservación y derechos (acceso, rectificación, supresión, oposición y portabilidad), con un email de contacto.
- En `/cuenta`, el cliente puede ver y corregir sus datos y eliminar su cuenta.
- El texto legal es ficticio y está marcado como demo. Antes de usar la web con clientes reales, un abogado debe revisarlo.
- Las pruebas usan datos ficticios. No se introducen datos personales de terceros reales.

## 12. Imágenes de producto con GPT Image 2.0

Las 40 fotografías principales de producto las genera y revisa el agente [generation-image](.claude/agents/generation-image.md): modelo, clave de `.env.local`, estilo visual, personas sintéticas, perspectivas, plantilla de prompt, fases, post-proceso, control de calidad y coste. Este PRD no repite esa especificación. Límites obligatorios: **máximo 40 imágenes principales, máximo 1,5 intentos por imagen de media (60 generaciones) y calidad media como máximo, nunca alta.** Además hay 17 vistas extra de galería (`-2`, `-3`) con cupo propio, descritas en el agente.

- Las imágenes de marca y el logotipo los genera el agente [branding](.claude/agents/branding.md) con la misma clave.
- Salidas: `public/img/products/{id}.webp`. Cada producto de `src/data/products.ts` apunta a su imagen en el campo `image`.

## 13. Nota de diseño: capa premium
Se añadieron (sin cambiar rutas ni datos) menú móvil, tarjeta de producto compartida (`TarjetaProducto`), acordeones y bloque de confianza en la ficha, chips de filtros activos y revelado al hacer scroll. Ver `docs/guia-marca.md`.

## 14. Nota: página `/ofertas` y regla de precios
Ruta `/ofertas` (menú principal, menú móvil y pie): oferta flash de 24 horas (5 productos, cuenta atrás hasta las 00:00 hora de Madrid, se renueva a diario) y descuentos de temporada (filtros por categoría y porcentaje). Descuentos en `src/data/ofertas.ts` (15-35 %); el precio efectivo (`precioEfectivo`) es el único que se usa en tarjetas, ficha, filtros de categoría, cesta, total, envío gratuito (150 €) y pedido. Cuenta atrás en `src/hooks/useCuentaAtras.ts`; estilos en `src/styles/ofertas.css`. Ofertas ficticias, con aviso visible; sin falsa escasez.

- Composición, cuidados, origen y altura/talla del modelo de cada ficha (`src/data/detalles.ts`) son datos ficticios de demostración; las alturas corresponden a las personas sintéticas del reparto. Sin modelo visible (calzado, cinturón, pañuelo, calcetines, gafas) no se indica altura.


## 15. Internacionalización

- Sistema propio y ligero, sin dependencias: `src/i18n/IdiomaContext.tsx` (proveedor, `useIdioma()` con `t`, `datos`, `euros`, `euros2`, `fecha`, `numero`; `useTitulo()`), `es.ts` (diccionario base y tipo `Diccionario`), `en.ts`, `datos.en.ts` y `detalles.en.ts` (nombres, descripciones, materiales, colores, tiendas y detalles de producto por id o texto original) y `idiomas.ts` (registro).
- Idioma por defecto: español. Se detecta `navigator.languages` la primera vez y se guarda en `localStorage` (`fq-idioma`). Se actualizan `<html lang>`, `<title>` y la meta descripción. Las rutas no cambian por idioma.
- Selector: `SelectorIdioma` (grupo segmentado hasta 3 idiomas; desplegable si hay más). Estilos en `src/styles/idioma.css`.
- Los datos guardados (cesta, pedidos en Supabase) mantienen el formato estable en español (id, talla, color, nombre de producto); solo se traducen al mostrarse. El contenido de Supabase y de los usuarios no se traduce.
- Añadir un idioma: crear `xx.ts` con `Diccionario`, opcionalmente un paquete de datos, ampliar `Idioma` e `IDIOMAS`.

## 16. Valoraciones y reseñas (ficticias)

Cada ficha muestra estrellas, nota media y recuento junto al título (enlace a `#resenas`, también `/producto/:id#resenas`), y una sección de reseñas con desglose por estrellas, filtro, orden, "Útil" local y paginación. Las tarjetas muestran una versión pequeña. Todo es ficticio y de demostración (`src/data/resenas.ts`, `src/data/resenasDatos/`); la media y el recuento se calculan de la distribución por estrellas de cada producto. No se marcan como datos estructurados para buscadores.
