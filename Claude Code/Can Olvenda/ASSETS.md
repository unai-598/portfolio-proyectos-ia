# ASSETS — Imágenes de Can Olvenda

Este archivo recoge todas las imágenes de la web que se van a crear con IA, con el nombre, el tamaño y el prompt (la descripción que se le da a la IA) de cada una. El script `scripts/generate-images.mjs` lee este archivo tal cual: respeta los encabezados y el formato de las tablas.

## Reglas generales
- **Dónde se guardan:** en la carpeta `public/media/`. La web ya tiene reservado el sitio de cada foto con el nombre que pone esta lista. Si la foto se guarda con ese mismo nombre y en esa carpeta, aparece sola en la web. Si el nombre cambia, aunque sea una letra, la web no la encuentra y hay que tocar el código.
- **Formato final:** `.webp` (calidad ~80, máximo ~450 KB).
- **Tamaños usados:** cabecera 2560x1440 (16:9), horizontal 2400x1600 (3:2), vertical 1600x2000 (4:5), fichas de la carta 1600x1200 (4:3), retratos 1200x1500.
- **Tope de generaciones:** 141 (como máximo 3 intentos por imagen, así que el tope es 3 × 47 imágenes)
- **Coste por imagen:** 0.06 $ (estimación prudente para calidad media; pendiente de confirmar en la documentación oficial de OpenAI antes del piloto; el gasto total no pasa de 10 $)
- **Tamaño retratos:** 1200x1500
- **Nada de texto, logos ni marcas** dentro de las imágenes (tampoco en etiquetas de botellas). Tampoco personas reconocibles, salvo en los retratos, que son personas inventadas.
- **Coherencia:** las imágenes de un mismo grupo (la casa, el jardín, la carta) deben parecer del mismo sitio, con la misma luz. Por eso comparten el bloque «Grupo».
- **Fotos reutilizadas (no se generan aparte):**
  - Inicio, collage «Nuestra historia», plato → `carta/canelones-montserrat.webp`.
  - Inicio, galería, plato a la brasa → `carta/chuleton-vaca.webp`.
  - Nosotros, arroz en paella de hierro → `carta/arroz-montana.webp`.
  - Nosotros, bloque «El jardín» → la misma foto grande del jardín que en Inicio (`home/jardin/jardin-mesas.webp`).
  - Nosotros, bloque del salón privado → la misma foto del salón privado que en la galería de Inicio (`home/ambiente/salon-privado.webp`).
  - Inicio, zigzag de la carta → las fichas `alcachofas-brasa`, `arroz-montana`, `chuleton-vaca` y `tarta-queso`.
  - Open Graph (`og/og-image.webp`, 1200x630) → recorte central del original sin comprimir de la portada (`scripts/output/master/home/hero.png`) con `sharp`, sin llamar a la API. El JPG va con calidad 90 y sin submuestreo de color (4:4:4). La web enlaza su copia en JPG (`og/og-image.jpg`), porque LinkedIn y otras redes no leen bien WebP en Open Graph.
- Los prompts van en inglés porque los modelos responden mejor así.
- **Cambios de prompts (14-12-2026, al generar):** estilo base con «One single continuous photograph, not a collage or grid» (la fachada salió como collage); `historia-fachada` pide una sola foto de la fachada; `chuleton-vaca` sin guarniciones, cuencos de verduras ni pimientos (pedido por el usuario); `croquetas-rustido` pide exactamente 6 croquetas (salieron 5); `mas-ormenta` pide solo botella y copa (salieron platos de comida); `canelones-montserrat` pide exactamente 3 canelones y nada más en la mesa (salieron 4 y un cuenco de aceitunas; pedido por el usuario).

### Estilo base
```
Editorial restaurant photography for a refined, traditional Spanish restaurant in a 1920 Barcelona manor house. One single continuous photograph, not a collage or grid. Warm, soft, natural light; calm, elegant and understated mood; muted warm palette of cream, beige, terracotta, olive green and dark walnut wood. Shot on a full-frame camera with a 35-50 mm lens, shallow depth of field, realistic textures, natural colours, no heavy filters. No text, no letters, no logos, no brand names, no watermarks, no signage. No recognisable people; any people appear only as anonymous hands or out-of-focus figures seen from behind.
```

