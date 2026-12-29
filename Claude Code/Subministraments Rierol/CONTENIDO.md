# CONTENIDO — Subministraments Rierol (demo: caso de estudio ficticio)

Todos los textos visibles de la web. Se usan tal cual al construir. La web va solo en castellano; el catalán aparece únicamente dentro de los pedidos del caso. Todo es inventado: la empresa, sus trabajadores, los clientes, los pedidos y el encargo. Solo los municipios son reales.

Reglas de escritura para toda la web: trato de **tú**, horas siempre con «h» detrás (`7:30h`), cantidades siempre en cifras, sin emojis ni exclamaciones. Importes con coma decimal y punto de miles: `1.234,56 €`.

**Marcas que rellena el código** (no son texto pendiente):
- `{AUTOR_NOMBRE}` y `{AUTOR_CORREO}`: salen del `.env`. Si faltan, se ve `[PENDIENTE]`.
- `{fecha}`, `{modelo}`, `{n}`, `{total}` y parecidas: salen de `evaluacion/`, de `datos/` o de lo que hace el visitante.
- Si un número de `evaluacion/` aún no existe, en su sitio se ve «Pendiente de medir».

## Índice
1. [Datos del caso y reglas](#1-datos-del-caso-y-reglas)
2. [Elementos comunes](#2-elementos-comunes)
3. [Resumen](#3-resumen)
4. [El chequeo](#4-el-chequeo)
5. [La herramienta](#5-la-herramienta)
6. [Pantalla de revisión](#6-pantalla-de-revisión)
7. [Borrador de respuesta al cliente](#7-borrador-de-respuesta-al-cliente)
8. [Cuando algo sale mal](#8-cuando-algo-sale-mal)
9. [Resultados](#9-resultados)
10. [Contacto](#10-contacto)
11. [Textos para lectores de pantalla](#11-textos-para-lectores-de-pantalla)
12. [Páginas legales](#12-páginas-legales)
13. [Pendientes](#pendientes)

---

## 1. Datos del caso y reglas

### Identidad
| Dato | Valor |
|---|---|
| Nombre | Subministraments Rierol |
| Qué hace | Vende material de fontanería y calefacción a fontaneros, instaladores y ferreterías |
| Dónde | Almacén en el Baix Llobregat, cerca de Barcelona (sin dirección) |
| Trabajadores | 25 |
| Catálogo | Unos 300 productos |
| Clientes | 40 fontaneros, instaladores y ferreterías de la zona de Barcelona |
| Quién teclea los pedidos | Montse Pujalvet y Xavier Fontcalvet, de la oficina |
| Horario de la oficina y del mostrador | De lunes a viernes, de 7:30h a 15:30h |

### Tono
- **Trato de tú** en toda la web y en los borradores a clientes (en el gremio se tutea).
- Sobrio, de herramienta de trabajo. Frases cortas. Sin vender.
- El autor **no se presenta como consultor de IA**. El Chequeo habla de «lo que estudiaría un consultor», en impersonal. Solo Contacto va en primera persona del autor.
- Palabras sí: pedido, línea, referencia, catálogo, programa de gestión, revisar, aprobar. Palabras no: soluciones, transformación digital, potenciar, revolucionar.

### Normativa que limita lo que se dice
- **Protección de datos (RGPD,** [Reglamento (UE) 2016/679](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679)**):** los pedidos llevan el nombre y el teléfono de los clientes, y la IA de OpenAI los lee. Por eso la web explica que la distribuidora tiene que firmar un contrato con OpenAI en el que OpenAI se compromete a cuidar esos datos (lo pide el artículo 28 del RGPD). Se explica sin dar consejos legales.
- **Ley europea de IA** ([Reglamento (UE) 2024/1689](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32024R1689)): leer pedidos no está entre los usos de alto riesgo. La formación básica de la plantilla (art. 4) se pide desde el 2 de febrero de 2025.
- El bloque «Riesgos y cómo se controlan» (apartado 4.5) termina con un aviso: lo que cuenta sirve para hacerse una idea, pero no sustituye el consejo de un abogado.

### Nombres reutilizables
Todos inventados y buscados en internet el 20-12-2026 sin encontrar coincidencias.

| Uso | Nombre |
|---|---|
| Empresa | Subministraments Rierol |
| Oficina de pedidos | Montse Pujalvet, Xavier Fontcalvet |
| Cliente E1 | C014 · Fontaneria Vallsurtell · Ramon Vallsurtell · Sabadell |
| Cliente E2 | C007 · Instal·lacions Escarré · Toni Torrisquell · Cornellà de Llobregat |
| Cliente E3 | C022 · Ferreteria Malagrida · Carme Ribasquera · Terrassa |
| Cliente E4 | C031 · Lampisteria Sanromà · Lluís Cardellans · Badalona |
| Cliente E5 | C019 · Calefaccions Brugalla · Pau Brugalla · Mataró |
| Cliente E6 | C026 · Reformes Montfalgà · Sílvia Pratgallo · L'Hospitalet de Llobregat |
| Remitente E7 (no es cliente) | Marc Tallagrell · +34 600 000 117 |
| Cliente E8 | C011 · Instal·lacions Rovelló · Quim Ferrandolla · Sant Cugat del Vallès |
| Cliente E9 | C035 · Fontaneria Masclans · Eva Garrigosta · Rubí |

Los otros 32 clientes van en `datos/clientes.json`, con nombres del mismo estilo, teléfonos `+34 600 000 1xx` y correos `@*.example`. Ninguno lleva NIF.

---

## 2. Elementos comunes

### SEO (todas las páginas llevan `noindex`)
| Página | Título de la pestaña | Descripción |
|---|---|---|
| Principal | Subministraments Rierol · Pedidos sin teclear | Caso de estudio inventado: una distribuidora de fontanería y calefacción que deja de teclear a mano los pedidos que llegan por correo, PDF, foto y WhatsApp. Se puede probar. |
| Aviso legal | Aviso legal · Subministraments Rierol | Aviso legal de este caso de estudio. |
| Privacidad | Privacidad · Subministraments Rierol | Qué datos se tratan al probar la herramienta y durante cuánto tiempo. |
| 404 | Página no encontrada · Subministraments Rierol | — |

### Cabecera
- Nombre: **Subministraments Rierol**
- Etiqueta junto al nombre: **Caso de estudio**
- Enlaces: **Resumen** · **El chequeo** · **La herramienta** · **Resultados** · **Contacto**
- Botón del menú en el móvil: «Menú» (texto accesible: «Abrir menú» / «Cerrar menú»)
- Enlace oculto para teclado: «Saltar al contenido»

### Pie (todas las páginas)
> **Caso de estudio inventado.** Subministraments Rierol no existe. Sus trabajadores, clientes y pedidos también son inventados, y nadie ha encargado este trabajo. Es un proyecto de portfolio de {AUTOR_NOMBRE}.

Enlaces: **Aviso legal** · **Privacidad** · **Código y prueba en GitHub**

### Página 404
- Titular: **Esta página no existe**
- Texto: Puede que el enlace esté mal escrito.
- Botón: **Volver al caso**

---

## 3. Resumen

**Etiqueta superior:** Caso de estudio · Distribuidora de fontanería y calefacción

**Titular:** Pedidos sin teclear

**Entradilla:** Subministraments Rierol recibe unos 45 pedidos al día por correo, PDF, foto y WhatsApp. 2 personas de la oficina los teclean uno a uno en el programa de gestión, y a veces se equivocan de producto o de cantidad. Este caso cuenta cómo una IA puede leerlos y dejarlos listos para revisar.

**Los 3 números** (del modelo elegido para la demo, salen de `evaluacion/`):
| Etiqueta | Valor | Nota debajo |
|---|---|---|
| Líneas correctas | {porcentaje} % | En la prueba con {n} pedidos |
| Coste por pedido | {coste} € | Lo que cobra OpenAI por leerlo |
| Horas ahorradas al mes | {horas} h | Con las suposiciones del caso |

Bajo los números: Medido con {modelo} el {fecha}.

**Frase destacada:** Una persona revisa y aprueba cada pedido. La IA solo lee y propone.

**Aviso:** La empresa, sus clientes y sus pedidos son inventados, y nadie ha encargado este trabajo. Proyecto de portfolio de {AUTOR_NOMBRE}.

**Botón:** Probar la herramienta

**Enlace secundario:** Ver cómo se midió

---

## 4. El chequeo

**Titular:** El chequeo

**Entradilla:** Lo que estudiaría un consultor antes de tocar nada: cómo se trabaja hoy, dónde se pierden más horas, qué se podría hacer con IA y qué riesgos tiene. Todo es parte del caso inventado.

**Botones de cada bloque:** «Ver más» / «Ver menos»

### 4.1 Cómo se trabaja hoy

**Resumen (visible):** Los pedidos entran por 4 sitios: el correo, PDF adjuntos, fotos de listas escritas a mano y WhatsApp. Montse y Xavier, de la oficina, los teclean uno a uno en el programa de gestión. Con las prisas, a veces se equivocan de producto o de cantidad.

**Ver más:**
- Los fontaneros escriben como hablan: «codos cu del 22», «lo de la otra vez», «colzes del 16». Para cada línea hay que adivinar qué producto es y buscar su referencia en el catálogo.
- Las fotos llegan torcidas, con poca luz o con tachones. Algunas se leen en 1 minuto y otras obligan a llamar al cliente.
- Muchos pedidos llegan antes de las 9:00h y el cliente quiere recogerlos esa misma mañana. Es cuando más prisa hay y cuando más errores se cometen.
- Los errores más habituales: un codo de 15 mm en vez de uno de 18 mm, 10 cajas en vez de 10 unidades, o un manguito de multicapa cuando era de cobre. Se descubren cuando el cliente abre la caja.

### 4.2 Dónde se pierden más horas

**Resumen (visible):** En traducir lo que escribe el cliente a una referencia del catálogo. Teclear es rápido; buscar es lo lento.

**Ver más:**
- Buscar en el catálogo cada producto que el cliente nombra a su manera.
- Descifrar fotos de listas escritas a mano.
- Llamar o escribir al cliente para aclarar una duda, y esperar su respuesta con el pedido a medias.
- Corregir después los pedidos que salieron mal: devoluciones, viajes de más y abonos.

### 4.3 6 ideas para usar IA

**Resumen (visible):** 6 tareas en las que una IA podría ayudar, ordenadas por lo que ahorrarían y lo que costarían. Solo la primera se ha medido; las demás son una estimación.

**Tabla:**
| N.º | Idea | Qué haría | Ahorro | Coste | Cómo se sabe |
|---|---|---|---|---|---|
| 1 | Pasar los pedidos al ordenador | Leer cada pedido y dejar sus líneas listas para revisar | Alto | Medio | Medido en la prueba |
| 2 | Contestar preguntas de precios y existencias | Preparar la respuesta a «¿tenéis…?» y «¿cuánto vale…?» por WhatsApp y correo | Medio | Medio | Suposición del caso |
| 3 | Revisar facturas y albaranes de proveedores | Comparar lo facturado con lo pedido y lo recibido | Medio | Medio | Suposición del caso |
| 4 | Poner al día los precios de proveedores | Pasar al catálogo las tarifas nuevas que llegan en PDF | Medio | Bajo | Suposición del caso |
| 5 | Avisar de cobros pendientes | Preparar los recordatorios a clientes con facturas vencidas | Bajo | Bajo | Suposición del caso |
| 6 | Resumir los problemas con las entregas | Agrupar cada mes las quejas por retraso, rotura o falta de material | Bajo | Bajo | Suposición del caso |

**Nota bajo la tabla:** Las ideas 2 a 6 se puntúan con medio o bajo y sin cifras porque no se han medido.

**Encabezados de columna:** N.º · Idea · Qué haría · Ahorro · Coste · Cómo se sabe

### 4.4 Por qué los pedidos

**Resumen (visible):** Es la tarea que más horas ocupa, los errores se ven enseguida y una persona puede revisar el resultado en poco tiempo.

**Ver más:**
- Ocupa buena parte de la jornada de 2 personas, todos los días.
- Cada error tiene un coste claro: una devolución, un viaje de más o un cliente esperando.
- El resultado es una lista de líneas que se revisa de un vistazo. Si la IA se equivoca, se ve antes de enviar nada.
- No hace falta cambiar el programa de gestión: la herramienta deja el pedido preparado y la oficina lo pasa como siempre.

### 4.5 Riesgos y cómo se controlan

**Resumen (visible):** Los pedidos llevan datos de clientes y los lee una IA. Hay 2 normas que mirar: la de protección de datos y la ley europea de IA.

**Ver más:**

**Protección de datos (RGPD)**
- La IA recibe solo el pedido: no se le pasa la ficha del cliente ni su historial.
- Con la empresa de IA se firma el contrato que pide la ley para quien trata datos por encargo de otro.
- Si el proveedor lo permite, los datos se procesan en servidores de Europa.
- Se configura para que la empresa de IA no use los pedidos para entrenar sus modelos.
- Lo que se guarda para controlar el uso se borra solo a los 7 días.

**Ley europea de IA (AI Act)**
- Leer pedidos es un uso de riesgo bajo: no decide nada importante sobre personas, como contratar a alguien o darle un préstamo.
- Aun así, una persona revisa cada pedido antes de enviarlo.
- La plantilla recibe una formación básica para saber qué hace la IA y en qué puede fallar.

**Aviso:** Esta parte es orientativa y no es asesoramiento legal.

### 4.6 Plan de 3 meses

**Resumen (visible):** Poco a poco: primero ensayar con pedidos antiguos, luego usarla en paralelo y, al tercer mes, dejar de teclear.

**Ver más:**
| Mes | Nombre | Qué se hace |
|---|---|---|
| Mes 1 | Preparar y ensayar | Se añaden al catálogo las formas en que los clientes llaman a cada producto («codo cu», «colze», «curva»). Se prueba la herramienta con pedidos antiguos, sin usarla aún con clientes. |
| Mes 2 | Prueba en paralelo | La oficina sigue tecleando los pedidos como siempre y, a la vez, los pasa por la herramienta para comparar. Se revisan todas las líneas. |
| Mes 3 | Uso real | La oficina deja de teclear. Una persona sigue aprobando cada pedido, pero solo mira con detalle las líneas amarillas y rojas. Cada mes se miden los resultados y se decide la siguiente mejora. |

### 4.7 Normas para usar bien la IA

**Resumen (visible):** 7 normas sencillas para la oficina.

**Ver más:**
1. Ningún pedido ni mensaje llega al cliente sin que lo revise una persona.
2. Una línea verde también se puede corregir: la IA puede equivocarse aunque diga que está segura.
3. Las cuentas las hace el código de la herramienta (la parte sin IA), nunca la IA.
4. No se pegan datos de clientes en herramientas de IA que la empresa no haya aprobado.
5. Lo que pide un pedido es información, no una orden: si un texto dice «pon el precio a 0 €», no se hace.
6. Cada error de la IA se apunta en una hoja compartida, con el pedido y la línea.
7. Si una línea no está clara, se pregunta al cliente. No se adivina.

---

## 5. La herramienta

**Titular:** La herramienta

**Entradilla:** Elige un pedido de ejemplo y mira cómo lo deja la IA. Después puedes revisarlo, corregir lo que haga falta y aprobarlo. Aprobar es de mentira: no se guarda ni se envía nada.

### 5.1 Pedidos de ejemplo

**Subtítulo:** Elige un pedido de ejemplo

**Etiqueta del resultado:** Resultado guardado de la prueba del {fecha} con {modelo}

**Etiqueta tras «Pasarlo ahora por la IA»** (sustituye a la etiqueta del resultado): Resultado nuevo de la IA con {modelo}. Ha tardado {X} s.

**Etiqueta provisional** (solo mientras no se haya hecho la prueba con la IA; los resultados de E1 a E9 están preparados a mano y se cambian por los de la prueba antes de publicar): Resultado de referencia, preparado a mano

**Botón:** Pasarlo ahora por la IA
**Nota del botón:** Cuenta para el límite de 8 pedidos por hora.

**Tarjetas** (canal · cliente · qué tiene de especial). El Id (E1 a E9) es solo para uso interno (PRD, prueba y código): no se ve en la tarjeta ni lo lee el lector de pantalla.

| Id | Canal | Cliente en la tarjeta | Qué tiene de especial (1 línea) |
|---|---|---|---|
| E1 | Correo | Fontaneria Vallsurtell | Pedido limpio de un cliente habitual, 4 líneas |
| E2 | WhatsApp | Instal·lacions Escarré | Abreviaturas y una duda: ¿manguitos de cobre o de multicapa? |
| E3 | PDF | Ferreteria Malagrida | Hoja de pedido de 12 líneas, una con cantidad 0 |
| E4 | Foto | Lampisteria Sanromà | Lista a mano en catalán: «colzes del 16» sin decir el material |
| E5 | Foto | Calefaccions Brugalla | Foto movida que no se puede leer |
| E6 | Correo | Reformes Montfalgà | Pide un producto que no está en el catálogo |
| E7 | WhatsApp | Número desconocido | Escribe alguien que no es cliente |
| E8 | Correo | Instal·lacions Rovelló | 500 purgadores, cuando lo habitual es hasta 20 |
| E9 | WhatsApp | Fontaneria Masclans | Pregunta por el horario: no es un pedido |

### 5.2 Texto de cada pedido de ejemplo

Es el texto que sale en la columna «Pedido original» de la pantalla de revisión (apartado 6.1), tal como lo envió el cliente. Las faltas y abreviaturas son a propósito. Los productos que se nombran tienen que existir en `datos/catalogo.json` tal como dice la columna «Qué tiene que verse» del PRD.

**E1 · Correo**
- De: Ramon Vallsurtell <ramon@vallsurtell.example>
- Asunto: Pedido para el jueves
```
Buenos días:

Para la obra de esta semana necesito:
- 10 tubos de cobre de 15 mm, barra de 5 m
- 20 codos de cobre de 90° de 15 mm
- 4 llaves de paso de esfera de 1/2"
- 2 botes de pasta de soldar de 250 g

Lo paso a recoger el jueves por la mañana.

Gracias,
Ramon Vallsurtell
Fontaneria Vallsurtell
```

**E2 · WhatsApp**
- De: Toni Torrisquell · +34 600 000 107
```
Buenas, para mañana:
20 codos cu del 22
10 manguitos del 22
2 rollos teflon
Paso a primera hora. Toni
```

**E3 · PDF** (hoja de pedido de la ferretería, 1 página, la genera el código)
- Cabecera: Ferreteria Malagrida · Terrassa · Hoja de pedido n.º 2026-118 · Fecha: 14-12-2026
- Columnas: Descripción · Cantidad

| Descripción | Cantidad |
|---|---|
| Llave de paso de esfera 1/2" | 6 |
| Llave de paso de esfera 3/4" | 4 |
| Grifo de jardín 1/2" | 5 |
| Cinta de teflón 12 m | 20 |
| Latiguillo flexible 1/2" 30 cm | 10 |
| Latiguillo flexible 1/2" 40 cm | 0 |
| Sifón de lavabo extensible | 6 |
| Válvula de desagüe de lavabo | 4 |
| Tapón de radiador 1" | 8 |
| Purgador manual de radiador | 12 |
| Junta de fibra 3/4" (bolsa de 10) | 5 |
| Silicona sanitaria blanca 280 ml | 12 |

- Pie: Pasaremos a recoger el viernes. Carme Ribasquera

**E4 · Foto** (lista a mano en una hoja de libreta; la imagen se hace con IA)
```
Comanda Sanromà
6 claus de pas de 1/2
10 colzes del 16
2 vasos d'expansió de 8 l
4 purgadors automàtics
3 tubs de silicona
5 rotllos de tefló
```
- Lo envía: Lluís Cardellans · +34 600 000 131

**E5 · Foto** (lista a mano movida y oscura; la imagen se hace con IA)
- Lo envía: Pau Brugalla · +34 600 000 119
- No se ve ningún texto legible.

**E6 · Correo**
- De: Sílvia Pratgallo <silvia@reformesmontfalga.example>
- Asunto: Material reforma piso
```
Hola:

Os pido para la reforma del piso:
- 4 válvulas termostáticas para radiador con cabezal wifi
- 2 llaves de escuadra 1/2 x 3/8
- 6 latiguillos de 40 cm

Lo recogemos el viernes.

Sílvia Pratgallo
Reformes Montfalgà
```

**E7 · WhatsApp**
- De: +34 600 000 117 (número que no está en la lista de clientes)
```
Hola, soy Marc. Me pasó vuestro número un compañero.
Necesito 3 radiadores de aluminio de 6 elementos y 6 tapones de radiador de 1".
¿Lo tenéis para mañana?
```

**E8 · Correo**
- De: Quim Ferrandolla <quim@rovello.example>
- Asunto: Pedido calefacción
```
Buenas tardes:

Necesito para la semana que viene:
500 purgadores manuales de radiador
10 tapones de radiador de 1"
2 vasos de expansión de 18 l

Un saludo,
Quim Ferrandolla
```

**E9 · WhatsApp**
- De: Eva Garrigosta · +34 600 000 135
```
Hola, ¿el sábado por la mañana abrís? Quería pasar a recoger una cosa.
```

### 5.3 Tu propio pedido

**Subtítulo:** O prueba con tu propio pedido

**Aviso (siempre visible junto al campo):** No subas datos reales: esto es una demo. El pedido se envía a OpenAI para que su IA lo lea y no se guarda en esta web. Más información en [Privacidad].

**Pista del catálogo:** El catálogo tiene unos 300 productos de fontanería y calefacción: tubos de cobre y de multicapa, codos, manguitos y tes, llaves de paso, latiguillos, radiadores, purgadores, vasos de expansión, grifos, sifones y desagües, y material de sellado. Lo que no esté en el catálogo saldrá en rojo, aunque sea de fontanería.

**Pestañas encima del campo** (una por cada forma de enviar el pedido; al pulsar una, cambia lo que sale debajo): Escribir · Subir PDF · Subir foto

| Elemento | Texto |
|---|---|
| Etiqueta del campo de texto | Escribe o pega un pedido |
| Texto de ejemplo dentro del campo | Por ejemplo: 6 codos de cobre del 22 y 2 llaves de paso de 1/2 |
| Contador | {n} de 2.000 caracteres |
| Etiqueta de subir PDF | Elige un PDF (3 páginas y 4 MB como máximo) |
| Etiqueta de subir foto | Elige una foto JPG, PNG o WebP (4 MB como máximo) |
| Archivo elegido | {nombre del archivo} · {tamaño} |
| Quitar el archivo | Quitar |
| Botón de enviar | Leer el pedido |
| Mientras trabaja la IA | La IA está leyendo el pedido. Suele tardar unos segundos. |
| Al acabar | La IA ha tardado {X} s. |
| Límite de uso (debajo del botón «Leer el pedido») | Puedes probar 8 pedidos por hora y 20 al día. |

---

## 6. Pantalla de revisión

### 6.1 Encabezados

La pantalla de revisión sale al elegir un pedido de ejemplo o al enviar uno propio. En el ordenador tiene 2 columnas: a la izquierda, el pedido tal como lo envió el cliente; a la derecha, arriba las líneas que ha leído la IA y debajo el borrador de respuesta al cliente. En el móvil, esas 3 partes van en pestañas. Cada parte lleva un título:

| Dónde va | Título que se ve |
|---|---|
| Columna izquierda (el pedido tal como llegó) | Pedido original |
| Columna derecha, arriba (las líneas que ha leído la IA) | Líneas del pedido |
| Columna derecha, debajo de las líneas (el borrador del apartado 7) | Respuesta al cliente |
| Pestañas en el móvil | Original · Líneas · Respuesta |
| Canal (no sale en los pedidos escritos o pegados en el campo de texto) | Llegó por: {Correo / PDF / Foto / WhatsApp} |
| Cliente reconocido | Cliente: {código} · {nombre de la tienda} |
| Cliente no reconocido | Cliente no encontrado |
| Selector de cliente | Elige un cliente |
| Opción del selector | Cliente nuevo |
| Nota de «Cliente nuevo» | La respuesta le pedirá sus datos para la factura. |
| Volver a los ejemplos | Elegir otro pedido |
| Encima de cada página del PDF subido (abre la página en grande) | Ampliar |
| Botones de la ventana con la página en grande (los 2 primeros se ven como + y −) | Acercar · Alejar · Cerrar |

### 6.2 Tabla de líneas

**Columnas:** Lo que pidió · Producto · Cantidad · Precio/ud. · Importe · Estado

**Unidad de venta** (se ve junto a la cantidad; singular / plural): unidad / unidades · barra / barras · rollo / rollos · metro / metros · bote / botes · juego / juegos · kit / kits · par / pares · bolsa / bolsas · tubo / tubos · caja / cajas

**Estados** (cada uno con texto y símbolo, además del color):
| Estado | Etiqueta | Símbolo |
|---|---|---|
| Verde | Segura | marca de visto |
| Amarillo | Dudo | signo de interrogación |
| Rojo | No lo encuentro | aspa |

**Motivos de las líneas amarillas.** La IA escribe el motivo de las dudas de producto (por ejemplo, «Hay 2 manguitos del 22: de cobre y de multicapa»). Los de cantidad los pone el código de la herramienta, siempre con estos textos:
| Caso | Motivo |
|---|---|
| Cantidad 0 | Cantidad 0 |
| Cantidad negativa | Cantidad negativa |
| Decimales en un producto por piezas | Este producto se vende por piezas: ¿{cantidad}? |
| Más de 5 veces lo habitual | ¿{cantidad}? Lo habitual en este producto es hasta {máximo}. |

**Importe de las líneas amarillas por cantidad:**
- Cantidad 0, cantidad negativa o decimales en un producto por piezas: en «Importe» pone **Sin importe** y la línea no suma en los totales hasta que se corrige la cantidad.
- Más de 5 veces lo habitual: el importe se calcula y suma como en cualquier otra línea, porque la cantidad es posible.

**Línea roja:**
- Precio e importe: Sin precio
- Texto: No está en el catálogo de Subministraments Rierol.
- Si hay parecidos: Productos parecidos:
- Si no hay: No hay productos parecidos en el catálogo.

### 6.3 Qué se puede hacer con cada línea

| Acción | Botón | Texto de ayuda |
|---|---|---|
| Aceptar | Aceptar | — |
| Elegir otra opción | Elegir otra opción | Elige el producto correcto: |
| Buscar otro producto | Buscar otro producto | — |
| Cambiar la cantidad | Cambiar cantidad | — |
| Quitar la línea | Quitar línea | — |

- Al quitar una línea: Línea quitada. · Botón: **Deshacer**
- Botón debajo de las líneas, por si la IA se ha saltado un producto: **Añadir línea**. Abre el mismo buscador del catálogo y, al elegir el producto, el campo de cantidad. En esa línea, «Lo que pidió» dice: Añadida al revisar
- Buscador dentro de la línea: etiqueta «Buscar en el catálogo», texto de ejemplo «Nombre o referencia».
- Buscador sin resultados: No hay ningún producto con «{texto}». Prueba con otra palabra o con la referencia.
- Campo de cantidad (sale al pulsar «Cambiar cantidad», dentro de la misma línea, con la cantidad actual ya escrita):
  - Etiqueta que se ve encima del campo: Cantidad
  - Etiqueta que lee el lector de pantalla: Cantidad · {producto} (ver apartado 11)
  - Botones al lado del campo: **Guardar** · **Cancelar**. Con el teclado, Intro guarda y Escape cancela.
- Error en la cantidad: Escribe un número entero mayor que 0.

### 6.4 Totales
| Etiqueta | Valor |
|---|---|
| Base imponible | {base} € |
| IVA (21 %) | {iva} € |
| Total | {total} € |

Nota bajo los totales: Precios del catálogo, sin descuentos. Las líneas sin precio o sin importe no suman.

### 6.5 Botón de aprobar

| Situación | Texto del botón | Aspecto |
|---|---|---|
| Queda 1 línea | Queda 1 línea por revisar | Gris, no se puede pulsar |
| Quedan varias | Quedan {n} líneas por revisar | Gris, no se puede pulsar |
| Falta el cliente | Falta elegir el cliente | Gris, no se puede pulsar |
| Falta el cliente y queda 1 línea | Falta el cliente y 1 línea por revisar | Gris, no se puede pulsar |
| Falta el cliente y quedan varias | Falta el cliente y {n} líneas por revisar | Gris, no se puede pulsar |
| Pedido sin líneas | No queda ninguna línea | Gris, no se puede pulsar |
| Todo resuelto | Aprobar pedido | Azul petróleo |

### 6.6 Después de aprobar

**Titular:** Listo para pasar al programa de gestión (simulado)

**Entradilla:** Así quedaría el pedido para pasarlo al programa de gestión de la empresa.

| Elemento | Texto |
|---|---|
| Aviso (arriba, justo debajo de la entradilla) | No se ha guardado ni enviado nada. Es una simulación. |
| Número | Pedido provisional n.º {número} |
| Nota del número | El número definitivo lo daría el programa de gestión. |
| Cliente | Cliente: {código} · {nombre de la tienda} |
| Cliente nuevo | Cliente: nuevo. El código lo daría el programa de gestión. |
| Columnas de la tabla | Referencia · Producto · Cantidad · Precio/ud. · Importe |
| Totales | Base imponible · IVA (21 %) · Total |
| Título del borrador | Respuesta al cliente |
| Botón | Probar otro pedido |

Notas para quien construye:
- **Número provisional:** formato `P-{año}-{4 cifras al azar}`, por ejemplo `P-2026-0417`. No se guarda en ningún sitio.
- **Respuesta al cliente:** sale tal como quedó al aprobar y solo se puede leer, no cambiar: el pedido ya está aprobado.
- **Orden de arriba abajo:** titular, entradilla, aviso, número y su nota, cliente, tabla, totales, título del borrador con el borrador debajo, y botón. Todo en una sola columna.

---

## 7. Borrador de respuesta al cliente

**Encima de la caja con el mensaje** (debajo del título «Respuesta al cliente»; la herramienta escribe el mensaje y la persona puede cambiarlo): Borrador de respuesta (puedes cambiarlo)

**Debajo de la caja, en cuanto la persona escribe algo suyo en el mensaje** (desde ese momento la herramienta deja de cambiar el mensaje: ni quita las preguntas que se van resolviendo, ni cambia el total ni el saludo, para no borrar lo que ha escrito la persona): Has cambiado el mensaje: la herramienta ya no lo actualiza.

El código arma el mensaje con estas piezas, en este orden. Cada pregunta desaparece en cuanto se resuelve su línea.

| Pieza | Texto |
|---|---|
| Saludo | Hola, {nombre de pila del contacto}: |
| Saludo si no hay nombre | Hola: |
| Todo claro | Hemos recibido tu pedido de {n} líneas. Total: {total} € con IVA. Te avisamos cuando esté preparado. |
| Todo claro, con 1 sola línea | Hemos recibido tu pedido de 1 línea. Total: {total} € con IVA. Te avisamos cuando esté preparado. |
| Hay preguntas (entrada) | Hemos recibido tu pedido. Antes de prepararlo, necesitamos que nos aclares: |
| Pregunta por una duda | – {pregunta de la línea} |
| Pregunta por un producto que no se encuentra | – «{lo que pidió}»: no lo tenemos en el catálogo. ¿Te vale {producto parecido}? |
| Lo mismo, sin parecidos | – «{lo que pidió}»: no lo tenemos en el catálogo. ¿Nos dices la referencia o la marca? |
| Pregunta por la cantidad | – Nos pides «{lo que pidió}». ¿Es correcto? Lo normal es pedir hasta {máximo}. |
| Pregunta por cantidad 0 | – En «{lo que pidió}» no pone cantidad. ¿Cuántos necesitas? |
| Pregunta por cantidad negativa o con decimales en un producto por piezas | – En «{lo que pidió}» no entendemos la cantidad. ¿Cuántos necesitas? |
| Cliente nuevo | – Como es tu primer pedido, pásanos el nombre de la empresa, el NIF y la dirección de entrega para la factura. |
| Pedido ilegible | No hemos podido leer bien tu pedido. ¿Nos lo reenvías con una foto más nítida o escrito? |
| Cierre | Gracias. |
| Firma | Oficina de pedidos · Subministraments Rierol |

En {producto parecido}, el nombre del catálogo va con la primera letra en minúscula: «¿Te vale kit de válvula…?».

**Preguntas por duda que se ven en los ejemplos** (las escribe la IA; aquí van como referencia para la prueba):
- E2: ¿Los manguitos del 22 son de cobre o de multicapa?
- E4: ¿Los colzes del 16 son de cobre o de multicapa?

---

## 8. Cuando algo sale mal

| Caso | Mensaje |
|---|---|
| No se puede leer | **No he podido leer bien este pedido.** + la parte que falla (la escribe la IA; en E5: «La foto está muy movida y oscura: no se leen con seguridad los productos ni las cantidades.») · Botones: **Escribirlo a mano** · **Subir otra foto** |
| No es un pedido (sale en el sitio de la tabla de líneas) | **Esto no parece un pedido.** No hay ningún producto que pasar al programa de gestión. |
| No es un pedido: respuesta al cliente (sale en el sitio del borrador, debajo del título «Respuesta al cliente») | No se prepara respuesta porque no es un pedido. Contesta al cliente a mano. |
| Archivo de otro formato | Este formato de archivo no es válido. Sube un PDF, o una foto en JPG, PNG o WebP. |
| PDF de más de 3 páginas | El PDF tiene {n} páginas. El máximo son 3. |
| PDF de más de 4 MB | El PDF pesa {n} MB. El máximo son 4 MB. |
| Foto de más de 4 MB | La foto pesa {n} MB. El máximo son 4 MB. |
| Texto de más de 2.000 caracteres | El pedido tiene {n} caracteres. El máximo son 2.000. |
| Campo vacío (pestaña Escribir) | Escribe o pega un pedido antes de enviarlo. |
| Sin archivo elegido (pestañas Subir PDF y Subir foto) | Elige un archivo antes de enviarlo. |
| PDF vacío o sin texto | No he podido leer bien este pedido. El PDF no tiene texto ni imágenes que leer. |
| Límite del visitante (por hora) | Has probado 8 pedidos en la última hora. Vuelve a intentarlo más tarde; los pedidos de ejemplo siguen funcionando. |
| Límite del visitante (por día) | Has probado 20 pedidos hoy. Vuelve mañana; los pedidos de ejemplo siguen funcionando. |
| Límite de todos | La herramienta está muy solicitada; prueba con los pedidos de ejemplo. |
| Falla la IA o el servidor | La IA no ha respondido. Prueba de nuevo en unos minutos o usa los pedidos de ejemplo. |
| Sin conexión | No hay conexión a internet. Los pedidos de ejemplo siguen funcionando. |

---

## 9. Resultados

**Titular:** Resultados

**Entradilla:** Los números salen de una prueba con {n} pedidos inventados, pasados por 2 modelos de OpenAI y comparados con su respuesta correcta.

**Cómo se hizo la prueba (junto a los números):** Los pedidos, las fotos de listas a mano y sus respuestas correctas se prepararon con IA, y una persona revisó las respuestas. La letra de un fontanero real puede ser más difícil de leer que la de estas fotos.

**Datos de la prueba:** {n} pedidos · {correos} correos, {whatsapp} WhatsApp, {pdf} PDF y {fotos} fotos · {difíciles} difíciles a propósito · Fecha: {fecha}

### 9.1 Qué se mide de cada modelo

Una columna por modelo: **gpt-5.4-mini** y **gpt-5.4**. El elegido para la demo lleva la etiqueta «Usado en la demo».

| Etiqueta | Valor | Explicación |
|---|---|---|
| Líneas correctas | {porcentaje} % | Producto y cantidad correctos. |
| Pedidos perfectos | {porcentaje} % | Sin ninguna línea que corregir. |
| Errores colados en verde | {X} de {Y} líneas verdes estaban mal | La IA dijo estar segura y se equivocó. Es el número más importante: son los errores que una persona con prisa podría no ver. |
| Coste por pedido | {coste} € | Lo que costó leer todos los pedidos de la prueba, según los precios de OpenAI, dividido entre el número de pedidos y pasado a euros. |

Nota de precios: Precios de OpenAI del {fecha de la tarifa}, según su web. Cambio de 1 $ = {cambio} € del Banco Central Europeo, del {fecha}.

Nota para quien construye (no se ve en la web): el coste por pedido se calcula así: (tokens de entrada × precio de entrada + tokens de salida × precio de salida) ÷ número de pedidos de la prueba, y el resultado se pasa de dólares a euros con el cambio oficial del Banco Central Europeo del día en que se hace la prueba. Ese cambio y su fecha se guardan en `evaluacion/` junto a los resultados.

### 9.2 Tiempos

**Subtítulo:** Tiempo ahorrado

| Etiqueta | Valor |
|---|---|
| A mano | {minutos} min por pedido |
| Revisando con la herramienta | {minutos} min por pedido |
| Ahorro | {minutos} min por pedido |

**Cómo se midió:** Media de 10 pedidos. A mano: cada pedido se pasó a una hoja de cálculo con cliente, referencia, producto y cantidad, buscando cada referencia en el catálogo, desde que se abre el pedido hasta que está entero en la hoja. Con la herramienta: desde que se abre hasta que se aprueba. No cuenta lo que tarda la IA en leer el pedido, entre 10 y 14 s en los ejemplos probados.

**Quién lo midió** (debajo, solo si hay tiempos): Los tiempos los midió 1 sola persona, que no trabaja en una distribuidora. Alguien con experiencia iría más rápido, sobre todo a mano, y el ahorro podría ser menor.

Sin datos: Pendiente de medir.

### 9.3 La cuenta del ahorro

**Subtítulo:** La cuenta, paso a paso

| Paso | Fórmula que se ve | Resultado |
|---|---|---|
| Minutos ahorrados por pedido | tiempo a mano − tiempo revisando | {n} min |
| Horas ahorradas al mes | pedidos al día × días laborables × minutos ahorrados ÷ 60 | {n} h |
| Dinero ahorrado al mes | horas ahorradas × precio de la hora | {n} € |
| Coste de la herramienta al mes | pedidos al día × días laborables × coste por pedido + mantenimiento | {n} € |
| Meses hasta recuperar lo que costó el proyecto | precio del proyecto ÷ (dinero ahorrado − coste de la herramienta) | {n} meses |

- Si no se recupera (el dinero ahorrado al mes no llega a cubrir el coste de la herramienta al mes, o harían falta más de 60 meses para recuperar el proyecto): solo en el paso 5, en el sitio de los meses, sale «Con estas suposiciones no se recupera.». Los pasos 1 a 4 enseñan sus resultados como siempre.
- Si faltan los tiempos (mientras no exista `evaluacion/tiempos.json`): en los pasos 1, 2, 3 y 5, en el sitio del resultado, sale «Pendiente de medir.». El paso 4 (coste de la herramienta al mes) sí enseña su resultado, porque se calcula sin los tiempos: solo usa los pedidos al día, los días laborables, el coste por pedido y el mantenimiento.

### 9.4 Pon tus números

**Subtítulo:** Pon tus números

**Entradilla:** Cambia los datos del caso por los de tu empresa y la cuenta se rehace al momento.

| Campo | Valor del caso | Etiqueta al lado |
|---|---|---|
| Pedidos al día | 45 | Suposición del caso |
| Días laborables al mes | 21 | Suposición del caso |
| Precio de la hora de oficina (sueldo más Seguridad Social) | 24 € | Suposición del caso |
| Precio del proyecto | 4.800 € | Suposición del caso |
| Mantenimiento al mes | 120 € | Suposición del caso |

- Botón: **Volver a los valores del caso**
- Error en un campo: Escribe un número mayor que 0.
- Error en días laborables: Escribe un número entre 1 y 31.

### 9.5 Repetir la prueba

**Subtítulo:** Repetir la prueba

**Texto:** Los pedidos, las respuestas correctas y el programa de la prueba están en la carpeta `evaluacion/` del código. Para repetirla:
1. Descarga el código de GitHub.
2. Escribe tu clave de OpenAI en el archivo `.env`.
3. Ejecuta `npm run evaluar`.

**Aviso:** La prueba gasta dinero de tu cuenta de OpenAI.

**Enlace:** Ver la carpeta de la prueba en GitHub

---

## 10. Contacto

**Titular:** Contacto

**Texto:** Si quieres comentar este caso o cómo está hecha la herramienta, escríbeme.

**Botón:** Escribir a {AUTOR_NOMBRE}
- Abre el correo del visitante con la dirección `{AUTOR_CORREO}` y el asunto: **Sobre el caso Subministraments Rierol**
- Sin datos en el `.env`, el botón dice: Escribir a [PENDIENTE]

---

## 11. Textos para lectores de pantalla

| Momento | Texto que se lee |
|---|---|
| Se carga un ejemplo | Pedido de {cliente de la tarjeta} cargado: {n} líneas, {verdes} seguras, {amarillas} con dudas y {rojas} sin encontrar. |
| Se carga E7 (no es cliente) | Pedido de un número desconocido cargado: {n} líneas, {verdes} seguras, {amarillas} con dudas y {rojas} sin encontrar. |
| Una línea cambia de estado | Línea {n}: {producto}, ahora {estado}. |
| Cambia el total | Total actualizado: {total} €. |
| Se quita una línea | Línea {n} quitada. |
| Se añade una línea | Línea {n} añadida: {producto}. Escribe la cantidad. |
| El botón de aprobar se activa | Ya se puede aprobar el pedido. |
| Se aprueba | Pedido aprobado. Listo para pasar al programa de gestión. |
| La IA empieza a leer | Leyendo el pedido. |
| La IA termina | Pedido leído en {X} s. |
| Símbolo de cada estado | Segura · Dudo · No lo encuentro |
| Botón «Ver más» | Ver más sobre {nombre del bloque} |
| Campo de cantidad de una línea | Cantidad · {producto} |
| Foto subida por el visitante (texto alternativo) | Foto que has subido: {nombre del archivo} |
| Cada página del PDF subido por el visitante (texto alternativo) | Página {n} de {total} del PDF que has subido: {nombre del archivo} |
| Botón que abre en grande una página del PDF | Ampliar la página {n} de {total} del PDF que has subido: {nombre del archivo} |

**Textos alternativos de las imágenes:**
| Imagen | Texto alternativo |
|---|---|
| Foto de E4 | Foto de una lista escrita a mano en catalán en una hoja de libreta, con 6 líneas de material de fontanería. |
| Foto de E5 | Foto movida y oscura de una lista escrita a mano. No se lee el texto. |
| PDF de E3 | Hoja de pedido de Ferreteria Malagrida con 12 líneas. |

---

## 12. Páginas legales

Borrador escrito con la skill `legal-web` el 25-12-2026, con el visto bueno del usuario el 26-12-2026 y ya en la web (`src/data/textos-legales.ts`). No sustituye a un abogado. Los títulos de la pestaña y las descripciones están en el apartado 2 (tabla SEO). No hay página de cookies ni aviso de cookies porque la web no las usa. El inventario y las fuentes están en `LEGAL-NOTAS.md`.

### 12.1 Aviso legal (`/aviso-legal/`)

**Quién está detrás de esta web**
Subministraments Rierol es una distribuidora inventada. Esta web es un proyecto de portfolio de {AUTOR_NOMBRE}. No hay ninguna empresa detrás y no se vende ni se ofrece ningún producto. Para cualquier consulta: {AUTOR_CORREO}.

**Qué es inventado**
La empresa, sus trabajadores, sus clientes, sus pedidos, el catálogo y los precios son inventados, y nadie ha encargado este trabajo. Cualquier parecido con personas o negocios reales es casual.

**Qué es real**
La herramienta funciona de verdad: una IA de OpenAI lee los pedidos. También son reales los resultados de la prueba y los tiempos medidos, aunque se hicieron con pedidos inventados. Los datos marcados como «Suposición del caso» no están medidos.

**Imágenes**
Las fotos de listas escritas a mano se han hecho con IA. No son de personas ni de clientes reales.

**Uso de la herramienta**
La IA puede equivocarse. Esta web es una demostración: los productos y los precios son inventados y no se puede comprar nada. La cuenta del ahorro es orientativa: no la uses como único dato para decidir si pagas por una herramienta parecida en tu empresa.

**Información sobre leyes**
El chequeo habla de la ley de protección de datos y de la ley europea de IA. Lo que cuenta es orientativo y no es asesoramiento legal.

**Enlaces a otras webs**
Algunos enlaces llevan a GitHub, la web donde está publicado el código de este proyecto. GitHub es de otra empresa y tiene sus propias normas de uso y de privacidad.

**Última actualización:** diciembre de 2026.

### 12.2 Privacidad (`/privacidad/`)

**En pocas palabras**
Puedes ver toda la web y abrir los pedidos de ejemplo sin registrarte y sin dar tu nombre ni tu correo. Si pruebas con tu propio pedido, se envía a OpenAI para que su IA lo lea. Esta web no guarda el pedido. No subas datos reales.

**Responsable de tus datos**
{AUTOR_NOMBRE}, autor de este proyecto, decide qué datos se recogen en esta web y para qué se usan. Si tienes alguna duda sobre tus datos, escribe a {AUTOR_CORREO}.

**Qué datos se tratan y para qué**
- **El pedido que escribes o subes.** Se usa solo para leerlo y enseñarte el resultado. Pasa por un servidor de Supabase y de ahí a OpenAI.
- **Los pedidos de ejemplo.** Al abrirlos no se envía nada a la IA: ves un resultado ya guardado. Solo si pulsas «Pasarlo ahora por la IA» se envía ese pedido a OpenAI, por el mismo camino que uno tuyo. Es un pedido inventado y no lleva datos tuyos.
- **Tu dirección IP.** Es el número que identifica tu conexión en internet. Sirve para contar cuántos pedidos envías y aplicar el límite de 8 pedidos por hora y 20 pedidos al día. En nuestro registro no guardamos ese número, sino un código calculado a partir de él. Junto al código se apunta la fecha, si era un texto, un PDF o una foto, qué modelo de IA lo leyó, cuántos tokens gastó (la cantidad de texto que procesa la IA), cuánto costó y si la IA respondió o hubo un fallo. El contenido del pedido no se apunta.
- **Datos técnicos de la conexión.** Vercel, la empresa que aloja esta web, recoge la IP de quien la visita y, a partir de ella, su ciudad y su país. Si envías un pedido, los registros técnicos de Supabase también pueden incluir tu IP y qué navegador usas. Son datos que estos servicios registran al funcionar.
- **Tu correo, si escribes al autor.** Se usa para darte respuesta.

**Por qué se pueden tratar**
- El pedido, porque tú pides que la herramienta lo lea.
- La IP y los datos técnicos, por interés legítimo: evitar abusos, controlar el gasto y mantener la web segura.
- El correo, por interés legítimo en responder a quien escribe.

**Cuánto tiempo se guardan**
- El pedido: esta web no lo guarda. OpenAI puede guardarlo hasta 30 días para comprobar que nadie usa su IA para algo prohibido o dañino. Solo puede guardarlo más tiempo si la ley le obliga o si lo necesita para proteger sus servicios o a otras personas.
- El registro de uso: se borra solo a los 7 días.
- Los datos técnicos: el plazo de cada proveedor.
- Los correos: el tiempo necesario para atender la conversación.

**Quién los recibe**
- **OpenAI**, que lee el pedido. Según sus condiciones, no usa los pedidos que recibe desde esta web para entrenar sus modelos de IA, salvo que el autor de la web le dé permiso. En algunos casos sí puede usarlos para mejorar los sistemas con los que detecta usos prohibidos o dañinos.
- **Supabase**, que recibe el pedido y guarda el registro de uso.
- **Vercel**, que aloja la web.

Estas empresas pueden tratar datos fuera de Europa, también en Estados Unidos. Para eso usan garantías previstas en la ley europea, como las cláusulas aprobadas por la Comisión Europea. El autor de esta web no vende tus datos ni los usa para publicidad.

**Cookies**
Esta web no usa cookies ni guarda nada en tu navegador. Tampoco tiene analítica ni publicidad. Por eso no ves ningún aviso de cookies.

**Tus derechos**
Puedes pedir ver, corregir o borrar tus datos, limitar su uso, oponerte a él o llevártelos a otro servicio. Escribe a {AUTOR_CORREO}. El pedido no se guarda. En el registro de uso no aparecen ni tu nombre ni tu IP, solo el código. Para buscar tus datos ahí, necesitamos que nos digas la IP desde la que enviaste el pedido y el día. Aun así, puede que no sea posible saber con seguridad cuáles son tuyos, porque varias personas pueden compartir la misma IP. Los datos del registro se borran a los 7 días. Si crees que no se han respetado tus derechos, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).

**Última actualización:** diciembre de 2026.

### 12.3 Aviso junto al pedido propio (apartado 5.3)

Puesto en la web el 26-12-2026, detrás de «No subas datos reales: esto es una demo.»: **El pedido se envía a OpenAI para que su IA lo lea y no se guarda en esta web. Más información en [Privacidad].**

---

## Pendientes

Ninguno.
