# La prueba de los 100 pedidos

Mide cuánto acierta la herramienta con 100 pedidos inventados: 40 correos, 25 WhatsApp, 20 PDF y 15 fotos de listas a mano. 28 son difíciles a propósito y 19 están en catalán. Los pedidos y las fotos se prepararon con IA, y las 5 fotos difíciles (P094, P095, P096, P098 y P100) se deformaron después con un programa para que costara leerlas: la letra real puede ser más difícil de leer.

## Qué hay aquí
| Archivo | Qué es |
|---|---|
| `pedidos/` | Los pedidos, uno por archivo (P001 a P100) |
| `soluciones.json` | La respuesta correcta de cada pedido |
| `hoja-soluciones.html` | Lo mismo, para leerlo en el navegador. Se rehace con `npm run hoja-soluciones` |
| `pedidos-pdf.json` | El contenido de los 20 PDF. Se rehacen con `npm run pdf-prueba` |
| `tarifas.json` | Precios de OpenAI |
| `suposiciones.json` | Datos inventados para la cuenta del ahorro |
| `respuestas/` | Lo que contestó cada modelo (sale de la prueba) |
| `resultados.json` | El resultado de cada pedido, que es lo que lee la web (sale de la prueba) |
| `tiempos.json` | Lo que se tarda a mano y con la herramienta (se cronometra) |

## Medir los tiempos
1. Ejecuta `npm run dev` y abre `http://localhost:4321/cronometro/`. Esta página solo existe en local.
2. Sigue los pasos: 1 pedido de práctica y 10 pedidos, cada uno a mano y con la herramienta. Se usan 1 de cada 10 de la prueba (P005, P015… P095); P084 sustituye a P085, que no es un pedido.
3. La mitad se hace primero a mano y la otra mitad primero con la herramienta, para que conocer ya el pedido no favorezca siempre al mismo lado.
4. Al acabar se guarda `tiempos.json`. Con la herramienta se usan las lecturas guardadas de la prueba: no se gasta nada y no se cuentan los segundos que tarda la IA.

## Repetir la prueba
Hace falta Node 23 o más.
1. Instala lo necesario: `npm install`.
2. Escribe tu clave de OpenAI en el archivo `.env`: `OPENAI_API_KEY=…`.
3. Ejecuta `npm run evaluar`. Gasta dinero de tu cuenta de OpenAI.

Otras opciones:
- `npm run evaluar -- --modelo gpt-5.4-mini --pedidos 5`: versión corta. Cambia `resultados.json`: después, déjalo como estaba.
- `npm run evaluar -- --continuar`: sigue una prueba que se paró, sin repetir lo ya leído.
- `npm run evaluar -- --comparar`: vuelve a corregir lo ya leído después de cambiar una solución, sin gastar.

## Cómo se corrige
- **Línea correcta:** producto y cantidad bien. Si la herramienta duda pero propone el producto bueno, también vale.
- **Si el pedido no aclara el producto** («10 manguitos del 22», que hay de cobre y de multicapa), lo correcto es dudar. Elegir uno en verde es un error.
- **Si el producto no está en el catálogo,** lo correcto es «No lo encuentro».
- **Error colado en verde:** la herramienta dijo «Segura» y la línea estaba mal o no existía.
- **Pedido perfecto:** todas las líneas correctas, ninguna de más y el cliente bien reconocido.

## Las 2 vueltas de la prueba
La prueba entera se ha pasado 2 veces, las 2 el 25-12-2026. La web enseña la segunda, que es la que usa las instrucciones actuales.

Tras la primera, los 2 modelos preguntaban de más: con «codos de cobre del 22», si eran de 90° o de 45°, y con «llaves de paso», de qué tipo. Se añadieron 2 costumbres del oficio a las instrucciones de la IA: un codo sin ángulo es de 90° y una llave de paso sin tipo es de esfera. Las respuestas correctas no se tocaron. Como el cambio se decidió después de ver estos mismos 100 pedidos, con pedidos nuevos el resultado puede ser algo distinto.

| | Mini, 1.ª | Mini, 2.ª | Grande, 1.ª | Grande, 2.ª |
|---|---|---|---|---|
| Líneas correctas | 346 de 357 | 344 de 357 | 355 de 357 | 348 de 357 |
| Pedidos perfectos | 88 | 86 | 93 | 91 |
| Errores colados en verde | 3 de 316 | 7 de 333 | 1 de 316 | 2 de 325 |
| Preguntas de más | 11 | 0 | 15 | 0 |

Mini es `gpt-5.4-mini` y grande es `gpt-5.4`. La IA no contesta siempre igual: parte de la diferencia entre vueltas es eso, sobre todo en las fotos difíciles.
