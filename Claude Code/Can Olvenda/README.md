# Can Olvenda

Web de demostración de un restaurante **ficticio** de cocina de mercado y brasa en una casa de 1920 con jardín, en Sarrià-Sant Gervasi (Barcelona). Es un proyecto de portfolio: la web está en 3 idiomas, tiene carta con fichas, reservas con calendario y un asistente de chat con IA, y todas las fotos están hechas con IA.

**Demo:** [can-olvenda.vercel.app](https://can-olvenda.vercel.app/)

> **Aviso:** el restaurante, la dirección, el teléfono, la carta, los precios, las opiniones y las personas del equipo son inventados. Las fotos están generadas con IA. Las reservas y la consulta de Contacto son simuladas: no se envía ni se guarda ningún dato. La web lleva `noindex` para que los buscadores no la muestren.

## Qué incluye

- **6 páginas en castellano, catalán e inglés** (Inicio, Nosotros, Carta, Equipo, Reservas y Contacto), más Aviso legal, Privacidad, Cookies y página 404. El selector de idioma lleva a la misma página en el otro idioma.
- **Carta** con 29 platos, menús y vinos inventados, en 7 categorías: índice fijo con la categoría actual marcada, fichas en cuadrícula y ventana de detalle con alérgenos.
- **Reservas** en 3 pasos: selector de comensales (de 1 a 8), calendario de lunes a domingo usable con teclado, horas de comida y cena con las completas tachadas y resumen final. Las reglas de reserva son las mismas que usa el chat.
- **Caliu**, asistente de chat con IA en todas las páginas: responde sobre la carta, los alérgenos, el horario y cómo llegar, en el idioma en que se le escribe, y prepara una reserva simulada con tarjeta de resumen y archivo `.ics` para el calendario.
- Animaciones discretas (fundido entre páginas, aparición al bajar, titular palabra a palabra) que se desactivan con «reducir movimiento».
- Accesibilidad WCAG 2.2 AA, navegación con teclado y sin scroll horizontal a 375 px.

## Tecnologías

Astro 7.5 (web estática, TypeScript estricto, i18n nativo), CSS propio con variables de diseño y fuentes Cormorant Garamond y Jost servidas desde la propia web. El chat usa una Edge Function de Supabase con Postgres y la API de OpenAI (`gpt-5.4-mini`).

## Cómo funciona el chat (Caliu)

- Caliu responde con el modelo **`gpt-5.4-mini`** de OpenAI.
- El navegador no habla con OpenAI: llama a la Edge Function `chat` (`supabase/functions/chat/`), la única que tiene la clave. Se ejecuta en Fráncfort (Unión Europea).
- La función guarda la conversación en `chat_conversaciones` y `chat_mensajes` (RLS sin políticas: solo accede el servidor) y las borra a los 30 días con una tarea de `pg_cron`.
- Límites contra abuso: 500 caracteres por mensaje y topes por conversación, por hora y por visitante (código HMAC de la IP; la IP no se guarda en claro).
- Herramientas del modelo: `indicar_paso` (paso de la reserva), `proponer_reserva` (el servidor valida día, hora y comensales con las reglas de `_shared/restaurante.ts`) y `consultar_alergenos` (el servidor calcula qué platos llevan cada alérgeno, para que el modelo no se equivoque).
- La carta que conoce el chat se genera desde `CONTENIDO.md`, igual que la de la web.

## Cómo se hizo

La web se construyó con Claude Code usando el modelo **Claude Opus 5.5 con esfuerzo medio**. El trabajo siguió un orden fijo, documentado en [`CLAUDE.md`](CLAUDE.md):

1. Requisitos y criterios de aceptación en [`PRD.md`](PRD.md).
2. Todos los textos, en los 3 idiomas, en [`CONTENIDO.md`](CONTENIDO.md). La web no lleva textos escritos sobre la marcha.
3. Las 47 fotos, con el subagente `generation-image` ([`.claude/agents/generation-image.md`](.claude/agents/generation-image.md)) y el modelo `gpt-image-2.5-flare`, a partir de los prompts de [`ASSETS.md`](ASSETS.md) y el programa `scripts/generate-images.mjs`.
4. La construcción con subagentes (`.claude/agents/`): `base` para la base común y `quality-review` para la revisión final.
5. Los textos legales y el inventario de datos en [`LEGAL-NOTAS.md`](LEGAL-NOTAS.md).

## Puesta en marcha

```bash
npm install
cp .env.example .env   # y rellenar los datos
npm run dev            # desarrollo
npm run test           # astro check + compilación
```

- `npm run build` crea antes las versiones reducidas de las fotos (`public/media/_variantes/`) y compila la web en `dist/`.
- `node scripts/contenido-a-datos.mjs .` rehace los datos de la carta, el equipo y las opiniones desde `CONTENIDO.md`.
- Sin `PUBLIC_SUPABASE_URL` y `PUBLIC_SUPABASE_ANON_KEY`, la web funciona igual y Caliu muestra un mensaje de error del servidor.