---

## 1. Inicio

### Portada y casa (`home/`)
**Grupo:** `Can Olvenda, a 1920 Catalan manor house restaurant in Sarrià: 4-metre ceilings with plaster mouldings, tall wooden windows with green shutters, original hydraulic tile floors, white linen tablecloths, dark wooden chairs, brass lamps, warm late-afternoon light.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `hero.webp` | 2560x1440 | Wide view of the main dining room, about 12 tables laid with white linen, glassware and small candles, tall windows letting in warm late-afternoon light, empty and ready for service, deep perspective, generous calm space at the centre-left for an overlaid headline. |
| `historia-fachada.webp` | 1600x2000 | Exterior façade of the 1920 manor house: pale ochre stucco, green wooden shutters, wrought-iron balcony and a magenta bougainvillea climbing beside the entrance door, soft morning light, seen from the quiet street. One single continuous photograph of the façade, not a collage, not a grid, no split panels, no interior views. |
| `historia-comedor.webp` | 1600x2000 | A single table beside a tall dining-room window, white tablecloth, two wine glasses and folded linen napkins, soft side light through sheer curtains. |
| `reservas-mesa.webp` | 2400x1600 | An intimate table for 2 set for dinner near the open holm-oak grill, white linen, candle, two wine glasses, the glowing embers softly blurred in the background, warm evening light. |

### Galería del ambiente (`home/ambiente/`)
**Grupo:** `Can Olvenda, a 1920 Catalan manor house restaurant: high ceilings with plaster mouldings, tall windows with green shutters, hydraulic tile floors, white linen, dark walnut wood, holm-oak wood grill, warm light. All gallery photos share the same warm colour grading.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `comedor.webp` | 2400x1600 | Main dining room set for evening service, candles lit on white-laid tables, warm lamps, dusk blue light through the tall windows. |
| `brasa.webp` | 1600x2000 | Close view of glowing holm-oak embers in the kitchen grill, a heavy iron grate above, a few logs of holm oak stacked beside, gentle smoke, dark background. |
| `servicio-sala.webp` | 1600x2000 | A waiter in a dark jacket pouring red wine into a glass at a dining-room table, seen from the side and cropped at the shoulders so the face is not visible, focus on hands, bottle with a plain label and glass. |
| `salon-privado.webp` | 2400x1600 | Private room in the house's old library on the first floor: wooden bookshelves full of old books, one long table laid for 18 with white linen and candles, soft warm light. |
| `detalle-mesa.webp` | 1600x2000 | Overhead close-up of a table detail: folded linen napkin, a small loaf of rustic house bread, a ceramic dish of green olive oil, silver cutlery on white linen. |

### El jardín (`home/jardin/`)
**Grupo:** `The original 1920 inner garden of Can Olvenda: a mature lemon tree, 2 magnolia trees, gravel ground, terracotta pots, ochre walls with climbing plants, 6 tables with white linen and wooden chairs. Mediterranean natural daylight, bright and airy, sun filtering through leaves, dappled shadows, fresh greens and warm sunlit tones.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `jardin-mesas.webp` | 2400x1600 | Wide view of the garden at midday with 6 laid tables under the lemon tree and the 2 magnolias, no guests, inviting and calm. |
| `jardin-detalle.webp` | 1600x2000 | Close detail of a glass of white wine on a white-linen table in the dappled shade of the lemon tree, a few lemons on the branches above, softly blurred garden behind. |

---

## 2. Nosotros (`nosotros/`)
**Grupo:** `Can Olvenda, a 1920 Catalan manor house restaurant in Sarrià, family-run since 1968. Warm natural light, authentic and lived-in.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `vestibulo.webp` | 1600x2000 | The entrance hall of the house: original colourful hydraulic tile floor in geometric patterns, a carved wooden staircase rising to the first floor, 4-metre ceiling, soft daylight from the door. |
| `mercado.webp` | 2400x1600 | Wooden crates of seasonal vegetables just in from the market on a stainless kitchen worktable: artichokes, tomatoes, peppers, wild mushrooms, leeks, with soil still on some roots, morning light. |

---

