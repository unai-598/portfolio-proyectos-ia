# Notas legales · Subministraments Rierol

Revisión: 25-12-2026. Borrador para uso interno, no se ve en la web. No sustituye a un abogado.

**Empresa inventada, datos reales:** Subministraments Rierol no existe, pero las personas que visitan la web sí, y la web trata 3 datos suyos:

- el pedido que escriben o suben para probar la herramienta;
- su dirección IP;
- el correo que envían al autor, si le escriben.

Por eso la página de Privacidad no puede decir «esta web no recoge datos», como en una demo que no recibe nada: tiene que explicar qué se hace con cada uno.

## Inventario técnico

| Servicio | Para qué | Qué datos trata | Cookies | Dónde |
|---|---|---|---|---|
| Vercel (previsto) | Alojar la web | IP, ubicación aproximada sacada de la IP y datos del navegador | No las pone la web | Sobre todo EE. UU. (Marco de Privacidad de Datos UE-EE. UU. y cláusulas tipo) |
| Supabase, función `procesar-pedido` | Recibir el pedido, aplicar los límites y pasarlo a la IA | Pedido (solo de paso, no se guarda) e IP (para sacar un código) | No | Por defecto, la región más cercana al visitante |
| Supabase, tabla `registro_uso` | Límites y gasto | Fecha, código de la IP (HMAC), tipo de pedido, modelo, tokens, coste y si la IA respondió o hubo un fallo (no guarda qué leyó en el pedido). Se borra a los 7 días | No | Fráncfort, Alemania (`eu-central-1`), dentro de la UE. Visto por el usuario en el panel de Supabase el 26-12-2026 |
| Supabase, registros técnicos propios | Funcionamiento del servicio | Pueden incluir la IP de quien envía un pedido. Supabase los borra al cabo de 1 día en el plan gratuito y de 7 días en el plan Pro. Supabase publica esos plazos para los registros de su API y de la base de datos; no hemos encontrado el de los registros de las funciones, como `procesar-pedido` | No | Sin confirmar |
| OpenAI (API, `store: false`) | Leer el pedido | El pedido, sea texto, PDF o foto. No recibe la IP del visitante, porque el pedido no le llega desde su navegador: se lo envía nuestra función de Supabase | No | El contrato es con OpenAI Ireland, la empresa de OpenAI en Irlanda. Los datos pueden salir de Europa; en ese caso los protegen las cláusulas tipo, un contrato aprobado por la Comisión Europea que obliga a cuidarlos como aquí |
| Correo del autor | Contacto (`mailto:`) | La dirección de correo de la persona que escribe al autor, su nombre si lo pone y lo que cuente en el mensaje | No | Proveedor de correo del autor |

- Aparte de los servicios de la tabla, la web no usa ninguno que recoja datos de quien la visita: no cuenta las visitas (como hace Google Analytics) ni lleva mapas, vídeos, anuncios o pruebas de «no soy un robot». Los tipos de letra se cargan desde la propia web y no desde Google Fonts, así que Google no recibe la IP de nadie.
- Sin cookies ni almacenamiento en el navegador: **no hace falta banner ni página de cookies**. El `localStorage` del cronómetro es solo local y no se publica.
- La web tiene 2 enlaces a GitHub (en el pie y en Resultados). Mientras nadie los pulse, GitHub no recibe nada. Si alguien pulsa uno, sale de esta web y entra en la de GitHub, que entonces recibe su IP y los datos de su navegador, como cualquier página que se visita.
- Los ejemplos E1 a E9 no envían nada, salvo con «Pasarlo ahora por la IA».

## Puntos de atención

