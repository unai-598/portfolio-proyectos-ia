# ASSETS — Imágenes de Vellerí Arquitectura

Lista de todas las imágenes que necesita la web, para generarlos con una API de IA. Los textos de cada proyecto están en `CONTENIDO.md`.

## Reglas generales
- **Ruta base:** `public/media/`. Si el nombre del archivo coincide con el de esta lista, la web lo muestra sin tocar código. Mientras falte, aparece un marcador neutro con el nombre esperado.
- **Formato final:** `.webp` (calidad ~80).
- **Tamaños:**
  - Horizontal: 2400x1600 (3:2).
  - Vertical: 1600x2000 (4:5).
  - Portada de ficha: 2560x1440 (16:9).
  - Retrato del equipo: 1200x1500 (4:5).
- **Nada de texto, logos ni marcas** dentro de las imágenes. Tampoco personas reconocibles, salvo en los retratos del equipo, que son personas inventadas.
- **Coherencia:** las imágenes de un mismo proyecto deben parecer del mismo edificio, con los mismos materiales, la misma luz y la misma época del año. Repite el bloque «Proyecto» del prompt en todas sus imágenes.
- Los prompts están en inglés porque la mayoría de modelos responden mejor así.

### Estilo base (añadir al final de cada prompt)
```
Professional architectural photography, shot on a full-frame camera with a tilt-shift lens, natural Mediterranean light, soft shadows, warm neutral color grading, realistic materials and textures, no people unless specified, no text, no logos, editorial magazine quality, photorealistic.
```

---

## 1. Home y generales

| Archivo | Tamaño | Prompt |
|---|---|---|
| `home/hero.webp` | 2560x1440 | Restored stone facade in Barcelona's Eixample at golden hour, wrought-iron balconies, wooden louvered shutters, warm light grazing the stone, wide horizontal composition with calm empty sky area for overlaid text. |
| `og/og-image.webp` | 1200x630 | Close-up of warm limestone wall and oak timber junction in soft afternoon light, minimal composition with large empty area on the left for text. |
| `estudio/taller-01.webp` | 2400x1600 | Interior of a converted 19th-century textile workshop in Poblenou used as an architecture studio: brick walls, steel trusses, skylights, long shared wooden tables with drawings and models, plants. No people. |
| `estudio/taller-02.webp` | 1600x2000 | Close-up of architectural cardboard and wood models on a studio table, material samples (stone, ceramic tiles, oak) next to them, soft daylight. |
| `estudio/taller-03.webp` | 2400x1600 | Architects' hands sketching a building section on tracing paper with a pencil, scale ruler and coffee cup nearby, top-down view. No faces. |
| `estudio/taller-04.webp` | 2400x1600 | Material library wall in an architecture studio: shelves with stone, ceramic, wood and fabric samples, neatly labeled boxes without readable text. |

---

## 2. Proyectos

Cada proyecto tiene su carpeta `proyectos/{slug}/`. La imagen `00-portada` se usa también como miniatura en la home y en la página de Proyectos (se recorta automáticamente).

### 2.1 Finca Camprovell (`proyectos/finca-camprovell/`) — 7 imágenes
**Proyecto:** `A restored 1908 modernist residential building in Barcelona's Eixample, five floors, consolidated Montjuïc sandstone facade, wooden louvered shutters, wrought-iron balconies, white glazed ceramic tiles in the light well, Catalan vaulted ceilings, reclaimed pine beams.`

| Archivo | Tamaño | Prompt (añadir bloque «Proyecto» + estilo base) |
|---|---|---|
| `00-portada.webp` | 2560x1440 | Street-level view of the full facade in late afternoon sun, chamfered corner typical of the Eixample. |
| `01-patio-luces.webp` | 1600x2000 | Looking straight up the widened light well clad in white glazed tiles, sky at the top. |
| `02-vivienda.webp` | 2400x1600 | Renovated apartment living room with exposed Catalan vaulted ceilings, lime plaster walls, oak floor. |
| `03-detalle-voltas.webp` | 2400x1600 | Close-up detail of a brick Catalan vault meeting a steel beam. |
| `04-seccion.webp` | 2400x1600 | Clean architectural section drawing of the building, black lines on off-white paper, light well highlighted, no text. The entire frame is one single flat technical drawing seen straight on; this is a drawing, not a photograph: no photo, no split or side-by-side panels, no rendering of the real building. |
| `antes.webp` | 1600x2000 | **Antes/después.** Same light well BEFORE renovation: narrow, dark, exposed pipes and cables, peeling grey walls, damp stains. Same camera angle as `despues.webp`. |
| `despues.webp` | 1600x2000 | **Antes/después.** Same light well AFTER renovation, widened and clad in white glazed tiles, bright. Exactly the same camera position and framing as `antes.webp`. |

