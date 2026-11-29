# Ferrer & Quintana

Tienda online de demostración de una marca de ropa **ficticia** de estilo clásico (polos de rayas, mocasines, trajes, punto, camisas y accesorios). Proyecto de portfolio: diseño de marca, tienda completa con cuenta de cliente y pagos en modo pruebas, e imágenes generadas con IA.

> **Aviso:** la marca, las tiendas, los precios, los textos legales, las reseñas, las ofertas y las personas de las fotos son inventados. Las imágenes de producto, de historia y de marca están generadas con IA y las personas son sintéticas. Los pagos funcionan solo en modo pruebas de Stripe: no se cobra nada.

## Capturas

| Portada | Catálogo con filtros |
|---|---|
| ![Portada con el hero a pantalla completa](docs/capturas/home.webp) | ![Catálogo de polos y camisetas con filtros](docs/capturas/catalogo.webp) |

| Ficha de producto | Ofertas |
|---|---|
| ![Ficha del polo marinero de rayas](docs/capturas/ficha-producto.webp) | ![Página de ofertas con oferta flash y cuenta atrás](docs/capturas/ofertas.webp) |

Versión móvil (390 px):

<img src="docs/capturas/movil.webp" alt="Portada en móvil" width="260">

## Qué incluye

- Catálogo de 40 productos con filtros (precio, talla, color, material, disponibilidad), búsqueda y orden.
- Ficha de producto con galería, zoom, composición y cuidados, reseñas ficticias y recomendaciones.
- Ofertas: oferta flash de 24 h con cuenta atrás y descuentos de temporada.
- Cesta persistente, envío gratuito desde 150 € y checkout con **Stripe Checkout (modo pruebas)**.
- Registro, acceso y área de cliente (datos, historial de compras, baja de cuenta) con Supabase Auth.
- Español e inglés, con sistema propio de traducción sin dependencias.
- Páginas editoriales: historia de la marca, tiendas, contacto con validación, ayuda y textos legales de demostración.
- Hero con animación de entrada, respetando `prefers-reduced-motion`.
- **Aurelio**, asistente de chat con IA en todas las páginas: responde dudas de prendas, tallas, envíos, cambios y tiendas (ver más abajo).

## Tecnologías utilizadas

Vite, React 19, TypeScript, React Router, Motion, CSS con variables de diseño. Backend con Supabase (Postgres con RLS, Auth y Edge Functions) y Stripe.

## Cómo funciona el pago

1. `Finalizar.tsx` llama a la Edge Function `crear-checkout`.
2. La función recalcula los precios **en el servidor** y guarda el pedido en `checkout_pendientes`.
3. Stripe cobra. Cuando confirma el pago, `stripe-webhook` crea la compra (`compras` y `compra_lineas`), de forma idempotente por `stripe_session_id`.
4. El navegador no puede crear compras: los permisos de escritura sobre esas tablas están revocados.

## Asistente de chat (Aurelio)

- El widget (`src/components/ChatWidget.tsx`) no habla con OpenAI: llama a la Edge Function `chat`, que es la única que tiene la clave.
- La función guarda la conversación en `chat_conversaciones` y `chat_mensajes` (RLS sin políticas: solo accede el servidor) y lee el historial de la base de datos, nunca del navegador.
- Límites contra abuso: 500 caracteres por mensaje, topes por conversación, por hora y por visitante (huella HMAC de la IP; la IP no se guarda en claro).
- Sus instrucciones incluyen tiendas, envíos, devoluciones, tallas y el catálogo del servidor, con reglas para no inventar datos.

## Cómo se hicieron las imágenes

Las 40 fotos principales de producto se generaron con GPT Image 2.0 en calidad media, con un **estilo base fijo** y una ficha de campos variables por prenda (prenda, color, material, detalles, perspectiva, plano y persona). Cada imagen usa una persona sintética distinta (`scripts/casting/reparto.csv`). Hay además 17 vistas extra de galería en 9 productos.

- Especificación del método: [`.claude/agents/generation-image.md`](.claude/agents/generation-image.md)
- Datos por prenda: [`scripts/products-data.mjs`](scripts/products-data.mjs)
- Scripts: `scripts/generate-*.mjs`
- Registro de lo generado, con el prompt exacto de cada imagen: [`docs/registro-imagenes/`](docs/registro-imagenes/LEEME.md)

## Puesta en marcha

Requisitos: Node 20.19 o superior (o 22.12 o superior), un proyecto de Supabase y una cuenta de Stripe en modo pruebas.

```bash
npm install
npm run dev
```

Sin variables de entorno la web muestra catálogo y cesta, y el registro y la compra avisan de que falta la configuración.

### Variables de entorno

En `.env.local` (no se sube al repositorio). Solo los nombres:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_STRIPE_MODO_PRUEBAS` (`true` muestra el aviso de pruebas)

Secretos de las Edge Functions (se configuran en Supabase, nunca en el frontend): `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SITE_URL`, y para el chat `OPENAI_API_KEY` y `OPENAI_MODELO`. `SUPABASE_SERVICE_ROLE_KEY` la proporciona Supabase a las funciones.

Para regenerar imágenes con los scripts de `scripts/` hace falta además `OPENAI_API_KEY` en `.env.local`.

### Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Comprobación de tipos y build de producción |
| `npm run lint` | Lint con oxlint |
| `npm run catalogo:servidor` | Regenera `supabase/functions/_shared/catalogo.ts`. Repetir cuando cambien precios, tallas, colores u ofertas |

## Estado y limitaciones conocidas

- Backend desplegado en Supabase: las Edge Functions `chat`, `crear-checkout` y `stripe-webhook` están activas y el pago con Stripe (modo pruebas) funciona de principio a fin.
- `supabase/migrations/20261101_esquema_base.sql` reconstruye el esquema base (`clientes`, `compras`, `compra_lineas` y sus políticas RLS) para montar el proyecto desde cero; las migraciones siguientes se aplican en orden.
- La confirmación de email al registrarse está desactivada en esta demo.
- La purga automática de conversaciones del chat con más de 12 meses está en `20261124_limpieza_politicas_y_purga_chat.sql`, pendiente de aplicar en producción.
- Listo para Netlify o Cloudflare Pages (`public/_redirects`), con `robots.txt` y Open Graph. El sitemap y la URL absoluta de `og:image` se añaden al conocer el dominio.

## Seguridad

- RLS activado en todas las tablas, sin lecturas anónimas.
- La clave `service_role` solo la usan las Edge Functions.
- La fila de `clientes` la crea un trigger de base de datos al dar de alta al usuario.
- El precio efectivo se recalcula siempre en el servidor.

## Estructura

```
src/            aplicación React (páginas, componentes, datos, i18n, estilos)
supabase/       migraciones y Edge Functions
scripts/        generación de imágenes y utilidades
public/         imágenes de producto, historia y marca
docs/           guía de marca
.claude/agents/ agentes de marca, generación de imágenes y revisión de calidad
```

El [PRD.md](PRD.md) recoge el plan inicial del proyecto. Todos los cambios posteriores están en [CLAUDE.md](CLAUDE.md), que manda donde difieren. La identidad de marca está en [docs/guia-marca.md](docs/guia-marca.md).