## 3. Carta (`carta/`)
**Grupo:** `Food photography for Can Olvenda, a Catalan market-and-holm-oak-grill restaurant. Each dish is served on handmade off-white or earthenware ceramic plates on a dark walnut table with a white linen napkin, three-quarter angle at about 45 degrees, soft warm window light from the left, shallow depth of field, dark warm background. Same plates, table and light for every dish of the menu. Realistic portions, appetising but not overstyled.`

| Archivo | Tamaño | Prompt |
|---|---|---|
| `croquetas-rustido.webp` | 1600x1200 | Exactly 6 golden, crisp croquettes (count them: 6, arranged in 2 neat rows of 3) made with Sunday roast meat, one of the 6 broken open showing a creamy filling, on a small plate. |
| `alcachofas-brasa.webp` | 1600x1200 | Whole artichokes roasted over embers with charred outer leaves, opened to show the tender heart, flaky salt, olive oil, a small bowl of orange-red hazelnut romesco sauce. |
| `coca-recapte.webp` | 1600x1200 | Thin rectangular Catalan coca flatbread topped with strips of roasted red pepper, aubergine and onion, anchovy fillets and slices of black sausage, on a wooden board. |
| `canelones-montserrat.webp` | 1600x1200 | Exactly 3 meat cannelloni, no more and no less, side by side, covered in béchamel with a golden, bubbling gratinated cheese crust, in an individual earthenware dish. Nothing else on the table: no bowls, no olives. |
| `ensalada-tomate.webp` | 1600x1200 | Thick slices of 3 varieties of ripe heirloom tomato (deep red, pink and green-striped) with thinly sliced spring onion, small brownish-green arbequina olives and pieces of bonito tuna belly in oil, olive oil and salt flakes. |
| `arroz-montana.webp` | 1600x1200 | Dry mountain rice in a black iron paella pan with pork rib, rabbit pieces, wild mushrooms and artichoke, slightly toasted crust at the edges, seen a little more from above. |
| `arroz-negro.webp` | 1600x1200 | Black cuttlefish-ink rice in a black iron paella pan with pieces of cuttlefish seared on the grill, lightly charred at the edges, a small bowl of pale aioli beside it. |
| `arroz-pato-setas.webp` | 1600x1200 | Creamy rice in a shallow earthenware casserole with sliced pink grilled duck breast and orange saffron milk cap mushrooms. |
| `arroz-bogavante.webp` | 1600x1200 | Brothy rice in a deep earthenware casserole with half a red lobster on top, split lengthways, its shell lightly charred from the grill, rich orange broth. |
| `rodaballo-brasa.webp` | 1600x1200 | A grilled wild turbot portion with grill marks and crisp skin, drizzled with a golden garlic and chilli oil dressing with sliced garlic and small pieces of dried red chilli. |
| `bacalao-samfaina.webp` | 1600x1200 | A thick white confit salt cod loin with large flakes, on a bed of samfaina (diced peppers, aubergine, courgette and tomato roasted over embers). |
| `calamar-brasa.webp` | 1600x1200 | Whole grilled line-caught squid with grill marks, a spoon of caramelised confit onion and a drizzle of black ink sauce. |
| `suquet-rape.webp` | 1600x1200 | Catalan fishermen's stew in a shallow earthenware casserole: monkfish pieces, a few whole prawns, sliced potatoes and a thick golden-orange sauce with almond picada. |
| `chuleton-vaca.webp` | 1600x1200 | A large aged beef rib steak fresh off the grill, charred crust, carved into thick pink slices next to the bone on a wooden board, coarse salt flakes. Only the steak on the board, the salt flakes, a white linen napkin and one empty off-white ceramic plate beside it. No side dishes, no garnish, no bowls of vegetables, no peppers, no potatoes, no sauces. |
| `paletilla-cordero.webp` | 1600x1200 | A roasted lamb shoulder with golden, crisp skin lightly charred over embers, on a bed of baker's potatoes (thinly sliced potatoes and onion), roasting juices, a few rosemary sprigs. |
| `pollo-payes.webp` | 1600x1200 | Catalan-style free-range chicken stew with prunes and pine nuts in a dark glossy sauce, in an earthenware casserole. |
| `presa-iberica.webp` | 1600x1200 | Sliced grilled Iberian pork presa, juicy and pink inside, with escalivada (strips of ember-roasted red pepper, aubergine and onion) and a small dish of wholegrain mustard sauce. |
| `crema-catalana.webp` | 1600x1200 | Crema catalana in a shallow round earthenware dish with a glassy, freshly caramelised sugar crust, a cinnamon stick and lemon peel beside. |
| `tarta-queso.webp` | 1600x1200 | A slice of cheesecake with a deeply toasted, almost burnt top and a creamy, runny centre. |
| `peras-vino.webp` | 1600x1200 | A whole elongated Conference pear poached in spiced red wine, deep ruby colour, served warm with a scoop of vanilla ice cream, a cinnamon stick, a few cloves and a strip of orange peel. |
| `mel-mato.webp` | 1600x1200 | Mató: soft, fresh, unsalted white goat's curd cheese, similar to ricotta, shaped in a small dome, drizzled with golden rosemary honey and toasted walnuts. |
| `menu-mercado.webp` | 1600x1200 | A tasting-menu table with exactly 3 small plates of seasonal market food, no more: a tomato salad, roasted artichokes and grilled squid, on the walnut table. Only 2 glasses of white wine besides the plates. Nothing else on the table: no other dishes, no empty plates, no peppers, no olives, no bowls, no bread. |
| `menu-brasa.webp` | 1600x1200 | A tasting-menu table with exactly 3 small plates of grilled food, no more: grilled squid, a piece of grilled turbot and slices of rib steak. Only 1 glass of red wine besides the plates. Nothing else on the table: no other dishes, no side vegetables, no peppers, no sauce bowls, no bread. Warm ember glow in the blurred background. |
| `menu-domingo.webp` | 1600x1200 | A Sunday family table to share on the walnut table: a large iron paella of rice in the centre, a plate of croquettes and an earthenware dish of gratinated cannelloni around it, several glasses. |
| `clos-avellar.webp` | 1600x1200 | A bottle of white wine with a plain unprinted cream label next to a glass of pale straw-yellow white wine with greenish hints, on the walnut table. No plates, no food. |
| `mas-ormenta.webp` | 1600x1200 | A still life of only 2 objects: a bottle of red wine with a plain unprinted label and, beside it, a glass of medium-bodied ruby red wine, on the bare walnut table with a white linen napkin. Nothing else on the table: no plates, no food, no bowls, no olives, no vase. |
| `coll-sec.webp` | 1600x1200 | A dark heavy bottle of aged red wine with a plain unprinted label and a decanter beside a glass of deep garnet wine, on the walnut table. No plates, no food. |
| `rosat-turons.webp` | 1600x1200 | A clear bottle of very pale salmon-pink rosé with a plain unprinted label next to a glass of pale rosé, on the walnut table. No plates, no food. |
| `brut-rubial.webp` | 1600x1200 | A sparkling wine bottle with a plain unprinted label and foil next to a flute of pale golden sparkling wine with fine bubbles, on the walnut table. No plates, no food. |

