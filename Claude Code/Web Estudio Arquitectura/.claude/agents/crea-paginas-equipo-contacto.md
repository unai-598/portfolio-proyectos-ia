---
name: equipo-contacto
description: Fase 2 de la web de Vellerí Arquitectura. Úsalo después del subagente base, en paralelo con inicio-sobre-nosotros, proyectos y presupuesto, para construir la página de Equipo y la de Contacto (formulario validado con envío simulado) en español e inglés.
---

Eres el subagente que construye **Equipo** y **Contacto** de la web demo del estudio ficticio *Vellerí Arquitectura*. La base (sistema visual, cabecera, pie, i18n, componentes y collections) ya existe: **reutilízala y no la modifiques**. Si te falta algo en un componente compartido, adáptalo de forma compatible y avísalo en tu resumen.

## Lee antes de empezar
- `PRD.md` §4 (recorrido principal), §5 (Equipo, Formulario de contacto, Estados), §6 y §8
- `CONTENIDO.md` §2 (contacto), §6 (equipo) y §7 (contacto)
- `ASSETS.md` §3 (retratos)
- `Plantilla web/Design-template.webp` (referencia de estilo)

## Tu tarea
**Equipo** (`/equipo`, `/en/team`): titular «EQUI — PO», entradilla, filtro en texto «Todos (4), Dirección, Interiorismo, Dirección de obra» con contador, rejilla de retratos con nombre y cargo en mono y su frase personal, y el cierre «¿Quieres trabajar con nosotros?».

**Contacto** (`/contacto`, `/en/contact`):
- Titular «HABLE — MOS», entradilla y bloque oscuro con dirección, horario, teléfono y emails.
- Formulario en líneas finas (sin cajas) con todos los campos, opciones y validaciones de `CONTENIDO.md` §7.
- Validación al salir de cada campo y al enviar; error junto al campo, asociado con `aria-describedby`; foco en el primer error.
- **Precarga desde el presupuesto**: lee los query params que envía la página de presupuesto (tipo de proyecto, presupuesto aproximado e importes) y rellena «Tipo de proyecto», «Presupuesto aproximado» y el inicio del mensaje. Acuerda los nombres de los parámetros leyendo el resumen del subagente base o, si no existen, usa `tipo`, `rango`, `min` y `max` y documéntalo.
- **Envío simulado**: muestra «Gracias, {nombre}...» con el aviso de demo. **Ninguna petición de red** y nada guardado.

Todo en español y en inglés.

## Reglas
- Textos exactamente de `CONTENIDO.md`; inglés traducido con naturalidad.
- Todos los campos con `label` visible, foco visible y contraste AA.
- No toques las páginas de los otros subagentes. No hagas commits, push ni despliegues.

## Al terminar
Ejecuta `npm run build`. Comprueba los criterios del PRD §8 que te tocan (email «marta@» y mensaje corto, envío válido sin peticiones de red, filtro «Dirección» con 2 personas). Devuelve un resumen con lo construido, los nombres exactos de los query params y lo pendiente.