### 2.2 Casa Sorrallet (`proyectos/casa-sorrallet/`) — 5 imágenes
**Proyecto:** `A contemporary family house on a steep wooded slope in Collserola near Barcelona, three stepped levels like terraces, board-formed exposed concrete at the back, untreated larch wood and large glass panes facing the valley, green roof, surrounded by pine and holm oak trees.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `00-portada.webp` | 2560x1440 | View from below in the valley showing the three stepped levels among the trees. |
| `01-salon.webp` | 2400x1600 | Interior photograph taken from inside the living room, camera standing in the room: sofa and timber floor in the foreground, a floor-to-ceiling window framing the forest. Not an exterior view. |
| `02-detalle-encofrado.webp` | 1600x2000 | Tight close-up detail, the whole frame filled by wall surfaces: board-formed concrete texture with visible plank marks meeting vertical larch cladding boards. No sky, no landscape, no view of the whole house. |
| `03-terraza.webp` | 2400x1600 | Terrace at sunset overlooking the forested valley. |
| `04-seccion.webp` | 2400x1600 | Architectural section drawing showing the house stepping down the slope, black lines on off-white paper, no text. The entire frame is one single flat technical drawing seen straight on; this is a drawing, not a photograph: no photo, no split or side-by-side panels, no rendering of the real building. |

### 2.3 Casa Rodalmar (`proyectos/casa-rodalmar/`) — 5 imágenes
**Proyecto:** `A Mediterranean house on a rocky hillside in Begur on the Costa Brava, four low stepped volumes resting on granite rock, thick walls of local granite stone and white lime render, deep eaves, reused Arabic roof tiles, iroko wood windows, sea views.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `00-portada.webp` | 2560x1440 | General view from the sea side, volumes stepping down the rock, blue sea in the foreground. |
| `01-piscina.webp` | 2400x1600 | Pool on the lowest level with sea view, protected by stone walls. |
| `02-patio.webp` | 1600x2000 | Eye-level photograph taken from inside a small enclosed courtyard in the heart of the house, closed on all four sides: walls of local granite stone and white lime-rendered walls, the edge of a reused Arabic tile eave projecting at the top. A single olive tree in the center on pale gravel. Glazed doors with iroko wood frames open onto the courtyard. The sky is visible only as a cut-out rectangle high above, so it reads as an open-air void that ventilates the house. Mediterranean midday light with crisp, strong shadows on the walls. No sea view, no landscape, no view out of the courtyard, no people, no text. |
| `03-salon.webp` | 2400x1600 | Living room with thick stone walls, small deep windows, cool shade. |
| `04-planta.webp` | 2400x1600 | Architectural site plan drawing of the four volumes on the slope, black lines on off-white paper, no text. The entire frame is one single flat technical drawing seen straight on; this is a drawing, not a photograph: no photo, no split or side-by-side panels, no rendering of the real building. |

### 2.4 Refugi Cabrunell (`proyectos/refugi-cabrunell/`) — 5 imágenes
**Proyecto:** `A small mountain hotel in a meadow at 1,200 m in La Cerdanya, Pyrenees: an old restored stone barn (borda) at the center flanked by two new half-buried wings with steep pitched slate roofs, local stone, spruce wood, black iron details.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `00-portada.webp` | 2560x1440 | The three buildings in a snowy meadow with mountains behind, winter morning light. |
| `01-comedor.webp` | 2400x1600 | Interior photograph taken from inside the dining room of the barn: long wooden tables, stone fireplace, exposed wooden beams, warm light. Camera inside the room; not an exterior view. |
| `02-habitacion.webp` | 2400x1600 | Guest room with spruce wood walls and a large window framing the valley. |
| `03-detalle.webp` | 1600x2000 | Detail of slate roof meeting spruce wood cladding. |
| `04-conjunto.webp` | 2400x1600 | Architectural site plan drawing, top-down orthographic view: footprints of the barn and the two wings, terrain contour lines, trees drawn as small circles, black ink lines on off-white paper, no text. The entire frame is one single flat technical drawing seen straight on; this is a drawing, not a photograph: no photo, no split or side-by-side panels, no collage, no rendering of the real building. |

### 2.5 Àtic Lleuger (`proyectos/atic-lleuger/`) — 2 imágenes
**Proyecto:** `A renovated 1970s penthouse in Gràcia, Barcelona, one open light-filled space organized by a large natural oak cabinet that combines kitchen, bookshelf and wardrobe, terracotta ceramic floor continuing onto a terrace, lime plaster walls, brass details.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `00-portada.webp` | 2560x1440 | Open living space flowing onto the terrace, rooftops of Gràcia beyond. |
| `01-mueble.webp` | 1600x2000 | The oak cabinet wall with kitchen and bookshelf. |