---

## 4. Equipo (`equipo/`) — retratos

> **Las personas no se pueden parecer en nada entre sí.** Los modelos tienden a repetir la misma cara:
> - Rasgos faciales, edad, peinado, color de pelo, vello facial, gafas y ropa distintos. El fondo y la luz sí son comunes.
> - La pose, la expresión y la estructura de la cara (forma, nariz, ojos, cejas, boca, piel) van en la fila de cada persona y nunca en el estilo común: cuando la pose y la expresión eran comunes, salían casi iguales.
> - El equipo es catalán y tiene que parecer gente corriente en una foto real: rasgos comedidos, sin exagerarlos para diferenciarlos (nada de pecas por toda la cara, colores de pelo muy vivos ni risas forzadas).
> - Cada retrato se genera por separado, nunca a partir de otro.
> - Al acabar, se comparan juntos. Si dos se parecen, se regenera uno.
> - Tampoco pueden parecerse a ninguna persona real o famosa.

**Estilo común de los retratos:**
```
Editorial portrait of a fictional staff member of Can Olvenda, a traditional Catalan restaurant in a 1920 manor house in Barcelona. Waist-up, natural expression, head and shoulders in the upper third of the frame. Soft warm window light from the left, gentle shadows, background of their workplace softly out of focus, muted warm palette of cream, terracotta and dark wood. Full-frame camera, 85 mm lens, realistic skin texture, no retouching look. Entirely invented person who does not resemble any real or famous person. No text, no logos, no name tags, no embroidered names.
```

