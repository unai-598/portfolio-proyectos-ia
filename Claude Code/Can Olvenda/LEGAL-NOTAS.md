# Notas legales · Can Olvenda

Revisión: 15-12-2026. Modo: **demo** (restaurante ficticio), con una excepción importante: el chat Caliu sí trata datos de visitantes reales. Los textos son un borrador y no sustituyen a un abogado.

## Inventario técnico

| Servicio | Para qué | Datos que trata | Cookies o similares | Dónde |
|---|---|---|---|---|
| Formularios de Reservas y Contacto | Simular una reserva o una consulta | Ninguno sale del navegador | No | Navegador del visitante |
| Chat Caliu (función `chat`) | Responder y simular reservas | Mensajes, respuestas, idioma, fecha y código HMAC de la IP | `localStorage`: `caliu-conversacion`, solo si se escribe un mensaje | Supabase |
| Supabase | Base de datos y función del chat | Lo anterior, más registros técnicos con la IP | No | Base de datos: Unión Europea. Función `chat`: Fráncfort. Metadatos y registros: puede ser fuera |
| OpenAI (API, `gpt-5.4-mini`) | Generar las respuestas | Texto de la conversación (últimos 10 mensajes y el nuevo); no recibe la IP | No | Puede ser fuera del EEE |
| Vercel (previsto, paso 6) | Alojar la web | Registros técnicos con la IP | No | Puede ser fuera del EEE |
| Astro (cambio de página) | Volver al mismo punto al ir atrás | Posición en la página | `sessionStorage`: `astro:scroll-positions:…`, se borra al cerrar la pestaña | Navegador del visitante |
| Archivo `.ics` de Caliu | Añadir al calendario | Se crea en el navegador, no se envía | No | Navegador del visitante |

No hay analítica, publicidad, mapas, vídeos, captchas, pagos ni fuentes externas. Comprobado en el navegador: ninguna petición externa y 0 cookies en las 9 páginas legales.

**Banner de cookies:** no hace falta. Lo que se guarda es técnico y necesario para lo que pide el visitante (LSSI, art. 22.2).

## Puntos de atención

- **Responsable del chat:** solo se publican el nombre y el correo (sin DNI, dirección ni teléfono; decidido por el usuario el 18-12-2026). El usuario los escribió el 18-12-2026 en `.env` (`RESPONSABLE_NOMBRE` y `RESPONSABLE_CORREO`, fuera de GitHub). Al publicar hay que ponerlos también en Vercel, o Privacidad saldrá con `[PENDIENTE]`.
- **El código de la IP no es anónimo:** quien tenga la clave del servidor podría volver a calcularlo a partir de una IP. Por eso los textos lo tratan como dato personal y no lo llaman «irreversible».
- **Datos de salud:** un visitante puede escribir una alergia en el chat. El aviso del chat y la página de Privacidad piden no hacerlo.
- **Conservación de 30 días:** la borra cada día a las 03:30 UTC la tarea `purgar-chat-antiguo` (30 días; antes, 365). El cambio está en la migración `20261218_chat_conservacion_30_dias.sql`, aplicada en Supabase el 18-12-2026 (comprobado: la tarea llama a `purgar_chat_antiguo(30)`). Los límites de uso solo necesitan 1 hora.
- **Base legal:** interés legítimo (RGPD, art. 6.1.f). Es el punto que más conviene que revise un profesional.
- **Borrado a petición:** se hace a mano en Supabase, buscando por fecha y texto en `chat_mensajes` y borrando su fila de `chat_conversaciones` (los mensajes se borran con ella).
- **Región de la función `chat`:** por defecto, Supabase la ejecuta en la región más cercana al visitante, que puede estar fuera de la UE. La web la fija en Fráncfort (`REGION_CHAT` en `src/scripts/caliu.ts`). Comprobado el 17-12-2026 con la función subida: la respuesta lleva `x-sb-edge-region: eu-central-1`. Si esa región falla, el chat no cambia solo a otra. No afecta a OpenAI, que puede tratar el texto fuera del EEE.
- **Contratos de encargado:** antes de publicar, el responsable debe comprobar que tiene aceptados los de OpenAI, Supabase y Vercel.

## Obligaciones del sector

| Obligación | Qué exige | Dónde se aplica | Fuente |
|---|---|---|---|
| Información de alérgenos | Indicar los 14 alérgenos del anexo II en cada plato | Fichas de la Carta | [Reglamento (UE) 1169/2011](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32011R1169) |
| Alérgenos en alimentos sin envasar | Darlos antes de la compra, por escrito o de palabra si hay registro | Fichas de la Carta (en un restaurante real, también en el local) | [Real Decreto 126/2015](https://www.boe.es/buscar/act.php?id=BOE-A-2015-2293) |
| Avisar de que se habla con una IA | Informar como tarde en la primera interacción (art. 50.1) | Aviso fijo del chat y aviso legal | [Reglamento (UE) 2024/1689](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32024R1689) |
| Almacenamiento en el navegador | Informar; permiso solo si no es imprescindible (art. 22.2) | Página de Cookies | [Ley 34/2002](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758) |

Al ser un restaurante ficticio, la Carta cumple lo de los alérgenos solo como ejemplo. No se han inventado NIF, registro mercantil ni autorizaciones sanitarias.

## Fuentes consultadas sobre los proveedores (15-12-2026)

- [OpenAI, datos de la API](https://developers.openai.com/api/docs/guides/your-data): no entrena con ellos por defecto; registros de abuso, hasta 30 días, con excepciones.
- [OpenAI, contrato de tratamiento de datos](https://openai.com/policies/data-processing-addendum/): OpenAI Ireland Ltd. para el EEE; cláusulas contractuales tipo o decisión de adecuación.
- [Supabase, contrato de tratamiento de datos](https://supabase.com/legal/dpa): encargado; base de datos en la región elegida; cláusulas contractuales tipo.
- [Supabase, región de las funciones](https://supabase.com/docs/guides/functions/regional-invocation) (consultada el 16-12-2026): si no se fija una región, se ejecutan cerca del visitante.
- [Vercel, aviso de privacidad](https://vercel.com/legal/privacy-notice): recoge la IP de los visitantes; cláusulas contractuales tipo y Data Privacy Framework. Su contrato de tratamiento de datos no se ha leído.

El artículo 50 del Reglamento de IA se leyó en una copia no oficial (artificialintelligenceact.eu), no en EUR-Lex.