### 2.6 Escola Bressol El Moixaret (`proyectos/escola-bressol-el-moixaret/`) — 2 imágenes
**Proyecto:** `A nursery school in Poblenou, Barcelona, built in cross-laminated timber around a courtyard with three mature trees, wooden lattice screens, natural linoleum floors, large windows, between party walls on a narrow urban plot.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `00-portada.webp` | 2560x1440 | Courtyard with three trees surrounded by timber classrooms. No children. |
| `01-aula.webp` | 2400x1600 | Empty classroom with timber walls, low windows to the courtyard. |

### 2.7 Taverna Ollaró (`proyectos/taverna-ollaro/`) — 2 imágenes
**Proyecto:** `A restaurant in a former coal shop in Sant Antoni, Barcelona, high ceilings, recovered solid brick wall, open kitchen with a wood fire at the center, single nine-meter grey marble bar, black iron and walnut furniture, warm evening light. No people, no signage.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `00-portada.webp` | 2560x1440 | Dining room with the open kitchen and fire at the center. |
| `01-barra.webp` | 2400x1600 | The long grey marble bar with walnut stools. |

### 2.8 Mas Orcassó (`proyectos/mas-orcasso/`) — 4 imágenes
**Proyecto:** `An 18th-century Catalan farmhouse (masia) in the Empordà countryside restored as a home, original stone walls, recovered Arabic roof tiles, brick vaults, new insertions in corten steel and glass, stone threshing floor courtyard, fields and cypress trees around.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `00-portada.webp` | 2560x1440 | Main facade among fields and cypress trees, late afternoon. |
| `01-salon.webp` | 2400x1600 | Interior photograph taken from inside the double-height living room in the former hayloft: sofa and rug in the foreground, exposed timber beams overhead, a fully glazed gable wall at the end of the room. Camera inside the room; not an exterior view. |
| `antes.webp` | 2400x1600 | **Antes/después.** Main facade BEFORE restoration: abandoned farmhouse, collapsed roof, weeds growing between stones, empty window openings. Same camera angle as `despues.webp`. |
| `despues.webp` | 2400x1600 | **Antes/después.** Same main facade AFTER restoration, consolidated stone, rebuilt tiled roof, corten steel windows. Exactly the same camera position and framing as `antes.webp`. |

> **Consejo antes/después:** genera primero la imagen «después» y crea la «antes» editándola (endpoint de edición, con la «después» como imagen de entrada), para que el encuadre coincida exactamente. Si no coinciden, el deslizador no funciona visualmente.

---

## 3. Equipo (`equipo/`) — 4 retratos

> **AVISO MUY IMPORTANTE: LAS 4 PERSONAS NO SE PUEDEN PARECER EN NADA ENTRE SÍ.**
> Los modelos de imagen tienden a repetir la misma cara cuando comparten estilo. Cada retrato debe mostrar a una persona claramente distinta, que nadie confunda con otra ni con un familiar:
> - **Rasgos faciales distintos:** forma de cara, nariz, ojos, cejas, boca, mandíbula y tono de piel.
> - **Edad, peinado, color de pelo, vello facial y gafas** distintos (ver la descripción de cada uno).
> - **Ropa y color de la ropa distintos.** El fondo y la luz sí son comunes, para que se vean como una serie.
> - Genera cada retrato **por separado**, nunca varios en la misma imagen ni a partir de otro retrato.
> - Añade a cada prompt: `Distinct, unique facial features; must not resemble the other team members.`
> - Antes de usarlos, ponlos uno al lado del otro. Si dos se parecen, **regenera uno**.
> - Tampoco pueden parecerse a ninguna persona real o famosa.

**Estilo común de los retratos:**
```
Editorial portrait photography of a fictional person, natural window light, neutral warm grey background, relaxed and natural expression, casual-professional clothing in neutral tones, head-and-shoulders bust framing with the whole head inside the frame and clear empty space above the hair, head in the upper third, never crop the top of the head, 85 mm lens, shallow depth of field, photorealistic, no text. Must not resemble any real or famous person.
```

| Archivo | Descripción para el prompt |
|---|---|
| `marta-velleri.webp` | Woman, about 58, fair skin with light freckles, narrow oval face, very short cropped silver-grey hair, thin round black glasses, white linen shirt |
| `jordi-escalbrenc.webp` | Man, about 55, olive skin, broad square face, full salt-and-pepper beard, thick dark eyebrows, receding hairline, navy wool sweater |
| `laia-valldorca.webp` | Woman, about 45, very pale skin, angular face with high cheekbones, straight platinum-blonde chin-length bob with fringe, black turtleneck |
| `pol-mirabrunet.webp` | Man, about 42, tanned weathered skin, long face, shaved head, short dark stubble, light-blue eyes, olive work jacket |

---

El **mapa de obras** lo dibuja Claude Code en SVG: no necesita imagen.

---

## 4. Resumen
| Bloque | Cantidad |
|---|---|
| Home y generales | 6 |
| Proyectos con ficha completa (4 x 5) | 20 |
| Antes / después (Finca Camprovell y Mas Orcassó) | 4 |
| Proyectos con ficha corta (4 x 2) | 8 |
| Equipo | 4 |
| **Total** | **42 imágenes** |