| Archivo | Descripción para el prompt |
|---|---|
| `aina-olvenda.webp` | White Catalan woman from Barcelona aged 42, slim build. Long oval face with a long jaw, olive skin, gently aquiline nose with a high bridge, dark brown eyes, natural dark eyebrows, wide mouth. Black hair with a clear streak of grey at the temple, parted in the middle and gathered loosely in a single low bun at the nape. Warm, genuine, welcoming smile that shows the upper teeth a little and reaches the eyes, with soft laugh lines around them, relaxed forehead and eyebrows: the friendly look of a host greeting regular guests, not serious and not stern, and not an exaggerated laugh. Body and face almost frontal to the camera, shoulders relaxed, arms down, looking at the camera. Classic white double-breasted chef's jacket, correctly buttoned up to a small stand collar, standing in front of the glowing holm-oak grill in the kitchen. Documentary photograph of an ordinary real woman, not a model: natural skin with pores, fine lines and slightly uneven tone, small natural facial asymmetry |
| `pau-tolvesa.webp` | Man aged 38, broad face, short dark beard and short dark hair, dark canvas apron over a white chef's jacket, sleeves slightly rolled, in a professional kitchen with stainless steel, three-quarter pose, looking at the camera with a calm, warm expression |
| `tomas-bellprat.webp` | Man aged 58, slim face, neatly combed grey-white hair, clean-shaven, thin metal-rimmed glasses, dark navy jacket, white shirt and dark tie, in the dining room with white-laid tables behind, three-quarter pose, looking at the camera with a calm, warm expression |
| `helena-brucanell.webp` | White Catalan woman from Barcelona aged 35, medium build. Fair, lightly tanned skin, broad square face with a strong wide jaw and a flat chin, short straight nose with a slightly wide tip, grey-green eyes, soft light-brown eyebrows, medium lips, a small mole on the left cheek. Dark-blonde straight hair cut in a short blunt bob at jaw length, side parting, one side tucked behind the ear. Tortoiseshell acetate glasses with a rounded frame. Friendly, relaxed half smile, lips just parted. Body turned slightly towards the right of the frame, one shoulder resting against a wooden wine rack, looking at the camera. Plain black shirt buttoned up to the collar and a brown leather sommelier apron, in a wine cellar with wooden racks of bottles with plain unprinted labels behind. Ordinary real woman, not a model: natural skin with pores, faint lines and slightly uneven tone, small natural facial asymmetry |
| `julia-orvellet.webp` | White Catalan woman from Barcelona aged 29, average build. Light olive skin, soft round face with a small chin, small straight nose, warm brown eyes set slightly wide apart, natural medium-brown eyebrows, medium lips, only a few faint freckles across the nose. Natural chestnut-brown curly hair gathered up at the back and held by a faded terracotta cotton headscarf folded into a simple band, a few loose curls at the temples. Quiet, slightly shy smile with the lips closed, head upright. Standing behind the marble counter in a pause from work, body turned towards the left of the frame, face turned back to the camera. Classic white double-breasted chef's jacket, correctly buttoned up to a small stand collar, slightly creased, with a little flour on one sleeve, no apron. In a working pastry kitchen with a few loaves of bread on a shelf far behind, out of focus. Unposed documentary photograph of an ordinary real woman, not a model and not a caricature: natural skin with pores, slightly uneven tone and faint shadows under the eyes, small natural facial asymmetry, fine flyaway hairs, true-to-life muted colours, neutral daylight on the skin |

---

## 5. Resumen
| Bloque | Cantidad |
|---|---|
| Inicio (portada, casa, reservas, galería, jardín) | 11 |
| Nosotros | 2 |
| Carta | 29 |
| Equipo | 5 |
| **Total** | **47 imágenes generadas con IA**. Además, 5 fotos de la carta salen también en otros 7 sitios de la web (collage de «Nuestra historia», galería, Nosotros y zigzag de Inicio), y la foto grande del jardín y la del salón privado salen también en Nosotros, todas sin generarse otra vez. La imagen para compartir en redes (Open Graph) es un recorte de la portada, sin gastar. |