1. **Aviso junto al pedido propio: puesto en la web el 26-12-2026.** Dice que el pedido se envía a OpenAI y enlaza a Privacidad (`CONTENIDO.md` 5.3 y 12.3). Las 2 páginas legales también están ya en la web.
2. **OpenAI puede guardar el pedido hasta 30 días** para detectar abusos, aunque la función pida `store: false`. Los textos lo dicen.
3. **El código de la IP sigue siendo un dato personal** (seudonimizado): los textos no dicen que sea anónimo.
4. **Identidad del responsable:** resuelto el 26-12-2026. El artículo 13 del RGPD pide la identidad del responsable; el usuario ha decidido (26-12-2026) firmar con nombre y apellidos, ya puestos en el `.env`.
5. **Vercel, al publicar** (comprobado el 26-12-2026): (a) su contrato de tratamiento solo nombra los planes Pro y Enterprise, no el gratuito: comprobar si cubre esta web. (b) En los planes gratuito y Pro, puede ceder datos sin identificar a otras empresas para entrenar IA, según los ajustes del equipo: revisar esa opción y desactivarla.
6. **OpenAI y el entrenamiento** (comprobado el 26-12-2026): no entrena sus modelos con lo que recibe por la API, salvo permiso expreso del dueño de la cuenta. Excepción: con un grupo reducido de clientes puede usar el contenido, sin pedir permiso, para entrenar y probar los sistemas que detectan abusos. Los textos lo dicen.
7. **Venta de datos y publicidad** (comprobado el 26-12-2026): el texto solo habla de lo que hace el autor de la web, porque no se puede asegurar lo mismo de los 3 proveedores en general. Sus contratos limitan la venta de los datos que tratan por encargo, con matices (el de OpenAI lo dice al hablar de las leyes de EE. UU.). Vercel reconoce que puede haber compartido algunos datos con redes de publicidad y no aclara si incluye la IP de quienes visitan las webs que aloja.
8. **Si alguien pide ver o borrar sus datos del registro** (comprobado en el código el 26-12-2026): la misma IP da siempre el mismo código (HMAC-SHA-256 con la clave de servidor de Supabase, los primeros 32 caracteres), así que con la IP que diga la persona se puede calcular su código y buscar sus filas en `registro_uso`. Si se cambia esa clave, los códigos anteriores ya no coinciden. Una IP puede ser compartida: antes de enseñar o borrar filas, comprobar que el día cuadra. El artículo 11 del RGPD prevé que la persona dé más datos para poder identificarla.

## Obligaciones del sector

- **RGPD** ([Reglamento (UE) 2016/679](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32016R0679)): artículos 13 (información) y 28 (encargados). Se aplica en Privacidad.
- **LSSI** ([Ley 34/2002](https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758)): el artículo 10 pide los datos del titular en webs con actividad económica. Aquí no se vende nada, pero si el portfolio sirve para conseguir clientes podría aplicarse: consultarlo con un profesional. El artículo 22.2 (cookies) no obliga a nada al no usarse.
- **Ley europea de IA** ([Reglamento (UE) 2024/1689](https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32024R1689)): la web dice claramente que es una IA la que lee el pedido.
- Venta de material de fontanería: no se ha hecho una búsqueda propia del sector, porque la empresa es inventada y no vende.

## Fuentes consultadas sobre los proveedores (25-12-2026)

- OpenAI: [tus datos en la API](https://developers.openai.com/api/docs/guides/your-data) y [contrato de tratamiento](https://openai.com/policies/data-processing-addendum/). Consultadas el 26-12-2026: [condiciones](https://openai.com/policies/services-agreement/) (apartado 4.2) y [uso de los datos para entrenar](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance).
- Supabase: [registros](https://supabase.com/docs/guides/telemetry/logs), [campos de los registros](https://supabase.com/docs/guides/observability/log-field-reference), [regiones](https://supabase.com/docs/guides/functions/regional-invocation) y [precios](https://supabase.com/pricing).
- Vercel: [privacidad](https://vercel.com/legal/privacy-policy) y [contrato de tratamiento](https://vercel.com/legal/dpa).
- Datos fuera de Europa, garantías, venta y publicidad (consultadas el 26-12-2026): OpenAI ([privacidad](https://openai.com/policies/privacy-policy/) y [contrato de tratamiento](https://openai.com/policies/data-processing-addendum/)), Supabase ([privacidad](https://supabase.com/privacy) y [contrato de tratamiento](https://supabase.com/legal/dpa)) y Vercel ([privacidad](https://vercel.com/legal/privacy-policy) y [contrato de tratamiento](https://vercel.com/legal/dpa)). Las 3 incluyen las cláusulas tipo de la Comisión Europea; Vercel dice además que cumple el Marco de Privacidad de Datos UE-EE. UU.
