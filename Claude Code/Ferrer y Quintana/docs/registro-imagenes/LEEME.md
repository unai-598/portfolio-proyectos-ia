# Registro de generación de imágenes

Copia, sin claves, de los registros que escriben los scripts de `scripts/`. Cada fila es una llamada a la API de imágenes (GPT Image 2.0, calidad media) con el prompt exacto enviado.

| Archivo | Contenido | Script |
|---|---|---|
| `productos.csv` | Fotos de producto y vistas extra de galería (`-2`, `-3`) | `generate-images.mjs`, `generate-vistas-prendas.mjs`, `generate-cinturon-vistas.mjs` |
| `historia.csv` | Siete imágenes de archivo de la página Historia | `generate-historia.mjs` |
| `tiendas.csv` | Imágenes de las tiendas | `generate-tiendas.mjs` |

Es una instantánea. Los registros vivos están en `scripts/output/` (ignorado por git por el peso de los PNG originales). Las personas y las marcas son ficticias y las imágenes están generadas con IA.

En `productos.csv` (70 filas): `resultado` es `ok` en la imagen final de cada producto (40), en el hero y en las 17 vistas extra (58 en total); `rehacer` en los 8 intentos descartados en la revisión; `sustituida` en 3 imágenes que se rehicieron el 2026-11-18 (`cardigan-lana-verde`, `bermuda-marino` y `pantalon-pinzas-lana`), y `error_api` en una llamada que falló sin generar imagen. La generación de `cardigan-lana-verde-2` no quedó registrada: su fila se añadió el 2026-11-25 sin prompt. La revisión visual se hizo el 2026-11-17 sobre miniaturas de 300 px, así que detecta defectos graves pero no detalles finos como los dedos. El motivo de los intentos descartados no se anotó en su momento: en `motivo` figura el inferido al comparar los prompts de intentos consecutivos. En los seis casos de calzado, el reintento pasó de plano entero a primer plano de pies; `nautico-cuero` tuvo además un reintento con el mismo prompt, sin causa conocida.
