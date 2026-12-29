# Subministraments Rierol

Caso de estudio **ficticio** de IA: una distribuidora de fontanería y calefacción recibe pedidos por correo, WhatsApp, PDF y fotos de listas escritas a mano, y 2 personas los pasan a mano al programa de gestión. La web explica el caso de principio a fin y deja probar una herramienta que lee esos pedidos con IA y los deja listos para que una persona los revise y los apruebe.

**Demo:** [subministraments-rierol.vercel.app](https://subministraments-rierol.vercel.app/)

> **Aviso:** la empresa, las personas, los clientes, el catálogo, los precios y los pedidos son inventados. La herramienta no guarda ni envía ningún pedido a la empresa. Si pruebas uno propio, se envía a OpenAI para leerlo: no uses datos reales. La web lleva `noindex` para que los buscadores no la muestren.

## Capturas

| Portada | Una lista escrita a mano, leída por la IA |
|---|---|
| ![Portada con el titular Pedidos sin teclear y los 3 números principales](docs/capturas/resumen.webp) | ![Foto de una lista a mano en catalán junto a sus líneas: una en verde y otra en amarillo, con 2 codos para elegir](docs/capturas/revision-lista-a-mano.webp) |

| Un producto que no está en el catálogo | Resultados de la prueba |
|---|---|
| ![Pedido con una línea en rojo, No lo encuentro, y 2 productos parecidos](docs/capturas/producto-no-encontrado.webp) | ![Tabla que compara los 2 modelos en la prueba de los 100 pedidos](docs/capturas/resultados.webp) |

Versión móvil (375 px):

<img src="docs/capturas/movil.webp" alt="Revisión de un pedido en el móvil, con cada línea en una tarjeta" width="260">

## Qué incluye

- **El chequeo:** cómo se trabaja hoy, 6 ideas para usar IA, los riesgos y un plan de 3 meses.
- **La herramienta:** 9 pedidos de ejemplo y la opción de escribir uno propio o subir un PDF o una foto. Cada línea sale en verde (segura), amarillo (hay una duda) o rojo (no está en el catálogo), junto al pedido original y a un borrador de respuesta al cliente. Nada se aprueba hasta que una persona resuelve las dudas.
- **Resultados:** una prueba con 100 pedidos y 2 modelos, y una calculadora para hacer la cuenta del ahorro con otros números.
- Accesibilidad AA, navegación con teclado y sin scroll horizontal a 375 px.

## Resultados de la prueba (25-12-2026)

| | `gpt-5.4-mini` | `gpt-5.4` (el de la demo) |
| --- | --- | --- |
| Líneas correctas (de 357) | 96,4 % | 97,5 % |
| Pedidos perfectos (de 100) | 86 | 91 |
| Errores colados en verde | 7 | 2 |
| Coste por pedido | 0,0037 € | 0,011 € |

Los pedidos y las fotos se prepararon con IA, y la letra real puede ser más difícil de leer. Los tiempos los midió 1 sola persona con 10 pedidos: 1,7 min de media a mano y 0,7 min revisando con la herramienta. Cómo se hizo y cómo repetirla: [`evaluacion/LEEME.md`](evaluacion/LEEME.md).

## Cómo funciona

- El navegador no habla con OpenAI: envía el pedido a la función `procesar-pedido` de Supabase (`supabase/functions/procesar-pedido/`), la única que tiene la clave.
- **Qué hace la IA:** lee el pedido (qué productos pide el cliente y cuántos) y, entre los productos parecidos que encuentra el buscador del catálogo, elige el que corresponde.
- **Qué no hace la IA:** poner precios ni calcular importes, para que no pueda inventárselos. De eso se encarga el código sin IA de `src/lib/reglas/`: toma el precio de cada producto del catálogo, calcula los importes, el IVA y el total, y decide el color de cada línea. Es el mismo código en la demo y en la prueba.
- El registro de uso no guarda ni el pedido ni la IP (solo un código sacado de ella) y se borra a los 7 días. Cada visitante puede probar 8 pedidos por hora y 20 al día.
- Los 9 ejemplos usan respuestas guardadas de la prueba, así que se abren al momento y sin gastar.

## Tecnologías

Astro 7.5 (web estática, TypeScript estricto), CSS propio, IBM Plex servida desde la propia web, Supabase (función y Postgres) y la API de OpenAI.

## Cómo se hizo

La web se hizo con Claude Code, paso a paso y en este orden:

1. **Requisitos:** qué tiene que tener la web y cómo se comprueba que está bien. Están en [`PRD.md`](PRD.md).
2. **Textos:** todo lo que se lee en la web, escrito antes de construirla. Están en [`CONTENIDO.md`](CONTENIDO.md).
3. **Fotos con IA:** las 2 de la demo y las 15 de la prueba. La lista y lo que se pidió para cada una están en [`ASSETS.md`](ASSETS.md).
4. **Construcción:** las páginas, la herramienta y la prueba de los 100 pedidos.
5. **Revisión:** repaso de toda la web en ordenador y móvil para corregir fallos.
6. **Páginas legales:** el aviso legal y la privacidad. En [`LEGAL-NOTAS.md`](LEGAL-NOTAS.md) está apuntado qué datos trata la web y quién los recibe.

Las reglas del proyecto y el historial de cambios, con fecha, están en [`CLAUDE.md`](CLAUDE.md). Para saber qué hace cada archivo, mira [`MAPA-ARCHIVOS.md`](MAPA-ARCHIVOS.md).

## Puesta en marcha

Hace falta Node 23 o más.

```bash
npm install
cp .env.example .env   # y rellenar los datos
npm run dev            # desarrollo
npm test               # comprobaciones y compilación
```

Sin `PUBLIC_SUPABASE_FUNCION_URL`, los 9 ejemplos funcionan igual y el pedido propio muestra un mensaje de error.
